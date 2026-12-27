import { useSyncExternalStore } from 'react';

// What the player chose in the game wins over what their device asks for.
const KEY = 'keep-my-cat-still';

const listeners = new Set<() => void>();
let chosen: boolean | undefined;

function remembered(): boolean | undefined {
  try {
    const value = localStorage.getItem(KEY);
    return value === null ? undefined : value === 'yes';
  } catch {
    return undefined;
  }
}

/** Whether pictures should stand still. */
export const isStill = (): boolean =>
  chosen ?? remembered() ?? matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setStill(still: boolean): void {
  chosen = still;
  try {
    localStorage.setItem(KEY, still ? 'yes' : 'no');
    chosen = undefined; // It is remembered now, so there is no need to keep it here as well.
  } catch {
    // Storage is blocked, so the choice lasts until the page is closed.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useStill = (): boolean => useSyncExternalStore(subscribe, isStill);
