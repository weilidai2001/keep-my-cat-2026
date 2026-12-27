import { useCallback, useEffect, useState } from 'react';
import { rules, type State } from './rules';
import { isState } from './saved-game';

/** What is on show: the game, or the About page on top of it. */
export interface Place {
  readonly state: State;
  readonly isAbout: boolean;
}

// The About page has an address of its own, so that people can link to it.
const ABOUT = '#about';

const isAboutAddress = () => window.location.hash === ABOUT;

const isSame = (one: Place, other: Place) => JSON.stringify(one) === JSON.stringify(other);

/** What the browser's history holds for this page. It may be from an older version of the game. */
function historyEntry(): { state?: unknown; previous?: Place } {
  const entry: unknown = window.history.state;
  return typeof entry === 'object' && entry !== null ? entry : {};
}

function address({ isAbout }: Place): string {
  const { pathname, search } = window.location;
  return `${pathname}${search}${isAbout ? ABOUT : ''}`;
}

/**
 * Where the player is, kept in the browser's history, so that its back and forward buttons go
 * through the game instead of leaving it.
 */
export function usePlaces() {
  const [place, setPlace] = useState<Place>(() => ({
    state: rules.newGame,
    isAbout: isAboutAddress(),
  }));

  useEffect(() => {
    window.history.replaceState({ state: rules.newGame }, '');
    const follow = () => {
      const { state } = historyEntry();
      setPlace({ state: isState(state) ? state : rules.newGame, isAbout: isAboutAddress() });
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  const goTo = useCallback(
    (next: Place) => {
      if (isSame(next, place)) return;
      window.history.pushState({ state: next.state, previous: place }, '', address(next));
      setPlace(next);
    },
    [place],
  );

  /** Goes back in the browser's history if that leads to the same place, and replaces it if not. */
  const goBackTo = useCallback((target: Place) => {
    const { previous } = historyEntry();
    if (previous && isSame(previous, target)) return window.history.back();
    window.history.replaceState({ state: target.state }, '', address(target));
    setPlace(target);
  }, []);

  return { place, goTo, goBackTo };
}
