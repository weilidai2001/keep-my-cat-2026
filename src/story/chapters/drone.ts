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
    text: 'Do you want to be a drone engineer again? You would need a few weeks of training first.',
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
      'Science, technology, engineering and maths will matter even more than they do now. People with those skills will find jobs more easily.',
    next: 'engineer-abroad',
  },
  'drone-decline': {
    picture: picture('drone-decline', 'You nap on a bench while a robot rubs your back.'),
    entrance: 'jackInTheBox',
    text: 'No worries, you still have 5 more missions to go.',
    reward: 0,
    lesson:
      'Science and technology skills will still be the surest way to a job. But other jobs will not disappear completely.',
    next: 'abroad',
  },
} as const satisfies Chapter;
