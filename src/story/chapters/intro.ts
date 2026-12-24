import { picture } from '../picture';
import type { Chapter } from '../types';

const skip = { text: 'Skip intro', to: 'drone' } as const;

/** London, 2037: a tax collector gives you three months to find £5,000 for your cat. */
export const intro = {
  'intro-1': {
    picture: picture(
      'intro-1',
      'Welcome to 2037 London. A street full of robots, drones and cameras. A news stand reads: Prince George dates stripper.',
    ),
    entrance: 'slide',
    next: 'intro-2',
    skip,
  },
  'intro-2': {
    picture: picture(
      'intro-2',
      'In 2037, work is no longer necessary. You, a drone engineer, have also quit your job. This is because the government is paying everyone a basic income.',
    ),
    entrance: 'slide',
    next: 'intro-3',
    skip,
  },
  'intro-3': {
    picture: picture(
      'intro-3',
      'One day: knock, knock. You are reading in a chair with your cat. Your robot says: Master, there is someone at the door.',
    ),
    entrance: 'slide',
    next: 'intro-4',
    skip,
  },
  'intro-4': {
    picture: picture(
      'intro-4',
      'An officer at the door says: Good morning sir. I am here to take away your cat. The cat is shocked.',
    ),
    entrance: 'slide',
    next: 'intro-5',
    skip,
  },
  'intro-5': {
    picture: picture(
      'intro-5',
      'Wait a sec. You fight the officer for the cat, shouting: Don’t take away my baby! The officer says: Haven’t you checked your email, sir?',
    ),
    entrance: 'slide',
    next: 'intro-6',
    skip,
  },
  'intro-6': {
    picture: picture(
      'intro-6',
      'In order to control the overgrown cat population, the government has to tax everyone £5,000 for each cat kept. On a pair of scales, three cats outweigh a pile of luxury goods.',
    ),
    entrance: 'slide',
    next: 'intro-7',
    skip,
  },
  'intro-7': {
    picture: picture(
      'intro-7',
      'The officer says: You haven’t paid your tax, but… You say: I don’t have £5,000… The officer says: I would like to give you some more time. I will come back in 3 months.',
    ),
    entrance: 'slide',
    next: 'intro-8',
    skip,
  },
  'intro-8': {
    picture: picture(
      'intro-8',
      'I will do anything to… find £5,000 and keep my cat! You fly off like a superhero, with the cat beside you.',
    ),
    entrance: 'slide',
    next: 'drone',
    nextText: 'Start game',
  },
} as const satisfies Chapter;
