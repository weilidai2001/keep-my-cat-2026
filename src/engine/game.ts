import { bestEarningsFrom, exitsOf, type StoryGraph } from './story-graph';

export type ScreenName = 'title' | 'map' | 'scene' | 'journey';

/** Everything there is to know about a game in progress. The balance follows from `visited`. */
export interface GameState<Id extends string = string> {
  readonly screen: ScreenName;
  /** The scene on show or, on the map, the mission waiting to be opened. */
  readonly sceneId: Id;
  /** The way here: every scene on it, in order, each one once. */
  readonly visited: readonly Id[];
}

export type GameAction<Id extends string = string> =
  | { readonly type: 'start' }
  /** Start again at the first mission, for a player who knows the introduction. */
  | { readonly type: 'replay' }
  | { readonly type: 'resume'; readonly game: GameState<Id> }
  | { readonly type: 'openMission' }
  /** Leave the scene by one of its exits. A final scene has none, so `to` is left out. */
  | { readonly type: 'leave'; readonly to?: Id }
  /** Undo the last move. A choice that is undone can be made differently. */
  | { readonly type: 'back' }
  /** Return to the last choice that was made, to make it differently. */
  | { readonly type: 'rechoose' }
  | { readonly type: 'quit' };

export interface GameRules<Id extends string> {
  readonly newGame: GameState<Id>;
  readonly reduce: (state: GameState<Id>, action: GameAction<Id>) => GameState<Id>;
  readonly balanceOf: (state: GameState<Id>) => number;
  /** The balance when the last mission was opened, so the map can count up from it. */
  readonly previousBalanceOf: (state: GameState<Id>) => number;
  /** The most money that can be earned from this scene onwards. */
  readonly bestEarningsFrom: (id: Id) => number;
  /** Scenes the player may see next, for loading their pictures early. */
  readonly upcomingFrom: (state: GameState<Id>) => readonly Id[];
}

export function createRules<Id extends string>(story: StoryGraph<Id>): GameRules<Id> {
  const missions: ReadonlySet<Id> = new Set(story.missions);
  const bestFrom = bestEarningsFrom(story);
  const newGame: GameState<Id> = { screen: 'title', sceneId: story.start, visited: [] };

  const earnedIn = (ids: readonly Id[]) =>
    ids.reduce((sum, id) => sum + (story.scenes[id].reward ?? 0), 0);

  const balanceOf = (state: GameState<Id>) => earnedIn(state.visited);

  const previousBalanceOf = ({ visited }: GameState<Id>) =>
    earnedIn(visited.slice(0, visited.findLastIndex((id) => missions.has(id)) + 1));

  const isEnding = (id: Id) => id === story.won || id === story.lost;

  /**
   * Where leaving the current scene really leads. An outcome settles the game: it is won once the
   * goal is met, and lost once the goal is out of reach however well the player chooses from here.
   */
  function destination(state: GameState<Id>, to: Id | undefined): Id {
    const isOutcome = story.scenes[state.sceneId].reward !== undefined;
    if (to !== undefined && !isOutcome) return to;

    const balance = balanceOf(state);
    if (balance >= story.goal) return story.won;
    if (to === undefined || balance + bestFrom[to] < story.goal) return story.lost;
    return to;
  }

  /** Going back to a scene, to choose again, undoes everything that came after it. */
  function showScene(state: GameState<Id>, sceneId: Id): GameState<Id> {
    const before = state.visited.indexOf(sceneId);
    const kept = before === -1 ? state.visited : state.visited.slice(0, before);
    const visited = [...kept, sceneId];
    return { screen: 'scene', sceneId, visited };
  }

  function leave(state: GameState<Id>, to: Id | undefined): GameState<Id> {
    if (state.screen !== 'scene') return state;

    // Ignore anything that is not an exit, such as a tap on a button that is animating away.
    const exits = exitsOf(story.scenes[state.sceneId]);
    if (to === undefined ? exits.length > 0 : !exits.includes(to)) return state;

    if (isEnding(state.sceneId)) return { ...state, screen: 'journey' };

    const sceneId = destination(state, to);
    return missions.has(sceneId) ? { ...state, screen: 'map', sceneId } : showScene(state, sceneId);
  }

  /** The first mission, by the shortcut past the introduction if the story has one. */
  function replay(): GameState<Id> {
    const opening = showScene(newGame, story.start);
    const { skip } = story.scenes[story.start];
    return skip ? leave(opening, skip.to) : opening;
  }

  /**
   * A game is lost by the choice that puts the goal out of reach, so making that one choice
   * differently is always enough to win after all.
   */
  function rechoose(state: GameState<Id>): GameState<Id> {
    const lastChoice = state.visited.findLast((id) => story.scenes[id].choices !== undefined);
    return lastChoice === undefined ? state : showScene(state, lastChoice);
  }

  /** The screen before this one, with nothing kept of what came after it. */
  function back(state: GameState<Id>): GameState<Id> {
    const { screen, sceneId, visited } = state;
    if (screen === 'title') return state;
    if (screen === 'journey') return { ...state, screen: 'scene' };

    // On the map, the mission is not part of the way here yet.
    const before = screen === 'map' ? visited : visited.slice(0, -1);
    if (screen === 'scene' && missions.has(sceneId))
      return { screen: 'map', sceneId, visited: before };
    const previous = before.at(-1);
    return previous === undefined
      ? newGame
      : { screen: 'scene', sceneId: previous, visited: before };
  }

  function reduce(state: GameState<Id>, action: GameAction<Id>): GameState<Id> {
    switch (action.type) {
      case 'start':
        return showScene(newGame, story.start);
      case 'replay':
        return replay();
      case 'resume':
        return action.game;
      case 'openMission':
        return state.screen === 'map' ? showScene(state, state.sceneId) : state;
      case 'leave':
        return leave(state, action.to);
      case 'back':
        return back(state);
      case 'rechoose':
        return rechoose(state);
      case 'quit':
        return newGame;
    }
  }

  function upcomingFrom(state: GameState<Id>): readonly Id[] {
    switch (state.screen) {
      case 'title':
        return [story.start];
      case 'map':
        return [state.sceneId];
      case 'scene': {
        if (isEnding(state.sceneId)) return [];
        const exits = exitsOf(story.scenes[state.sceneId]);
        return exits.length > 0
          ? exits.map((to) => destination(state, to))
          : [destination(state, undefined)];
      }
      case 'journey':
        return [];
    }
  }

  return {
    newGame,
    reduce,
    balanceOf,
    previousBalanceOf,
    bestEarningsFrom: (id) => bestFrom[id],
    upcomingFrom,
  };
}
