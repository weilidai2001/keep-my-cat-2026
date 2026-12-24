import { story, type SceneId } from '../story';
import type { Picture } from '../story/types';

export interface JourneyStop {
  readonly id: SceneId;
  readonly picture: Picture;
  readonly lesson: string;
  readonly visited: boolean;
}

/**
 * Every outcome that has a lesson, visited or not. Two branches can share an outcome (living
 * abroad, for one), so each picture appears once, as the visited one if there is one.
 */
export function journeyThrough(visited: readonly SceneId[]): JourneyStop[] {
  const stops = new Map<string, JourneyStop>();
  for (const id of Object.keys(story.scenes) as SceneId[]) {
    const { picture, lesson } = story.scenes[id];
    if (lesson === undefined) continue;
    const stop = { id, picture, lesson, visited: visited.includes(id) };
    if (stop.visited || !stops.has(picture.src)) stops.set(picture.src, stop);
  }
  return [...stops.values()];
}
