import { CO_LIVING } from '../lessons';
import { picture } from '../picture';
import type { Chapter } from '../types';

/** Life at home: a lodger, a sheep farmer, an anxious robot, and an old lady on a bike. */
export const home = {
  traveller: {
    picture: picture('traveller', 'A young traveller sits on a suitcase and waves: Hi.'),
    entrance: 'jackInTheBox',
    text: 'A traveller wants to live with you for a while.',
    choices: [
      { text: 'Sure, why not!', to: 'traveller-welcome' },
      { text: 'Go away', to: 'traveller-reject' },
    ],
  },
  'traveller-welcome': {
    picture: picture(
      'traveller-welcome',
      'You and the traveller play video games together. He cheers, with the cat behind him.',
    ),
    entrance: 'jackInTheBox',
    text: 'Here is your rent money.',
    reward: 1500,
    lesson: CO_LIVING,
    next: 'farmer',
  },
  'traveller-reject': {
    picture: picture('traveller-reject', 'You push the door shut as the traveller waves: Bye.'),
    entrance: 'jackInTheBox',
    text: 'Hmm… No lodger, no rent.',
    reward: 0,
    lesson: CO_LIVING,
    next: 'farmer',
  },
  farmer: {
    picture: picture('farmer', 'A farmer in a flat cap smokes a pipe, surrounded by sheep.'),
    entrance: 'jackInTheBox',
    text: 'This farmer keeps a lot of sheep.',
    choices: [
      { text: 'Shear his sheep', to: 'farmer-shear' },
      { text: 'Play with the farmer', to: 'farmer-play' },
    ],
  },
  'farmer-shear': {
    picture: picture(
      'farmer-shear',
      'A sheep relaxes on a towel while robot arms shear it, serve it a drink and play it a record. You watch, holding scissors.',
    ),
    entrance: 'jackInTheBox',
    text: 'The sheep prefers a machine to you…',
    reward: 0,
    lesson: 'Farms will need fewer workers as machines get better.',
    next: 'robot',
  },
  'farmer-play': {
    picture: picture(
      'farmer-play',
      'You and the farmer knit a blanket together on the sofa. A sheep looks in through the window.',
    ),
    entrance: 'jackInTheBox',
    text: 'The farmer enjoys your company.',
    reward: 2000,
    lesson: 'With less farm work to do, farmers will have time for other things.',
    next: 'robot',
  },
  robot: {
    picture: picture(
      'robot',
      'Two gardening robots. One waters the flowers, the other holds its head and looks worried.',
    ),
    entrance: 'jackInTheBox',
    text: 'One of the robots is looking anxious.',
    choices: [
      { text: 'Rob it!', to: 'robot-rob' },
      { text: 'Try to help it.', to: 'robot-help' },
    ],
  },
  'robot-rob': {
    picture: picture('robot-rob', 'The robot knocks you out and says: Give me all the money…'),
    entrance: 'jackInTheBox',
    text: 'You picked the wrong robot to rob!',
    reward: 0,
    lesson: 'Robots may learn to look after themselves.',
    next: 'bike-ride',
  },
  'robot-help': {
    picture: picture(
      'robot-help',
      'You do the gardening while the robot and the cat meditate together.',
    ),
    entrance: 'jackInTheBox',
    text: 'You do its work, so that it has time to pray to its god.',
    reward: 2000,
    lesson: 'Who says robots won’t develop their own religion?',
    next: 'bike-ride',
  },
  'bike-ride': {
    picture: picture('bike-ride-1', 'You ride bikes with an old lady. The cat sits in her basket.'),
    entrance: 'slide',
    text: 'You go for a bike ride with an old lady.',
    next: 'bike-ride-worried',
  },
  'bike-ride-worried': {
    picture: picture('bike-ride-2', 'The old lady turns to you as you ride along.'),
    entrance: 'slide',
    caption: ['Old lady: “Young man, you look worried.”'],
    next: 'bike-ride-money',
  },
  'bike-ride-money': {
    picture: picture('bike-ride-3', 'You look worried, and then sad.'),
    entrance: 'slide',
    caption: [
      'You: “Well, I haven’t found enough money to keep my cat yet… I wish I could turn back time. 20 years ago, you didn’t need £5,000 to own a cat…”',
    ],
    next: 'bike-ride-headsets',
  },
  'bike-ride-headsets': {
    picture: picture(
      'bike-ride-4',
      'You, the old lady and the cat are all wearing VR headsets. The bikes are only in your heads.',
    ),
    entrance: 'slide',
    text: 'The bike ride was in virtual reality (VR) all along!',
    caption: ['Old lady: “Let’s go home.”'],
    next: 'bike-ride-tax',
  },
  'bike-ride-tax': {
    picture: picture(
      'bike-ride-5',
      'The old lady sits in an armchair with her headset pushed up. The cat lies at her feet.',
    ),
    entrance: 'slide',
    caption: [
      'Old lady: “20 years ago, people didn’t have to pay cat tax. But they couldn’t ride a bike in VR, either…”',
    ],
    next: 'bike-ride-plan',
  },
  'bike-ride-plan': {
    picture: picture(
      'bike-ride-6',
      'You drink tea together. The cat is in her arms and a photo of a boy stands on the table.',
    ),
    entrance: 'slide',
    caption: ['Old lady: “Look on the bright side, son.”'],
    text: 'She has a plan. Keep her company on more VR adventures, and she will help you pay the cat tax.',
    choices: [
      { text: 'Agree to the plan', to: 'bike-ride-agree' },
      { text: 'I’d rather lose my cat', to: 'bike-ride-refuse' },
    ],
  },
  'bike-ride-refuse': {
    picture: picture('bike-ride-refuse', 'Only the words, on an empty page.'),
    entrance: 'jackInTheBox',
    caption: ['What?! Go back and choose again.'],
    next: 'bike-ride-plan',
  },
  'bike-ride-agree': {
    picture: picture(
      'bike-ride-agree',
      'You, the old lady and the cat balance on yoga mats in VR headsets, dreaming of riding a bike.',
    ),
    entrance: 'jackInTheBox',
    text: 'Good choice!',
    reward: 2000,
    lesson: 'VR could let people do things that their bodies no longer can in real life.',
  },
} as const satisfies Chapter;
