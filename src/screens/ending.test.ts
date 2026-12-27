import { describe, expect, it } from 'vitest';
import type { State } from '../game/rules';
import { explainEnding } from './ending';

describe('the explanation of an ending', () => {
  it('is only there at the end', () => {
    const state: State = { screen: 'scene', sceneId: 'drone', visited: ['drone'] };
    expect(explainEnding(state)).toBeNull();
  });

  it('says how much was found when the game is won', () => {
    const visited = ['drone-retrain', 'engineer-abroad-go', 'won'] as const;
    expect(explainEnding({ screen: 'scene', sceneId: 'won', visited })).toBe(
      'You have £5,000. That is enough to pay the £5,000 tax and keep your cat.',
    );
  });

  it('says what was still possible when the game is lost before the last mission', () => {
    const visited = ['drone-decline', 'traveller-reject', 'farmer-shear', 'lost'] as const;
    expect(explainEnding({ screen: 'scene', sceneId: 'lost', visited })).toMatch(
      /^You have £0\. The missions that are left could pay £4,000 at most/,
    );
  });

  it('says so when there are no missions left', () => {
    const visited = ['drone-retrain', 'engineer-kids-alone', 'lost'] as const;
    expect(explainEnding({ screen: 'scene', sceneId: 'lost', visited })).toMatch(
      /^You have £3,500\. You needed £5,000, and there are no missions left\./,
    );
  });
});
