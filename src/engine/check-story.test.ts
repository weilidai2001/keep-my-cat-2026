import { describe, expect, it } from 'vitest';
import { checkStory } from './check-story';
import type { SceneRules, StoryGraph } from './story-graph';

const storyWith = (scenes: Record<string, SceneRules>, goal = 10): StoryGraph => ({
  goal,
  start: 'start',
  won: 'won',
  lost: 'lost',
  missions: [],
  scenes: { won: {}, lost: {}, ...scenes },
});

describe('checkStory', () => {
  it('accepts a sound story', () => {
    expect(checkStory(storyWith({ start: { next: 'job' }, job: { reward: 10 } }))).toEqual([]);
  });

  it('finds scenes that cannot be reached', () => {
    const story = storyWith({ start: { reward: 10 }, island: { next: 'start' } });
    expect(checkStory(story)).toEqual(['"island" cannot be reached.']);
  });

  it('finds dead ends', () => {
    const story = storyWith({
      start: {
        choices: [
          { text: 'A', to: 'job' },
          { text: 'B', to: 'wall' },
        ],
      },
      job: { reward: 10 },
      wall: {},
    });
    expect(checkStory(story)).toEqual([expect.stringContaining('"wall" is a dead end')]);
  });

  it('finds a goal that cannot be met', () => {
    const story = storyWith({ start: { reward: 10 } }, 50);
    expect(checkStory(story)).toEqual(['The goal is 50, but only 10 can be earned.']);
  });

  it('finds endings that lead somewhere', () => {
    const story = storyWith({ start: { reward: 10 }, won: { next: 'start' } });
    expect(checkStory(story)).toEqual(['"won" ends the story but has exits.']);
  });

  it('refuses a reward that can be earned forever', () => {
    const story = storyWith({ start: { next: 'job' }, job: { reward: 1, next: 'start' } });
    expect(() => checkStory(story)).toThrow('A reward sits on a loop');
  });
});
