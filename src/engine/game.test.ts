import { describe, expect, it } from 'vitest';
import { createRules, type GameAction, type GameState } from './game';
import type { StoryGraph } from './story-graph';

// A small story: a prologue, two missions, and a scene that sends you back to choose again.
type Id =
  'hello' | 'work' | 'work-yes' | 'work-no' | 'sing' | 'sing-yes' | 'sing-no' | 'won' | 'lost';

const story: StoryGraph<Id> = {
  goal: 100,
  start: 'hello',
  won: 'won',
  lost: 'lost',
  missions: ['work', 'sing'],
  scenes: {
    hello: { next: 'work' },
    work: {
      choices: [
        { text: 'Yes', to: 'work-yes' },
        { text: 'No', to: 'work-no' },
      ],
    },
    'work-yes': { reward: 60, next: 'sing' },
    'work-no': { reward: 0, next: 'sing' },
    sing: {
      choices: [
        { text: 'Yes', to: 'sing-yes' },
        { text: 'No', to: 'sing-no' },
      ],
    },
    'sing-yes': { reward: 40 },
    'sing-no': { next: 'sing' },
    won: {},
    lost: {},
  },
};

const rules = createRules(story);

const play = (...actions: GameAction<Id>[]): GameState<Id> =>
  actions.reduce(rules.reduce, rules.newGame);

const toFirstMission: GameAction<Id>[] = [
  { type: 'start' },
  { type: 'leave', to: 'work' },
  { type: 'openMission' },
];

