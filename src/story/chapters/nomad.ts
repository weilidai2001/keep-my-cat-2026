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
    text: 'You met a successful businessman.',
    choices: [
      { text: 'Apply to be his accountant', to: 'businessman-accountant' },
      { text: 'Show him your sexy moves', to: 'businessman-dance' },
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
    lesson: 'Accountancy is one of the professions very likely to be taken by AI in 2037.',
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
    lesson: 'The entertainment industry will still need human workers in the future.',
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
      { text: 'I don’t mind waiting tables', to: 'maid-cafe-waiter' },
      { text: 'Sell yourself as a manager', to: 'maid-cafe-manager' },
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
      'After 20 years, you may no longer see human staff in fast food restaurants. But places like the maid café will still hire waitresses because the dining experience is as important as the food served.',
    next: 'nomad-kids',
  },
  'maid-cafe-manager': {
    picture: picture(
      'maid-cafe-manager',
      'You bring a business plan to the waitress, but a smiling tablet already runs the café. It says: Sorry.',
    ),
    entrance: 'jackInTheBox',
    text: 'Sorry, the place is managed perfectly by algorithms!',
    reward: 0,
    lesson:
      'Artificial intelligence is capable of taking over management tasks in certain working environments.',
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
    text: 'One step closer to becoming the smartest guy…',
    reward: 0,
    lesson: NO_CONTRIBUTION,
    next: 'billy',
  },
  billy: {
    picture: picture(
      'billy-1',
      'A curly-haired boy holding your cat asks: Sir, are you going back to the UK?',
    ),
    entrance: 'slide',
    text: 'A kid is looking for an adult to bring him back to the UK.',
    next: 'billy-money',
  },
  'billy-money': {
    picture: picture(
      'billy-2',
      'You say: I will go back once I’ve earned enough money. The boy says: Please take my money, sir. Can I go to the UK with you? I want to visit my grandma whom I’ve never met.',
    ),
    entrance: 'slide',
    next: 'billy-grandma',
  },
  'billy-grandma': {
    picture: picture(
      'billy-3',
      'The boy imagines his grandma holding up a sign that says Billy. She will pick me up at the airport.',
    ),
    entrance: 'slide',
    choices: [
      { text: 'Love to help', to: 'billy-help' },
      { text: 'Say no', to: 'billy-refuse' },
    ],
  },
  'billy-refuse': {
    picture: picture('billy-refuse', 'Don’t be an *rse… Go back and choose again.'),
    entrance: 'slide',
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
      'This boy is a second generation British expatriate, a child of digital nomads. Perhaps children like him would be quite common after 20 years.',
  },
} as const satisfies Chapter;
