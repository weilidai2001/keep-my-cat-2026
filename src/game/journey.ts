import { story, type SceneId } from '../story';
import type { Picture } from '../story/types';

export interface JourneyStop {
  readonly id: SceneId;
  readonly picture: Picture;
  readonly lesson: string;
  readonly found: boolean;
}

/**
 * Every outcome that has a lesson, found or not. Two branches can share an outcome (living abroad,
 * for one), so each picture appears once, as the found one if there is one.
 */
export function journeyThrough(found: readonly SceneId[]): JourneyStop[] {
  const stops = new Map<string, JourneyStop>();
  for (const id of Object.keys(story.scenes) as SceneId[]) {
    const { picture, lesson } = story.scenes[id];
    if (lesson === undefined) continue;
    const stop = { id, picture, lesson, found: found.includes(id) };
    if (stop.found || !stops.has(picture.src)) stops.set(picture.src, stop);
  }
  return [...stops.values()];
}
