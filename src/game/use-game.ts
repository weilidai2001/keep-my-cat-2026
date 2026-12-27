import { useEffect, useMemo, useState } from 'react';
import type { GameAction } from '../engine';
import { story, type SceneId } from '../story';
import { rules, type State } from './rules';
import { clearGame, loadFound, loadGame, saveFound, saveGame } from './saved-game';
import { usePlaces } from './use-places';

/** Everything a screen needs: where the game is, and what the player can do. */
export interface Game {
  readonly state: State;
  readonly balance: number;
  readonly previousBalance: number;
  /** Outcomes reached in this game or in an earlier one. */
  readonly found: readonly SceneId[];
  /** On the title screen, the earlier game to pick up, if there is one. */
  readonly saved: State | null;
  /** Whether the About page is on show. The game waits behind it. */
  readonly isAbout: boolean;
  readonly start: () => void;
  readonly resume: () => void;
  readonly openMission: () => void;
  readonly leave: (to?: SceneId) => void;
  readonly back: () => void;
  readonly goHome: () => void;
  readonly openAbout: () => void;
  readonly playAgain: () => void;
}

const isOutcome = (id: SceneId) => story.scenes[id].lesson !== undefined;

export function useGame(): Game {
  const {
    place: { state, isAbout },
    goTo,
    goBackTo,
  } = usePlaces();
  const [found, setFound] = useState(loadFound);

  useEffect(() => {
    if (state.screen !== 'title') saveGame(state);
  }, [state]);

  const saved = useMemo(() => (state.screen === 'title' ? loadGame() : null), [state]);

  const show = (next: State) => {
    const news = next.visited.filter((id) => isOutcome(id) && !found.includes(id));
    if (news.length > 0) {
      setFound([...found, ...news]);
      saveFound([...found, ...news]);
    }
    goTo({ state: next, isAbout: false });
  };
  const play = (action: GameAction<SceneId>) => show(rules.reduce(state, action));

  return {
    state,
    balance: rules.balanceOf(state),
    previousBalance: rules.previousBalanceOf(state),
    found,
    saved,
    isAbout,
    start: () => play({ type: 'start' }),
    resume: () => saved && play({ type: 'resume', game: saved }),
    openMission: () => play({ type: 'openMission' }),
    leave: (to) => play(to ? { type: 'leave', to } : { type: 'leave' }),
    back: () =>
      goBackTo({
        // From the About page, back leads to the game, wherever it was.
        state: isAbout ? state : rules.reduce(state, { type: 'back' }),
        isAbout: false,
      }),
    // The game was saved on the way here, so the title screen offers to continue it.
    goHome: () => goTo({ state: rules.newGame, isAbout: false }),
    openAbout: () => goTo({ state, isAbout: true }),
    playAgain: () => {
      clearGame();
      goTo({ state: rules.newGame, isAbout: false });
    },
  };
}