describe('the game rules', () => {
  it('starts on the title screen with no money', () => {
    expect(rules.newGame.screen).toBe('title');
    expect(rules.balanceOf(rules.newGame)).toBe(0);
  });

  it('shows the map before a mission, and the mission once it is opened', () => {
    const onMap = play({ type: 'start' }, { type: 'leave', to: 'work' });
    expect(onMap).toMatchObject({ screen: 'map', sceneId: 'work' });
    expect(onMap.visited).not.toContain('work');

    const opened = rules.reduce(onMap, { type: 'openMission' });
    expect(opened).toMatchObject({ screen: 'scene', sceneId: 'work' });
    expect(opened.visited).toContain('work');
  });

  it('pays a reward on reaching an outcome, and remembers the balance before it', () => {
    const state = play(...toFirstMission, { type: 'leave', to: 'work-yes' });
    expect(rules.balanceOf(state)).toBe(60);
    expect(rules.previousBalanceOf(state)).toBe(0);
  });

  it('is won when the goal is met, and then shows the journey', () => {
    const won = play(
      ...toFirstMission,
      { type: 'leave', to: 'work-yes' },
      { type: 'leave', to: 'sing' },
      { type: 'openMission' },
      { type: 'leave', to: 'sing-yes' },
      { type: 'leave' },
    );
    expect(won).toMatchObject({ screen: 'scene', sceneId: 'won' });
    expect(rules.reduce(won, { type: 'leave' }).screen).toBe('journey');
  });

  it('is lost as soon as the goal is out of reach, with £0 too', () => {
    const outcome = play(...toFirstMission, { type: 'leave', to: 'work-no' });
    expect(outcome).toMatchObject({ screen: 'scene', sceneId: 'work-no' });
    expect(rules.reduce(outcome, { type: 'leave', to: 'sing' }).sceneId).toBe('lost');
  });

  it('cuts the journey back when the player goes back to choose again', () => {
    const again = play(
      ...toFirstMission,
      { type: 'leave', to: 'work-yes' },
      { type: 'leave', to: 'sing' },
      { type: 'openMission' },
      { type: 'leave', to: 'sing-no' },
      { type: 'leave', to: 'sing' },
      { type: 'openMission' },
    );
    expect(again).toMatchObject({ screen: 'scene', sceneId: 'sing' });
    expect(again.visited).toEqual(['hello', 'work', 'work-yes', 'sing']);
    expect(rules.balanceOf(again)).toBe(60);
  });

  it('starts a new game with nothing left of the one before', () => {
    const old = play(...toFirstMission, { type: 'leave', to: 'work-yes' });
    const fresh = rules.reduce(old, { type: 'start' });
    expect(fresh).toEqual({ screen: 'scene', sceneId: 'hello', visited: ['hello'] });
    expect(rules.balanceOf(fresh)).toBe(0);
  });

  it('ignores actions that make no sense where the player is', () => {
    const scene = play(...toFirstMission);
    expect(rules.reduce(scene, { type: 'leave', to: 'won' })).toBe(scene);
    expect(rules.reduce(scene, { type: 'leave' })).toBe(scene);
    expect(rules.reduce(scene, { type: 'openMission' })).toBe(scene);
    expect(rules.reduce(rules.newGame, { type: 'leave', to: 'work' })).toBe(rules.newGame);
  });

  it('resumes a saved game and quits to a new one', () => {
    const saved = play(...toFirstMission);
    expect(rules.reduce(rules.newGame, { type: 'resume', game: saved })).toEqual(saved);
    expect(rules.reduce(saved, { type: 'quit' })).toEqual(rules.newGame);
  });

  it('goes back one step at a time, all the way to the title screen', () => {
    const steps = [
      { type: 'start' },
      { type: 'leave', to: 'work' },
      { type: 'openMission' },
      { type: 'leave', to: 'work-yes' },
      { type: 'leave', to: 'sing' },
      { type: 'openMission' },
      { type: 'leave', to: 'sing-yes' },
      { type: 'leave' },
      { type: 'leave' },
    ] as const satisfies GameAction<Id>[];
    expect(play(...steps).screen).toBe('journey');

    for (let count = steps.length; count > 0; count -= 1) {
      const before = play(...steps.slice(0, count - 1));
      expect(rules.reduce(play(...steps.slice(0, count)), { type: 'back' })).toEqual(before);
    }
    expect(rules.reduce(rules.newGame, { type: 'back' })).toBe(rules.newGame);
  });

  it('takes the money back when a choice is undone', () => {
    const paid = play(...toFirstMission, { type: 'leave', to: 'work-yes' });
    const undone = rules.reduce(paid, { type: 'back' });
    expect(undone.sceneId).toBe('work');
    expect(rules.balanceOf(undone)).toBe(0);
  });

  it('goes back to the last choice, and leaves things alone if there was none', () => {
    const lost = play(
      ...toFirstMission,
      { type: 'leave', to: 'work-no' },
      { type: 'leave', to: 'sing' },
    );
    expect(lost.sceneId).toBe('lost');
    expect(rules.reduce(lost, { type: 'rechoose' })).toEqual(play(...toFirstMission));
    const opening = play({ type: 'start' });
    expect(rules.reduce(opening, { type: 'rechoose' })).toBe(opening);
  });

  it('starts again at the first mission if the story has a way past its introduction', () => {
    expect(play({ type: 'replay' })).toEqual(play({ type: 'start' }));

    const { scenes } = story;
    const hello = { next: 'sing', skip: { text: 'Skip', to: 'work' } } as const;
    const withSkip = createRules({ ...story, scenes: { ...scenes, hello } });
    expect(withSkip.reduce(withSkip.newGame, { type: 'replay' })).toEqual({
      screen: 'map',
      sceneId: 'work',
      visited: ['hello'],
    });
  });

  it('knows how much can still be earned', () => {
    expect(rules.bestEarningsFrom('hello')).toBe(100);
    expect(rules.bestEarningsFrom('sing')).toBe(40);
  });

  it('knows which scenes may come next', () => {
    expect(rules.upcomingFrom(rules.newGame)).toEqual(['hello']);
    expect(rules.upcomingFrom(play(...toFirstMission))).toEqual(['work-yes', 'work-no']);
    expect(rules.upcomingFrom(play(...toFirstMission, { type: 'leave', to: 'work-no' }))).toEqual([
      'lost',
    ]);
  });
});
