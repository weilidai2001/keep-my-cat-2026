import { COMMUNITY_WORK, NO_CONTRIBUTION } from '../lessons';
import { picture } from '../picture';
import type { Chapter } from '../types';

/** Life abroad: a businessman, a maid café, the neighbours, and a boy called Billy. */
export const nomad = {
  businessman: {
    picture: picture(
      'businessman',
      'A stern businessman with a robot behind him says: Show me what you’ve got.',
    ),
    entrance: 'jackInTheBox',
    text: 'You meet a successful businessman.',
    choices: [
      { text: 'Apply to be his accountant', to: 'businessman-accountant' },
      { text: 'Show him your dance moves', to: 'businessman-dance' },
    ],
  },
  'businessman-accountant': {
    picture: picture(
      'businessman-accountant',
      'The businessman says: You’re fired. You are sitting in a rubbish bin.',
    ),
    entrance: 'jackInTheBox',
    text: 'He prefers AI.',
    reward: 0,
    lesson: 'Accounting is one of the jobs that AI is most likely to take.',
    next: 'maid-cafe',
  },
  'businessman-dance': {
    picture: picture(
      'businessman-dance',
      'You dance on a pole in pink pants. Money flies at you and somebody shouts: Yes! Baby.',
    ),
    entrance: 'jackInTheBox',
    text: 'He likes it.',
    reward: 2000,
    lesson: 'Entertainment will still need human workers.',
    next: 'maid-cafe',
  },
  'maid-cafe': {
    picture: picture(
      'maid-cafe',
      'A waitress in a maid outfit and cat ears holds a heart-shaped menu under a welcome banner.',
    ),
    entrance: 'jackInTheBox',
    text: 'A maid café just opened.',
    choices: [
      { text: 'Offer to be a waiter', to: 'maid-cafe-waiter' },
      { text: 'Offer to be the manager', to: 'maid-cafe-manager' },
    ],
  },
  'maid-cafe-waiter': {
    picture: picture(
      'maid-cafe-waiter',
      'You pour tea in a maid outfit and cat ears. A customer stares in alarm.',
    ),
    entrance: 'jackInTheBox',
    text: 'That was embarrassing but worth it!',
    reward: 2000,
    lesson:
      'There may be no human staff left in fast food restaurants. But places like the maid café will still hire people, because the experience matters as much as the food.',
    next: 'nomad-kids',
  },
  'maid-cafe-manager': {
    picture: picture(
      'maid-cafe-manager',
      'You bring a business plan to the waitress, but a smiling tablet already runs the café. It says: Sorry.',
    ),
    entrance: 'jackInTheBox',
    text: 'Sorry, a computer already manages this place perfectly!',
    reward: 0,
    lesson: 'Artificial intelligence (AI) can take over some of the work that managers do.',
    next: 'nomad-kids',
  },
  'nomad-kids': {
    picture: picture(
      'nomad-kids',
      'You are reading at home. Two children and a robot look in through the window.',
    ),
    entrance: 'jackInTheBox',
    text: 'Today is Sunday. Your neighbour’s kids seem to want to play with you.',
    choices: [
      { text: 'Host a workshop for them', to: 'nomad-kids-workshop' },
      { text: 'I’d rather be alone!', to: 'nomad-kids-alone' },
    ],
  },
  'nomad-kids-workshop': {
    picture: picture(
      'nomad-kids-workshop',
      'You teach the children to paint. You are covered in paint and one child hugs the cat.',
    ),
    entrance: 'jackInTheBox',
    text: 'The local council appreciates your kind work.',
    reward: 2000,
    lesson: COMMUNITY_WORK,
    next: 'billy',
  },
  'nomad-kids-alone': {
    picture: picture(
      'nomad-kids-alone',
      'You sit on the floor while a robot projects a lesson: Philosophy, advanced level. The cat knocks over a mug.',
    ),
    entrance: 'jackInTheBox',
    text: 'You are one step closer to being the smartest person in the room…',
    reward: 0,
    lesson: NO_CONTRIBUTION,
    next: 'billy',
  },
  billy: {
    picture: picture('billy-1', 'A curly-haired boy stands in front of you, holding your cat.'),
    entrance: 'slide',
    text: 'This is Billy. His parents are looking for someone to take him to his grandma in the UK.',
    caption: ['Billy: “Sir, are you going back to the UK?”'],
    next: 'billy-money',
  },
  'billy-money': {
    picture: picture('billy-2', 'You think about it. Billy holds out some money.'),
    entrance: 'slide',
    caption: [
      'You: “I will go back once I’ve earned enough money.”',
      'Billy: “Please take my money, sir. Can I go to the UK with you? I want to visit my grandma, whom I’ve never met.”',
    ],
    next: 'billy-grandma',
  },
  'billy-grandma': {
    picture: picture(
      'billy-3',
      'Billy imagines his grandma, holding up a sign with his name and two hearts.',
    ),
    entrance: 'slide',
    caption: ['Billy: “She will pick me up at the airport.”'],
    choices: [
      { text: 'Yes, I’d love to help', to: 'billy-help' },
      { text: 'No, sorry', to: 'billy-refuse' },
    ],
  },
  'billy-refuse': {
    picture: picture('billy-refuse', 'Only the words, on an empty page.'),
    entrance: 'slide',
    caption: ['Don’t be mean… Go back and choose again.'],
    next: 'billy-grandma',
  },
  'billy-help': {
    picture: picture(
      'billy-help',
      'You, Billy and the cat fly over London, strapped to a big drone.',
    ),
    entrance: 'slide',
    text: 'Everyone is happy now.',
    reward: 2000,
    lesson:
      'Billy is British, but he has never lived in the UK, because his parents are digital nomads. There may be many more children like him.',
  },
} as const satisfies Chapter;
