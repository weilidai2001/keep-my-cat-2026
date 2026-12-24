/** The mission map. See StoryMap in types.ts for how to draw one. */
export const map = {
  rows: [
    '?..R..O   ',
    '      .   ',
    '      .   ',
    'E..D  F  ?',
    '.  .  .  .',
    '.  .  .  .',
    'K  A..T  B',
    '.  .     .',
    '.  .     .',
    '?  S..C..N',
  ],
  missions: {
    D: { scene: 'drone', title: 'Drone engineer' },
    E: { scene: 'engineer-abroad', title: 'Living abroad as an engineer' },
    K: { scene: 'engineer-kids', title: 'The neighbour’s kids' },
    A: { scene: 'abroad', title: 'Living abroad' },
    S: { scene: 'businessman', title: 'The successful businessman' },
    C: { scene: 'maid-cafe', title: 'The maid café' },
    N: { scene: 'nomad-kids', title: 'The kids next door' },
    B: { scene: 'billy', title: 'A boy called Billy' },
    T: { scene: 'traveller', title: 'The traveller' },
    F: { scene: 'farmer', title: 'The sheep farmer' },
    O: { scene: 'robot', title: 'The anxious robot' },
    R: { scene: 'bike-ride', title: 'The bike ride' },
  },
} as const;
