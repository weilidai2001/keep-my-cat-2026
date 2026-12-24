import { picture } from '../picture';
import type { Chapter } from '../types';

export const endings = {
  won: {
    picture: picture('won', 'You hug your cat, surrounded by hearts.'),
    entrance: 'zoom',
    text: 'You win!',
  },
  lost: {
    picture: picture('lost', 'Your cat waves goodbye with a pink handkerchief.'),
    entrance: 'zoom',
    text: 'You lose!',
  },
} as const satisfies Chapter;
