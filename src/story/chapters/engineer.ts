import { COMMUNITY_WORK, DIGITAL_NOMADS, NO_CONTRIBUTION, STAYING_HOME } from '../lessons';
import { picture } from '../picture';
import type { Chapter } from '../types';

/** The short branch: with an engineer's salary, one more good choice wins. */
export const engineer = {
  'engineer-abroad': {
    picture: picture('abroad', 'Your cat sits in a packed suitcase with a ticket in its mouth.'),
    entrance: 'jackInTheBox',
    text: 'Would you like to live abroad?',
    choices: [
      { text: 'Sounds fun!', to: 'engineer-abroad-go' },
      { text: 'I’m not leaving home.', to: 'engineer-abroad-stay' },
    ],
  },
  'engineer-abroad-go': {
    picture: picture(
      'abroad-go',
      'You type on a sunny beach, with a cocktail beside you and a monkey on your shoulders.',
    ),
    entrance: 'jackInTheBox',
    text: 'You have saved money by living somewhere cheaper.',
    reward: 1500,
    lesson: DIGITAL_NOMADS,
  },
  'engineer-abroad-stay': {
    picture: picture(
      'abroad-stay',
      'It is raining cats. You smile under an umbrella that has blown inside out.',
    ),
    entrance: 'jackInTheBox',
    text: 'You like the British weather too much to leave? That’s OK. There are other things to try…',
    reward: 0,
    lesson: STAYING_HOME,
    next: 'engineer-kids',
  },
  'engineer-kids': {
    picture: picture(
      'engineer-kids',
      'You are reading at home. Two children and a robot look in through the window.',
    ),
    entrance: 'jackInTheBox',
    text: 'Today is Sunday. Your neighbour’s kids seem to want to play with you.',
    choices: [
      { text: 'Host a workshop for them', to: 'engineer-kids-workshop' },
      { text: 'I’d rather be alone!', to: 'engineer-kids-alone' },
    ],
  },
  'engineer-kids-workshop': {
    picture: picture(
      'engineer-kids-workshop',
      'You and the children fly drones together. One of them carries the cat.',
    ),
    entrance: 'jackInTheBox',
    text: 'The local council appreciates your kind work.',
    reward: 2000,
    lesson: COMMUNITY_WORK,
  },
  'engineer-kids-alone': {
    picture: picture(
      'engineer-kids-alone',
      'You sit on the floor while a robot projects a lesson: Philosophy, advanced level. The cat knocks over a mug.',
    ),
    entrance: 'jackInTheBox',
    text: 'You are one step closer to being the smartest person in the room…',
    reward: 0,
    lesson: NO_CONTRIBUTION,
  },
} as const satisfies Chapter;
