import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

async function pressAll(...names: (string | RegExp)[]) {
  for (const name of names) await press(name);
}

const NEXT_MISSION = /^Start mission/;

beforeEach(() => {
  // There is no server to load pictures from here, and no test needs to see one.
  vi.stubGlobal('fetch', () => Promise.reject(new Error('No network in tests')));
});

describe('playing the game', () => {
  it('can be won, and then shows what was learned on the way', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?');
    expect(screen.getByText('+£3,500')).toBeInTheDocument();

    await press('Continue');
    expect(screen.getByRole('button', { name: 'Balance: £3,500' })).toBeInTheDocument();
    expect(screen.getByAltText('Completed: Drone engineer')).toBeInTheDocument();

    await pressAll(NEXT_MISSION, 'Sounds fun!', 'Continue');
    expect(screen.getByText('You win!')).toBeInTheDocument();

    await press('Continue');
    const discovered = screen.getAllByRole('button', { name: /drone|beach/ });
    expect(discovered).toHaveLength(2);
    expect(screen.getAllByRole('button', { name: 'Not discovered yet' })[0]).toBeDisabled();

    await press(/beach/);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/^Digital nomads/)).toBeInTheDocument();
  });

  it('can be lost, and played again from the start', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Continue');
    await pressAll(NEXT_MISSION, 'I’m not leaving home.', 'Continue');
    await pressAll(NEXT_MISSION, 'I’d rather be alone!', 'Continue');
    expect(screen.getByText('You lose!')).toBeInTheDocument();

    await pressAll('Continue', 'Play again');
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });

  it('goes through the intro one picture at a time', async () => {
    render(<App />);
    await pressAll('Start', ...Array.from({ length: 7 }, () => 'Continue'));
    expect(screen.queryByRole('button', { name: 'Skip intro' })).not.toBeInTheDocument();

    await press('Start game');
    expect(screen.getByRole('button', { name: NEXT_MISSION })).toBeInTheDocument();
  });

  it('continues a game that was left behind', async () => {
    const { unmount } = render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'No, it takes too long.');
    unmount();

    render(<App />);
    await press('Continue');
    expect(screen.getByText(/^No worries/)).toBeInTheDocument();
  });

  it('pays a reward once, however often the page is reopened', async () => {
    const { unmount } = render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?');
    unmount();
    const second = render(<App />);
    await pressAll('Continue', 'Continue');
    second.unmount();

    render(<App />);
    await press('Continue');
    expect(screen.getByRole('button', { name: 'Balance: £3,500' })).toBeInTheDocument();
  });

  it('shows a picture that moves, or the still one to a player who asked for less movement', async () => {
    const { unmount } = render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?');
    expect(await screen.findByAltText(/^A giant cat flies a drone/)).toHaveAttribute(
      'src',
      expect.stringMatching(/drone-retrain\.svg/),
    );
    unmount();

    const asked = window.matchMedia('(prefers-reduced-motion: reduce)');
    vi.spyOn(asked, 'matches', 'get').mockReturnValue(true);
    vi.stubGlobal('matchMedia', () => asked);
    render(<App />);
    await press('Continue');
    expect(await screen.findByAltText(/^A giant cat flies a drone/)).toHaveAttribute(
      'src',
      expect.stringMatching(/drone-retrain\.webp/),
    );
  });

  it('can start afresh instead', async () => {
    const { unmount } = render(<App />);
    await pressAll('Start', 'Skip intro');
    unmount();

    render(<App />);
    await press('New game');
    expect(screen.getByRole('button', { name: 'Skip intro' })).toBeInTheDocument();
  });
});
