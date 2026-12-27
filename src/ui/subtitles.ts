import { createSetting } from './setting';

// A picture is a square, so the shorter side of the screen limits it. On less than the width of the
// smallest phone, drawn words are smaller than typed ones. That happens on a phone held sideways,
// and where the letters were made bigger or the page was zoomed in.
const SMALL_PICTURE = '(width < 20rem) or (height < 20rem)';

/** Whether drawn words are hard to use here: too small, or not in the player's language. */
const areNeeded = (): boolean =>
  // A browser that translates the page changes its language, but it cannot translate a drawing.
  matchMedia(SMALL_PICTURE).matches || document.documentElement.lang !== 'en';

function watchNeed(onChange: () => void) {
  const smallPicture = matchMedia(SMALL_PICTURE);
  smallPicture.addEventListener('change', onChange);
  const translation = new MutationObserver(onChange);
  translation.observe(document.documentElement, { attributeFilter: ['lang'] });
  return () => {
    smallPicture.removeEventListener('change', onChange);
    translation.disconnect();
  };
}

// What the player chose in the game wins over what seems to be needed.
const subtitles = createSetting('keep-my-cat-subtitles', areNeeded, watchNeed);

export const setSubtitles = subtitles.set;
/** Whether to type out the words that are drawn in the pictures. */
export const useSubtitles = subtitles.use;
