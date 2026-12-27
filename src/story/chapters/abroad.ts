import { DIGITAL_NOMADS, STAYING_HOME } from '../lessons';
import { picture } from '../picture';
import type { Chapter } from '../types';

/** The fork after turning the drone job down: go to the nomad chapter, or stay in the home one. */
export const abroad = {
  abroad: {
    picture: picture('abroad', 'Your cat sits in a packed suitcase with a ticket in its mouth.'),
    entrance: 'jackInTheBox',
    text: 'Would you like to live abroad?',
    choices: [
      { text: 'Sounds fun!', to: 'abroad-go' },
      { text: 'I’m not leaving my home.', to: 'abroad-stay' },
    ],
  },
  'abroad-go': {
    picture: picture(
      'abroad-go',
      'You type on a sunny beach, with a cocktail beside you and a monkey on your shoulders.',
    ),
    entrance: 'jackInTheBox',
    text: 'You have saved money by living somewhere cheaper.',
    reward: 1500,
    lesson: DIGITAL_NOMADS,
    next: 'businessman',
  },
  'abroad-stay': {
    picture: picture(
      'abroad-stay',
      'It is raining cats. You smile under an umbrella that has blown inside out.',
    ),
    entrance: 'jackInTheBox',
    text: 'You like the British weather too much to leave? That’s OK. There are other things to try…',
    reward: 0,
    lesson: STAYING_HOME,
    next: 'traveller',
  },
} as const satisfies Chapter;
