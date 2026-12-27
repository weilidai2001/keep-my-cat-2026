import { useEffect, useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
let isOn = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Not every browser has a voice. Without one, there is nothing to offer. */
export const canRead = (): boolean =>
  'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

export const useIsReading = (): boolean => useSyncExternalStore(subscribe, () => isOn);

export function setReading(on: boolean): void {
  isOn = on;
  for (const listener of listeners) listener();
}

/**
 * Reads the words aloud, if the player asked for that, and again whenever they change. The latest
 * words win, so a dialog can be read over the screen behind it.
 */
export function useReadAloud(words: string): void {
  const isReading = useIsReading();

  useEffect(() => {
    if (!isReading || !words) return undefined;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(words);
    speech.lang = 'en-GB';
    speech.rate = 0.95;
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [isReading, words]);
}
