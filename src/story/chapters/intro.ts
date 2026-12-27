import { picture } from '../picture';
import type { Chapter } from '../types';

const skip = { text: 'Skip intro', to: 'drone' } as const;

/** London, 2037: a tax collector gives you three months to find £5,000 for your cat. */
export const intro = {
  'intro-1': {
    picture: picture(
      'intro-1',
      'A street full of robots, drones and cameras. A news stand reads: Cat prices rise again.',
    ),
    entrance: 'slide',
    // These words are drawn too, but they fade away, and a picture that stands still never has them.
    text: 'Welcome to London in the year 2037.',
    next: 'intro-2',
    skip,
  },
  'intro-2': {
    picture: picture(
      'intro-2',
      'You and your cat sit on the floor, playing video games. The government hands out money.',
    ),
    entrance: 'slide',
    caption: [
      'In 2037, work is no longer necessary. You, a drone engineer, have also quit your job.',
      'This is because the government is paying everyone a basic income.',
    ],
    next: 'intro-3',
    skip,
  },
  'intro-3': {
    picture: picture('intro-3', 'You are reading in a chair with your cat, while a robot hoovers.'),
    entrance: 'slide',
    caption: ['One day: knock, knock!', 'Robot: “Master, there is someone at the door.”'],
    next: 'intro-4',
    skip,
  },
  'intro-4': {
    picture: picture(
      'intro-4',
      'An officer in uniform stands at the door, then reaches for your cat. The cat is shocked.',
    ),
    entrance: 'slide',
    caption: ['Officer: “Good morning, sir. I am here to take away your cat.”'],
    next: 'intro-5',
    skip,
  },
  'intro-5': {
    picture: picture('intro-5', 'You and the officer both pull at the cat.'),
    entrance: 'slide',
    caption: [
      'You: “Wait a sec. Don’t take away my baby!”',
      'Officer: “Haven’t you checked your email, sir?”',
    ],
    next: 'intro-6',
    skip,
  },
  'intro-6': {
    picture: picture(
      'intro-6',
      'On a pair of scales, three cats weigh more than a pile of luxury goods.',
    ),
    entrance: 'slide',
    caption: [
      'There are too many cats. To control them, the government taxes everyone £5,000 for each cat.',
    ],
    next: 'intro-7',
    skip,
  },
  'intro-7': {
    picture: picture(
      'intro-7',
      'The officer scratches her head. You cry, and hold your cat tight.',
    ),
    entrance: 'slide',
    caption: [
      'Officer: “You haven’t paid your tax, but…”',
      'You: “I don’t have £5,000…”',
      'Officer: “I would like to give you some more time. I will come back in 3 months.”',
    ],
    next: 'intro-8',
    skip,
  },
  'intro-8': {
    picture: picture('intro-8', 'You fly off like a superhero, with the cat beside you.'),
    entrance: 'slide',
    caption: ['You: “I will do anything to find £5,000 and keep my cat!”'],
    next: 'drone',
    nextText: 'Start game',
  },
} as const satisfies Chapter;
