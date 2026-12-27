import { describe, expect, it } from 'vitest';
import { journeyThrough } from './journey';

const foundIds = (stops: ReturnType<typeof journeyThrough>) =>
  stops.filter((stop) => stop.found).map((stop) => stop.id);

const hintFor = (id: string) => journeyThrough([]).find((stop) => stop.id === id)?.hint;

describe('the journey', () => {
  it('shows every outcome, whether or not it was reached', () => {
    expect(journeyThrough([])).toHaveLength(20);
    expect(foundIds(journeyThrough([]))).toEqual([]);
  });

  it('marks the outcomes that were reached, and only those', () => {
    const stops = journeyThrough(['intro-1', 'drone', 'drone-decline', 'traveller']);
    expect(foundIds(stops)).toEqual(['drone-decline']);
  });

  it('says which mission a missing outcome belongs to, and how to get there', () => {
    expect(hintFor('drone-retrain')).toEqual({
      mission: 'Drone engineer',
      choices: [],
      canWinFirst: false,
    });
    expect(hintFor('farmer-shear')).toEqual({
      mission: 'The sheep farmer',
      choices: ['No, it takes too long.', 'I’m not leaving my home.'],
      canWinFirst: false,
    });
    expect(hintFor('bike-ride-agree')).toMatchObject({
      mission: 'The bike ride',
      canWinFirst: true,
    });
  });

  it('shows an outcome that two branches share once, as the found one', () => {
    for (const id of ['abroad-go', 'engineer-abroad-go'] as const) {
      const stops = journeyThrough([id]);
      expect(stops).toHaveLength(20);
      expect(foundIds(stops)).toEqual([id]);
    }
  });
});
