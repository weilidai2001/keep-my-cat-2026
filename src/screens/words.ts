import { journeyThrough, type Game } from '../game';
import { story } from '../story';
import type { MapMission } from '../story/types';
import { money } from '../ui/money';
import { explainEnding } from './ending';

export const TAGLINE = 'An illustrated story from 2017 about life in 2037';
export const WARNING = 'Contains some adult humour, such as a comic pole dance';

export const nextMission = (game: Game): MapMission | undefined =>
  Object.values(story.map.missions).find(({ scene }) => scene === game.state.sceneId);

export const moneySoFar = (balance: number): string =>
  `You have ${money(balance)} of ${money(story.goal)}`;

export const moneyEarned = (reward: number): string =>
  reward > 0 ? `You earn ${money(reward)}` : 'You earn nothing';

export function outcomesFound(game: Game): string {
  const stops = journeyThrough(game.found);
  return `You have found ${stops.filter((stop) => stop.found).length} of ${stops.length} outcomes`;
}

interface Words {
  /** What the picture shows, for those who cannot see it. */
  readonly picture: string;
  /** What there is to read. */
  readonly text: string;
  /** What can be done next. */
  readonly options: string;
}

/** The current screen in words: for screen readers, and for reading aloud. */
export function wordsOn(game: Game): Words {
  const { state, balance, saved, page } = game;
  const none = { picture: '', text: '', options: '' };
  // The About page is a page of text, which a screen reader reads by itself.
  if (page === 'about') return none;

  const journey = {
    ...none,
    text: `${outcomesFound(game)}.`,
    options: 'Open a picture to see what it says about 2037.',
  };
  if (page === 'found') return journey;

  switch (state.screen) {
    case 'title':
      return {
        ...none,
        text: `Keep my cat! ${TAGLINE}. ${WARNING}.`,
        options: saved
          ? `${moneySoFar(balance)}. Press Continue to go on with your game.`
          : 'Press Start to begin.',
      };
    case 'map':
      return {
        ...none,
        text: `${moneySoFar(balance)}.`,
        options: `Next mission: ${nextMission(game)?.title ?? ''}.`,
      };
    case 'journey':
      return journey;
    case 'scene': {
      const scene = story.scenes[state.sceneId];
      const said = [
        scene.choices && `${moneySoFar(balance)}.`,
        scene.text,
        ...(scene.caption ?? []),
        explainEnding(state),
        scene.reward !== undefined && `${moneyEarned(scene.reward)}. ${moneySoFar(balance)}.`,
        scene.lesson && `In 2037: ${scene.lesson}`,
      ];
      return {
        picture: scene.picture.alt,
        text: said.filter(Boolean).join(' '),
        options: scene.choices
          ? `You can choose: ${scene.choices.map(({ text }) => text).join(' Or: ')}`
          : '',
      };
    }
  }
}
