import { describe, expect, it } from 'vitest';
import { checkStory, createRules, type GameState } from '../engine';
import { story, type SceneId } from './index';
import type { Scene } from './types';

const rules = createRules(story);
type State = GameState<SceneId>;

interface Settled {
  readonly outcome: SceneId;
  readonly balance: number;
  readonly result: 'won' | 'lost' | 'goes on';
}

/** A scene that only sends the player back to choose again. */
const sendsBack = (from: SceneId, to: SceneId) => story.scenes[to].next === from;

/** Plays every route through the story and reports what happened after each outcome. */
function playEveryRoute() {
  const settled: Settled[] = [];
  const endings: { ending: SceneId; balance: number; route: readonly SceneId[] }[] = [];

  const walk = (state: State): void => {
    if (state.screen === 'map') return walk(rules.reduce(state, { type: 'openMission' }));

    const { sceneId } = state;
    if (sceneId === story.won || sceneId === story.lost) {
      endings.push({ ending: sceneId, balance: rules.balanceOf(state), route: state.visited });
      return;
    }

    const scene = story.scenes[sceneId];
    const exits = scene.choices?.map((choice) => choice.to) ?? [scene.next];
    for (const to of exits) {
      if (to && sendsBack(sceneId, to)) continue;
      const after = rules.reduce(state, to ? { type: 'leave', to } : { type: 'leave' });
      if (scene.reward !== undefined) {
        const result =
          after.sceneId === 'won' || after.sceneId === 'lost' ? after.sceneId : 'goes on';
        settled.push({ outcome: sceneId, balance: rules.balanceOf(state), result });
      }
      walk(after);
    }
  };

  walk(rules.reduce(rules.newGame, { type: 'start' }));
  return { settled, endings };
}

/**
 * How the 2017 game decided, from thresholds kept by hand on three scenes and a flag on the last
 * ones. The engine works this out from the story instead, and has to agree everywhere.
 */
function originalResult(outcome: SceneId, balance: number): Settled['result'] {
  const finalMissions: SceneId[] = ['engineer-kids-alone', 'billy-help', 'bike-ride-agree'];
  const minimumBalance: Partial<Record<SceneId, number>> = {
    'nomad-kids-alone': 2999,
    'farmer-shear': 999,
    'robot-rob': 2999,
  };
  if (finalMissions.includes(outcome)) return balance >= 5000 ? 'won' : 'lost';
  if (balance <= (minimumBalance[outcome] ?? -1)) return 'lost';
  return balance >= 5000 ? 'won' : 'goes on';
}

describe('the story', () => {
  const { settled, endings } = playEveryRoute();

  it('has no mistakes', () => {
    expect(checkStory(story)).toEqual([]);
  });

  it('settles every outcome the way the original game did', () => {
    for (const { outcome, balance, result } of settled) {
      expect({ outcome, balance, result }).toEqual({
        outcome,
        balance,
        result: originalResult(outcome, balance),
      });
    }
  });

  it('can be won and lost, and is won with the goal met exactly when it should be', () => {
    expect(new Set(endings.map(({ ending }) => ending))).toEqual(new Set(['won', 'lost']));
    for (const { ending, balance } of endings) {
      expect(balance >= story.goal).toBe(ending === 'won');
    }
  });

  it('has 17 routes, of which 12 are won and 5 are lost', () => {
    const count = (id: SceneId) => endings.filter(({ ending }) => ending === id).length;
    expect({ won: count('won'), lost: count('lost') }).toEqual({ won: 12, lost: 5 });
    expect(new Set(endings.map(({ route }) => route.join())).size).toBe(17);
  });

  it('can always be won after losing, by changing the last choice', () => {
    const lost = endings.filter(({ ending }) => ending === 'lost');
    expect(lost).toHaveLength(5);
    for (const { route } of lost) {
      const state: State = { screen: 'scene', sceneId: 'lost', visited: route };
      const again = rules.reduce(state, { type: 'rechoose' });
      expect(story.scenes[again.sceneId].choices).toBeDefined();
      const best = rules.balanceOf(again) + rules.bestEarningsFrom(again.sceneId);
      expect(best).toBeGreaterThanOrEqual(story.goal);
    }
  });

  it.each([
    ['billy-grandma', 'billy-refuse'],
    ['bike-ride-plan', 'bike-ride-refuse'],
  ] as const)('keeps no trace of a refusal at %s', (question, refusal) => {
    const asked: State = { screen: 'scene', sceneId: question, visited: ['abroad-go', question] };
    const refused = rules.reduce(asked, { type: 'leave', to: refusal });
    expect(refused.sceneId).toBe(refusal);
    expect(rules.reduce(refused, { type: 'leave', to: question })).toEqual(asked);
  });

  it('describes every picture', () => {
    for (const { picture } of Object.values(story.scenes)) {
      expect(picture.src).toMatch(/\.webp/);
      expect(picture.alt).not.toBe('');
    }
  });

  it('says something in real text in every scene, not only in the drawing', () => {
    const silent = Object.entries<Scene>(story.scenes).filter(
      ([, scene]) => !scene.text && !scene.caption?.length,
    );
    expect(silent.map(([id]) => id)).toEqual([]);
  });

  it('has a lesson short enough to read after every choice', () => {
    for (const { reward, lesson = '' } of Object.values<Scene>(story.scenes)) {
      expect(lesson === '').toBe(reward === undefined);
      expect(lesson.length).toBeLessThanOrEqual(170);
    }
  });
});

describe('the moving pictures', () => {
  const files = import.meta.glob<string>('./art/*.svg', {
    eager: true,
    query: '?raw',
    import: 'default',
  });

  it('are each used by a scene', () => {
    const used = Object.values(story.scenes).flatMap(({ picture }) => picture.moving ?? []);
    const puppets = used.filter((file) => file.includes('.svg'));
    expect(new Set(puppets).size).toBe(Object.keys(files).length);
  });

  it('have a still picture to stand in for them', () => {
    for (const { picture } of Object.values(story.scenes)) {
      expect(picture.src).not.toMatch(/\.moving\./);
      expect(picture.moving).not.toBe(picture.src);
    }
  });

  it.each(Object.entries(files))('%s holds everything it needs', (_name, svg) => {
    expect(svg.match(/href="(?!data:image\/webp;base64,)[^"]*"/g)).toBeNull();
  });
});

describe('the map', () => {
  const symbols = story.map.rows.join('');

  it('is a full grid', () => {
    expect(new Set(story.map.rows.map((row) => row.length)).size).toBe(1);
  });

  it('places every mission once, and uses no unknown symbol', () => {
    const letters = [...symbols].filter((symbol) => !' .?'.includes(symbol));
    expect(letters.toSorted()).toEqual(Object.keys(story.map.missions).toSorted());
  });
});
