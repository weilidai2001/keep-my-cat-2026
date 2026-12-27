import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameAction } from '../engine';
import { story, type SceneId } from '../story';
import { rules, type State } from './rules';
import { loadFound, loadGame, saveFound, saveGame } from './saved-game';
import { usePlaces, type Page } from './use-places';

// Two taps this close together, in milliseconds, are one tap by an unsteady or a hurried hand.
const DOUBLE_TAP = 400;

/** Everything a screen needs: where the game is, and what the player can do. */
export interface Game {
  readonly state: State;
  readonly balance: number;
  readonly previousBalance: number;
  /** Outcomes reached in this game or in an earlier one. */
  readonly found: readonly SceneId[];
  /** On the title screen, the earlier game to pick up, if there is one. */
  readonly saved: State | null;
  /** The page on show, if there is one. The game waits behind it. */
  readonly page: Page | null;
  readonly start: () => void;
  readonly resume: () => void;
  readonly openMission: () => void;
  readonly leave: (to?: SceneId) => void;
  readonly back: () => void;
  /** Return to the last choice, to make it differently. */
  readonly rechoose: () => void;
  readonly goHome: () => void;
  readonly open: (page: Page) => void;
  /** Start a new game at the first mission. */
  readonly playAgain: () => void;
}

const isOutcome = (id: SceneId) => story.scenes[id].lesson !== undefined;

export function useGame(): Game {
  const {
    place: { state, page },
    goTo,
    goBackTo,
  } = usePlaces();
  const [found, setFound] = useState(loadFound);

  // The next screen often has a button in the same place, which a second tap must not press as well.
  // The screen the game opens on comes after no tap, so there the first press always counts.
  const shown = useRef({ state, at: -Infinity });

  useEffect(() => {
    if (shown.current.state !== state) shown.current = { state, at: Date.now() };
    if (state.screen !== 'title') saveGame(state);
  }, [state]);

  const saved = useMemo(() => (state.screen === 'title' ? loadGame() : null), [state]);

  const show = (next: State) => {
    const news = next.visited.filter((id) => isOutcome(id) && !found.includes(id));
    if (news.length > 0) {
      setFound([...found, ...news]);
      saveFound([...found, ...news]);
    }
    goTo({ state: next, page: null });
  };
  const play = (action: GameAction<SceneId>) => {
    if (Date.now() - shown.current.at >= DOUBLE_TAP) show(rules.reduce(state, action));
  };

  return {
    state,
    balance: rules.balanceOf(state),
    previousBalance: rules.previousBalanceOf(state),
    found,
    saved,
    page,
    start: () => play({ type: 'start' }),
    resume: () => saved && play({ type: 'resume', game: saved }),
    openMission: () => play({ type: 'openMission' }),
    leave: (to) => play(to ? { type: 'leave', to } : { type: 'leave' }),
    back: () =>
      goBackTo({
        // From a page, back leads to the game, wherever it was.
        state: page ? state : rules.reduce(state, { type: 'back' }),
        page: null,
      }),
    rechoose: () => play({ type: 'rechoose' }),
    // The game was saved on the way here, so the title screen offers to continue it.
    goHome: () => goTo({ state: rules.newGame, page: null }),
    open: (next) => goTo({ state, page: next }),
    playAgain: () => play({ type: 'replay' }),
  };
}
