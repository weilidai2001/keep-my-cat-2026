import { useSyncExternalStore } from 'react';
import { createSetting } from './setting';

const subtitles = createSetting('keep-my-cat-subtitles', () => false);

// The smallest phone is this wide. With less, the letters were made bigger, or the page was zoomed
// in. A drawing stays as wide as the screen, so its words are now smaller than typed ones.
const BIG_LETTERS = '(width < 20rem) or (height < 20rem)';

/** Whether drawn words are not enough for this player: too small, or not in their language. */
const areNeeded = (): boolean =>
  // A browser that translates the page changes its language, but it cannot translate a drawing.
  matchMedia(BIG_LETTERS).matches || document.documentElement.lang !== 'en';

function subscribe(listener: () => void) {
  const bigLetters = matchMedia(BIG_LETTERS);
  bigLetters.addEventListener('change', listener);
  const translation = new MutationObserver(listener);
  translation.observe(document.documentElement, { attributeFilter: ['lang'] });
  return () => {
    bigLetters.removeEventListener('change', listener);
    translation.disconnect();
  };
}

export const setSubtitles = subtitles.set;

/** Whether to type out the words that are drawn in the pictures, and whether there is a choice. */
export function useSubtitles() {
  const areChosen = subtitles.use();
  const needed = useSyncExternalStore(subscribe, areNeeded);
  return { areShown: areChosen || needed, areNeeded: needed };
}
