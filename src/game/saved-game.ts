import { story, type SceneId } from '../story';
import type { State } from './rules';

// The page shares its storage with every other site on the same github.io address, so the key says
// whose it is. Raise the version when a saved game from before would no longer make sense.
const KEY = 'keep-my-cat';
const VERSION = 1;

const isSceneId = (value: unknown): value is SceneId =>
  typeof value === 'string' && Object.hasOwn(story.scenes, value);

const SCREENS: readonly unknown[] = ['map', 'scene', 'journey'] satisfies State['screen'][];

function isState(value: unknown): value is State {
  if (typeof value !== 'object' || value === null) return false;
  const { screen, sceneId, visited } = value as Record<string, unknown>;
  return (
    SCREENS.includes(screen) &&
    isSceneId(sceneId) &&
    Array.isArray(visited) &&
    visited.every(isSceneId)
  );
}

/** The game the player left behind, if there is one that still makes sense. */
export function loadGame(): State | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (typeof saved !== 'object' || saved === null) return null;
    const { version, state } = saved as Record<string, unknown>;
    return version === VERSION && isState(state) ? state : null;
  } catch {
    return null; // Storage is blocked, or holds something that is not ours.
  }
}

export function saveGame(state: State): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: VERSION, state }));
  } catch {
    // Storage is blocked or full. The game still works, it just cannot be continued later.
  }
}

export function clearGame(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing was saved, then.
  }
}
