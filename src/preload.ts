import { rules } from './game';
import type { State } from './game/rules';
import { story } from './story';
import { fileFor, loadPicture } from './ui/picture-files';

const mapArt = Object.values(
  import.meta.glob<string>('./ui/art/*.webp', { eager: true, query: '?url', import: 'default' }),
);

/** Loads the pictures the player may see next, so that no screen has to wait for one. */
export function preloadUpcoming(state: State): void {
  const upcoming = rules.upcomingFrom(state).map((id) => fileFor(story.scenes[id].picture));
  const alsoSoon = state.screen === 'scene' ? mapArt : [];
  // A failed download does not matter here: it is tried again when the picture is shown.
  for (const src of [...upcoming, ...alsoSoon]) loadPicture(src).catch(() => undefined);
}
