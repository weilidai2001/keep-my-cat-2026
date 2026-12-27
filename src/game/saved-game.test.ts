import { afterEach, describe, expect, it, vi } from 'vitest';
import type { State } from './rules';
import { clearGame, loadFound, loadGame, saveFound, saveGame } from './saved-game';

const state: State = { screen: 'map', sceneId: 'abroad', visited: ['drone', 'drone-decline'] };

const store = (value: unknown) => localStorage.setItem('keep-my-cat', JSON.stringify(value));

const blocked = () => {
  throw new DOMException('Blocked', 'SecurityError');
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the saved game', () => {
  it('comes back as it was saved, until it is cleared', () => {
    expect(loadGame()).toBeNull();
    saveGame(state);
    expect(loadGame()).toEqual(state);
    clearGame();
    expect(loadGame()).toBeNull();
  });

  it.each([
    ['another version', { version: 0, state }],
    ['a scene that no longer exists', { version: 1, state: { ...state, sceneId: 'gone' } }],
    ['a journey through such a scene', { version: 1, state: { ...state, visited: ['gone'] } }],
    ['the title screen', { version: 1, state: { ...state, screen: 'title' } }],
    ['an unknown screen', { version: 1, state: { ...state, screen: 'shop' } }],
    ['nothing at all', { version: 1 }],
    ['something else entirely', 42],
  ])('is ignored if it holds %s', (_what, value) => {
    store(value);
    expect(loadGame()).toBeNull();
  });

  it('is ignored if it cannot be read', () => {
    localStorage.setItem('keep-my-cat', '{oops');
    expect(loadGame()).toBeNull();
  });

  it('does not stop the game when storage is blocked', () => {
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked });
    expect(() => saveGame(state)).not.toThrow();
    expect(() => clearGame()).not.toThrow();
    expect(loadGame()).toBeNull();
    expect(() => saveFound(['drone-retrain'])).not.toThrow();
    expect(loadFound()).toEqual([]);
  });
});

describe('the outcomes found so far', () => {
  it('outlive the game they were found in', () => {
    expect(loadFound()).toEqual([]);
    saveFound(['drone-retrain', 'abroad-go']);
    clearGame();
    expect(loadFound()).toEqual(['drone-retrain', 'abroad-go']);
  });

  it('leave out scenes that no longer exist, and anything else that makes no sense', () => {
    localStorage.setItem('keep-my-cat-found', JSON.stringify(['gone', 'abroad-go', 42]));
    expect(loadFound()).toEqual(['abroad-go']);
    localStorage.setItem('keep-my-cat-found', '{oops');
    expect(loadFound()).toEqual([]);
  });
});
