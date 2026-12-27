import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

const press = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

async function pressAll(...names: (string | RegExp)[]) {
  for (const name of names) await press(name);
}

const NEXT_MISSION = /^Start mission/;

const giantCat = async () => (await screen.findByAltText(/^A giant cat/)).getAttribute('src');

/** The browser's own back button. */
async function pressBrowserBack() {
  const gone = new Promise((resolve) => {
    window.addEventListener('popstate', resolve, { once: true });
  });
  await act(async () => {
    window.history.back();
    await gone;
  });
}

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  // There is no server to load pictures from here, and no test needs to see one.
  vi.stubGlobal('fetch', () => Promise.reject(new Error('No network in tests')));
});

describe('playing the game', () => {
  it('can be won, and then shows what was learned on the way', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?');
    expect(screen.getByText('+£3,500')).toBeInTheDocument();

    await press('Continue');
    expect(screen.getByAltText('Balance: £3,500')).toBeInTheDocument();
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
    expect(screen.getByAltText('Balance: £3,500')).toBeInTheDocument();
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

describe('finding the way', () => {
  it('says on the map what the goal is and what to do next', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro');
    expect(screen.getByText('You have £0 of £5,000')).toBeInTheDocument();
    expect(screen.getByText('Next: Drone engineer. Tap the pink dot.')).toBeInTheDocument();

    await pressAll(NEXT_MISSION, 'Yes, why not?', 'Continue');
    expect(screen.getByText('You have £3,500 of £5,000')).toBeInTheDocument();
  });

  it('undoes a choice, so it can be made differently', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'No, it takes too long.', 'Back');
    await pressAll('Yes, why not?', 'Continue');
    expect(screen.getByText('You have £3,500 of £5,000')).toBeInTheDocument();
  });

  it('goes back past the point where a game was continued', async () => {
    const { unmount } = render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION);
    unmount();

    render(<App />);
    await pressAll('Continue', 'Back');
    expect(screen.getByRole('button', { name: NEXT_MISSION })).toBeInTheDocument();
  });

  it('follows the back button of the browser', async () => {
    render(<App />);
    await pressAll('Start', 'Continue');
    expect(screen.getByText(/^In 2037, work is no longer necessary/)).toBeInTheDocument();
    await pressBrowserBack();
    expect(screen.getByText('Welcome to London in the year 2037.')).toBeInTheDocument();
    await pressBrowserBack();
    expect(screen.getByRole('button', { name: 'New game' })).toBeInTheDocument();
  });

  it('keeps the game when going home', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Home', 'Continue');
    expect(screen.getByText('+£3,500')).toBeInTheDocument();
  });

  it('asks before a new game replaces one that is under way', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Home', 'New game');
    expect(screen.getByRole('dialog', { name: 'Start a new game?' })).toBeInTheDocument();
    await pressAll('Keep my game', 'Continue', 'Home', 'New game', 'Start again');
    expect(screen.getByRole('button', { name: 'Skip intro' })).toBeInTheDocument();
  });

  it('opens the About page over the game, and closes it again', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', 'Home', 'About this story');
    expect(window.location.hash).toBe('#about');
    expect(screen.getByRole('heading', { name: 'About Keep My Cat' })).toBeInTheDocument();
    expect(screen.getByText('Master of Arts in Illustration')).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent(/made in 2017 as the graduation project/);

    await press('Back to the start');
    await screen.findByRole('button', { name: 'About this story' });
    expect(window.location.hash).toBe('');
  });

  it('opens the About page straight from a link to it', async () => {
    window.history.replaceState(null, '', '/#about');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'About Keep My Cat' })).toBeInTheDocument();
    await press('Back');
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
  });
});

describe('what the game says', () => {
  it('shows after each choice what it means in 2037', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?');
    expect(screen.getByText(/^Science, technology/)).toBeInTheDocument();
  });

  it('explains why a game is lost', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'No, it takes too long.', 'Continue');
    await pressAll(NEXT_MISSION, 'I’m not leaving my home.', 'Continue');
    await pressAll(NEXT_MISSION, 'Go away', 'Continue');
    await pressAll(NEXT_MISSION, 'Shear his sheep', 'Continue');
    expect(screen.getByText('You lose!')).toBeInTheDocument();
    expect(screen.getByText(/^You have £0\. The missions that are left/)).toBeInTheDocument();
  });

  it('remembers what was found in earlier games', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Continue');
    await pressAll(NEXT_MISSION, 'Sounds fun!', 'Continue', 'Continue');
    expect(screen.getByText(/^You have found 2 of 20 outcomes/)).toBeInTheDocument();

    await pressAll('Play again', 'Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Continue');
    await pressAll(NEXT_MISSION, 'I’m not leaving home.', 'Continue');
    await pressAll(NEXT_MISSION, 'Host a workshop for them', 'Continue', 'Continue');
    expect(screen.getByText(/^You have found 4 of 20 outcomes/)).toBeInTheDocument();
  });

  it('tells a screen reader about every new scene, and never loses its place', async () => {
    const { container } = render(<App />);
    const announced = () => container.querySelector('[aria-live]')?.textContent;
    await press('Start');
    expect(announced()).toMatch(/^A street full of robots.* Welcome to London/);
    expect(document.activeElement).not.toBe(document.body);

    await press('Skip intro');
    expect(announced()).toBe('You have £0 of £5,000.');
    expect(document.activeElement).not.toBe(document.body);

    await pressAll(NEXT_MISSION, 'Yes, why not?');
    expect(announced()).toMatch(/You earn £3,500\. In 2037: Science/);
  });

  it('stops the pictures from moving when asked, and remembers that', async () => {
    const { unmount } = render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Stop motion');
    await vi.waitFor(async () => expect(await giantCat()).toMatch(/drone-retrain\.webp/));
    unmount();

    render(<App />);
    await press('Continue');
    expect(await giantCat()).toMatch(/drone-retrain\.webp/);
    await press('Start motion');
    await vi.waitFor(async () => expect(await giantCat()).toMatch(/drone-retrain\.svg/));
  });

  it('reads the words and the choices aloud, once asked', async () => {
    const speak = vi.fn<(speech: { text: string }) => void>();
    vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn<() => void>() });
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        readonly text: string;
        constructor(text: string) {
          this.text = text;
        }
      },
    );
    const { unmount } = render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION);
    expect(speak).not.toHaveBeenCalled();

    await press('Read aloud');
    expect(speak.mock.lastCall?.[0].text).toMatch(/drone engineer again\?.*You can choose: Yes/);
    await press('Yes, why not?');
    expect(speak.mock.lastCall?.[0].text).toMatch(/You earn £3,500/);
    unmount();
    vi.unstubAllGlobals();
  });
});
