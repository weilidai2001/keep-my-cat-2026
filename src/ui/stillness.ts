import { createSetting } from './setting';

// What the player chose in the game wins over what their device asks for.
const still = createSetting(
  'keep-my-cat-still',
  () => matchMedia('(prefers-reduced-motion: reduce)').matches,
);

/** Whether pictures should stand still. */
export const isStill = still.get;
export const setStill = still.set;
export const useStill = still.use;
