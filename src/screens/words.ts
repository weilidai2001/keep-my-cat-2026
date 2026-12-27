import type { Game } from '../game';
import { story } from '../story';
import type { MapMission } from '../story/types';
import { money } from '../ui/money';
import { explainEnding } from './ending';

export const nextMission = (game: Game): MapMission | undefined =>
  Object.values(story.map.missions).find(({ scene }) => scene === game.state.sceneId);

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
  const { state, balance, isAbout } = game;
  const none = { picture: '', text: '', options: '' };
  // The About page is a page of text, which a screen reader reads by itself.
  if (isAbout) return none;

  switch (state.screen) {
    case 'title':
      return none;
    case 'map':
      return {
        ...none,
        text: `You have ${money(balance)} of ${money(story.goal)}.`,
        options: `Next mission: ${nextMission(game)?.title ?? ''}. Tap the pink dot to start.`,
      };
    case 'journey':
      return {
        ...none,
        text: 'This is your journey. Tap a picture to see what it says about 2037.',
      };
    case 'scene': {
      const scene = story.scenes[state.sceneId];
      const reward = scene.reward && `You earn ${money(scene.reward)}.`;
      const said = [
        scene.text,
        ...(scene.caption ?? []),
        explainEnding(state),
        scene.reward === 0 ? 'You earn nothing.' : reward,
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
