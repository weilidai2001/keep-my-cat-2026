import { picture } from '../picture';
import type { Chapter } from '../types';

/** The first mission. Saying yes leads to the engineer chapter, saying no to the abroad one. */
export const drone = {
  drone: {
    picture: picture(
      'drone',
      'You study a drone blueprint, with the cat looking over your shoulder.',
    ),
    entrance: 'jackInTheBox',
    text: 'Do you want to become a drone engineer again? It will take a few weeks to retrain yourself though.',
    choices: [
      { text: 'Yes, why not?', to: 'drone-retrain' },
      { text: 'No, it takes too long.', to: 'drone-decline' },
    ],
  },
  'drone-retrain': {
    picture: picture(
      'drone-retrain',
      'A giant cat flies a drone by remote control. You hang from the drone, reading a huge book.',
    ),
    entrance: 'jackInTheBox',
    text: 'You have gone back to your old job. You have 2 missions left to win the game.',
    reward: 3500,
    lesson:
      'In 2037, STEM subjects will become even more important than they are now. People are much more likely to find jobs if they have skills in those areas.',
    next: 'engineer-abroad',
  },
  'drone-decline': {
    picture: picture('drone-decline', 'You nap on a bench while a robot rubs your back.'),
    entrance: 'jackInTheBox',
    text: 'No worries, you still have 5 more missions to go.',
    reward: 0,
    lesson:
      'STEM subjects will continue to be highly employable in 2037. But it doesn’t mean other jobs will completely disappear.',
    next: 'abroad',
  },
} as const satisfies Chapter;
