import { abroad } from './chapters/abroad';
import { drone } from './chapters/drone';
import { endings } from './chapters/endings';
import { engineer } from './chapters/engineer';
import { home } from './chapters/home';
import { intro } from './chapters/intro';
import { nomad } from './chapters/nomad';
import { map } from './map';
import type { Story } from './types';

const scenes = { ...intro, ...drone, ...engineer, ...abroad, ...nomad, ...home, ...endings };

export type SceneId = keyof typeof scenes;

/** The whole story. An exit that leads to a scene that does not exist fails to compile here. */
export const story: Story<SceneId> = {
  goal: 5000,
  start: 'intro-1',
  won: 'won',
  lost: 'lost',
  missions: Object.values(map.missions).map((mission) => mission.scene),
  scenes,
  map,
};
