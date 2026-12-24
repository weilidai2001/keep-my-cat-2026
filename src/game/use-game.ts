import { useEffect, useReducer, useState } from 'react';
import type { SceneId } from '../story';
import { rules, type State } from './rules';
import { clearGame, loadGame, saveGame } from './saved-game';

/** Everything a screen needs: where the game is, and what the player can do. */
export interface Game {
  readonly state: State;
  readonly balance: number;
  readonly previousBalance: number;
  /** Whether there is an earlier game to pick up from the title screen. */
  readonly canResume: boolean;
  readonly start: () => void;
  readonly resume: () => void;
  readonly openMission: () => void;
  readonly leave: (to?: SceneId) => void;
  readonly playAgain: () => void;
}

export function useGame(): Game {
  const [state, dispatch] = useReducer(rules.reduce, rules.newGame);
  const [savedGame, setSavedGame] = useState(loadGame);

  useEffect(() => {
    if (state.screen !== 'title') saveGame(state);
  }, [state]);

  return {
    state,
    balance: rules.balanceOf(state),
    previousBalance: rules.previousBalanceOf(state),
    canResume: savedGame !== null,
    start: () => dispatch({ type: 'start' }),
    resume: () => savedGame && dispatch({ type: 'resume', game: savedGame }),
    openMission: () => dispatch({ type: 'openMission' }),
    leave: (to) => dispatch(to ? { type: 'leave', to } : { type: 'leave' }),
    playAgain: () => {
      clearGame();
      setSavedGame(null);
      dispatch({ type: 'quit' });
    },
  };
}
