import { useSyncExternalStore } from 'react';

/**
 * A yes or no that the player can change at any moment, and that is remembered. Until they do,
 * `byDefault` decides. If its answer can change, `watchDefault` tells when, until it is stopped.
 */
export function createSetting(
  key: string,
  byDefault: () => boolean,
  watchDefault?: (onChange: () => void) => () => void,
) {
  const listeners = new Set<() => void>();
  let chosen: boolean | undefined;

  function remembered(): boolean | undefined {
    try {
      const value = localStorage.getItem(key);
      return value === null ? undefined : value === 'yes';
    } catch {
      return undefined;
    }
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const stopWatching = watchDefault?.(listener);
    return () => {
      listeners.delete(listener);
      stopWatching?.();
    };
  }

  const get = (): boolean => chosen ?? remembered() ?? byDefault();

  function set(value: boolean): void {
    chosen = value;
    try {
      localStorage.setItem(key, value ? 'yes' : 'no');
      chosen = undefined; // It is remembered now, so there is no need to keep it here as well.
    } catch {
      // Storage is blocked, so the choice lasts until the page is closed.
    }
    for (const listener of listeners) listener();
  }

  return { get, set, use: (): boolean => useSyncExternalStore(subscribe, get) };
}
