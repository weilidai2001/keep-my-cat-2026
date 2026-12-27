import { bestEarningsUntil, wayTo } from '../engine';
import { story, type SceneId } from '../story';
import type { MapMission, Picture } from '../story/types';

/** Where to look for an outcome that has not been found yet. */
export interface Hint {
  readonly mission: string;
  /** What to answer on the way there. */
  readonly choices: readonly string[];
  /** Whether a player can have won, and so be done, before getting there. */
  readonly canWinFirst: boolean;
}

export interface JourneyStop {
  readonly id: SceneId;
  readonly picture: Picture;
  readonly lesson: string;
  readonly found: boolean;
  readonly hint: Hint;
}

const mostEarnedAt = bestEarningsUntil(story);
const missions: readonly MapMission<SceneId>[] = Object.values(story.map.missions);

function hintFor(id: SceneId): Hint {
  const { mission, choices } = wayTo(story, id);
  return {
    mission: missions.find(({ scene }) => scene === mission)?.title ?? '',
    choices: choices.map(({ text }) => text),
    canWinFirst: mission !== undefined && mostEarnedAt[mission] >= story.goal,
  };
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
    const stop = { id, picture, lesson, found: found.includes(id), hint: hintFor(id) };
    if (stop.found || !stops.has(picture.src)) stops.set(picture.src, stop);
  }
  return [...stops.values()];
}
