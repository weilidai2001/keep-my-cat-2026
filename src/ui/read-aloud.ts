import { useEffect, useState } from 'react';

/** Not every browser has a voice. Without one, there is nothing to offer. */
const canRead = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

export interface Reader {
  readonly canRead: boolean;
  readonly isReading: boolean;
  readonly toggle: () => void;
}

/** Reads the words aloud, once switched on, and again whenever they change. */
export function useReadAloud(words: string): Reader {
  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    if (!isReading || !words) return undefined;
    const speech = new SpeechSynthesisUtterance(words);
    speech.lang = 'en-GB';
    speech.rate = 0.95;
    window.speechSynthesis.speak(speech);
    return () => window.speechSynthesis.cancel();
  }, [isReading, words]);

  return { canRead: canRead(), isReading, toggle: () => setIsReading((was) => !was) };
}
