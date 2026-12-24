import { createRules, type GameState } from '../engine';
import { story, type SceneId } from '../story';

export const rules = createRules(story);

export type State = GameState<SceneId>;
