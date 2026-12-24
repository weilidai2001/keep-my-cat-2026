import type { TargetAndTransition, Variants } from 'motion/react';
import type { Entrance } from '../story/types';

// Close to linear at the end, as a card pushed across a table would be.
const PUSH = { duration: 0.4, ease: [0.22, 1, 0.36, 1] } as const;

interface Effect {
  /** Before the picture arrives. */
  readonly hidden: TargetAndTransition;
  /** The picture arriving. */
  readonly shown: TargetAndTransition;
  /** What this effect does to the picture that was there before. */
  readonly pushOut: TargetAndTransition;
}

/** To add an effect, name it in Entrance (story/types.ts) and describe it here. */
const effects: Record<Entrance, Effect> = {
  jackInTheBox: {
    hidden: { opacity: 0, scale: 0.1, rotate: 30 },
    shown: {
      opacity: 1,
      scale: [0.1, 1, 1, 1],
      rotate: [30, -10, 3, 0],
      transition: { duration: 0.7, times: [0, 0.5, 0.7, 1], ease: 'easeOut' },
    },
    pushOut: { opacity: 0, transition: { duration: 0.1 } },
  },
  zoom: {
    hidden: { opacity: 0, scale: 0.3 },
    shown: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: 'easeOut' } },
    pushOut: { opacity: 0, transition: { duration: 0.1 } },
  },
  slide: {
    hidden: { x: '100%' },
    shown: { x: 0, transition: PUSH },
    pushOut: { x: '-100%', transition: PUSH },
  },
};

/**
 * Variants for a picture that arrives with the given effect. How it leaves depends on the picture
 * that replaces it, whose effect comes in as `custom`.
 */
export function entranceVariants(entrance: Entrance) {
  const { hidden, shown } = effects[entrance];
  return {
    hidden,
    shown,
    gone: (next: Entrance) => effects[next].pushOut,
  } satisfies Variants;
}
