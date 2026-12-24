import { describe, expect, it } from 'vitest';
import { journeyThrough } from './journey';

const visitedIds = (stops: ReturnType<typeof journeyThrough>) =>
  stops.filter((stop) => stop.visited).map((stop) => stop.id);

describe('the journey', () => {
  it('shows every outcome, whether or not it was reached', () => {
    expect(journeyThrough([])).toHaveLength(20);
    expect(visitedIds(journeyThrough([]))).toEqual([]);
  });

  it('marks the outcomes that were reached, and only those', () => {
    const stops = journeyThrough(['intro-1', 'drone', 'drone-decline', 'traveller']);
    expect(visitedIds(stops)).toEqual(['drone-decline']);
  });

  it('shows an outcome that two branches share once, as the visited one', () => {
    for (const id of ['abroad-go', 'engineer-abroad-go'] as const) {
      const stops = journeyThrough([id]);
      expect(stops).toHaveLength(20);
      expect(visitedIds(stops)).toEqual([id]);
    }
  });
});
