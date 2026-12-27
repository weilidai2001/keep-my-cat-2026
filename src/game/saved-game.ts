import { story, type SceneId } from '../story';
import type { State } from './rules';

// The page shares its storage with every other site on the same github.io address, so the key says
// whose it is. Raise the version when a saved game from before would no longer make sense.
const KEY = 'keep-my-cat';
const VERSION = 1;

// Every outcome this player has ever reached. It outlives a game, so there is a reason to play again.
const FOUND_KEY = 'keep-my-cat-found';

const isSceneId = (value: unknown): value is SceneId =>
  typeof value === 'string' && Object.hasOwn(story.scenes, value);

const SCREENS: readonly unknown[] = [
  'title',
  'map',
  'scene',
  'journey',
] satisfies State['screen'][];

export function isState(value: unknown): value is State {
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
    return version === VERSION && isState(state) && state.screen !== 'title' ? state : null;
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

export function loadFound(): readonly SceneId[] {
  try {
    const found: unknown = JSON.parse(localStorage.getItem(FOUND_KEY) ?? '[]');
    return Array.isArray(found) ? found.filter(isSceneId) : [];
  } catch {
    return [];
  }
}

export function saveFound(found: readonly SceneId[]): void {
  try {
    localStorage.setItem(FOUND_KEY, JSON.stringify(found));
  } catch {
    // See saveGame.
  }
}
