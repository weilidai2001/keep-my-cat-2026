import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

// A second goes by before every press, because a press that comes too soon counts as a double tap.
let now = 0;

async function press(name: string | RegExp) {
  now += 1000;
  await userEvent.click(screen.getByRole('button', { name }));
}

async function pressAll(...names: (string | RegExp)[]) {
  for (const name of names) await press(name);
}

const NEXT_MISSION = /^Next: /;

const GREETING = 'Officer: “Good morning, sir. I am here to take away your cat.”';
const goToOfficer = () => pressAll('Start', 'Continue', 'Continue', 'Continue');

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
  vi.spyOn(Date, 'now').mockImplementation(() => now);
  window.history.replaceState(null, '', '/');
  // There is no server to load pictures from here, and no test needs to see one.
  vi.stubGlobal('fetch', () => Promise.reject(new Error('No network in tests')));
});

describe('playing the game', () => {
  it('can be won, and then shows what was learned on the way', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?');
    expect(screen.getByText('You earn £3,500')).toBeInTheDocument();

    await press('Continue');
    expect(screen.getByAltText('Balance: £3,500')).toBeInTheDocument();
    expect(screen.getByAltText('Completed: Drone engineer')).toBeInTheDocument();

    await pressAll(NEXT_MISSION, 'Sounds fun!', 'Continue');
    expect(screen.getByText('You win!')).toBeInTheDocument();

    await press('See what you found');
    expect(screen.getByRole('button', { name: /^A giant cat/ })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Not found yet/ })).toHaveLength(18);

    await press(/beach/);
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/^Digital nomads/)).toBeInTheDocument();
  });

  it('can be lost, and played again without the introduction', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Continue');
    await pressAll(NEXT_MISSION, 'I’m not leaving home.', 'Continue');
    await pressAll(NEXT_MISSION, 'I’d rather be alone!', 'Continue');
    expect(screen.getByText('You lose!')).toBeInTheDocument();

    await pressAll('See what you found', 'Play again');
    expect(screen.getByText('You have £0 of the £5,000 cat tax')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next: Drone engineer' })).toBeInTheDocument();
  });

  it('can still be won after losing, by changing the last choice', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Continue');
    await pressAll(NEXT_MISSION, 'I’m not leaving home.', 'Continue');
    await pressAll(NEXT_MISSION, 'I’d rather be alone!', 'Continue', 'Change my last choice');
    expect(screen.getByText('You have £3,500 of £5,000')).toBeInTheDocument();

    await pressAll('Host a workshop for them', 'Continue');
    expect(screen.getByRole('heading', { name: 'You win!' })).toBeInTheDocument();
  });

  it('takes a double tap for one tap', async () => {
    render(<App />);
    await pressAll('Start', 'Continue');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByAltText(/playing video games/)).toBeInTheDocument();

    await press('Continue');
    expect(await screen.findByAltText(/while a robot hoovers/)).toBeInTheDocument();
  });

  it('takes the first press, however soon after the page opens', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('button', { name: 'Skip intro' })).toBeInTheDocument();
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
    expect(screen.getByText('You have £0 of the £5,000 cat tax')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next: Drone engineer' })).toBeInTheDocument();

    await pressAll(NEXT_MISSION, 'Yes, why not?', 'Continue');
    expect(screen.getByText('You have £3,500 of the £5,000 cat tax')).toBeInTheDocument();
  });

  it('shows the money while choosing, and on the first page for a game to continue', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Continue', NEXT_MISSION);
    expect(screen.getByText('You have £3,500 of £5,000')).toBeInTheDocument();

    await press('Home');
    expect(screen.getByText('You have £3,500 of £5,000')).toBeInTheDocument();
  });

  it('undoes a choice, so it can be made differently', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'No, it takes too long.', 'Back');
    await pressAll('Yes, why not?', 'Continue');
    expect(screen.getByText('You have £3,500 of the £5,000 cat tax')).toBeInTheDocument();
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
    expect(await screen.findByAltText(/playing video games/)).toBeInTheDocument();
    await pressBrowserBack();
    expect(screen.getByText('Welcome to London in the year 2037.')).toBeInTheDocument();
    await pressBrowserBack();
    expect(screen.getByRole('button', { name: 'New game' })).toBeInTheDocument();
  });

  it('keeps the game when going home', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Home', 'Continue');
    expect(screen.getByText('You earn £3,500')).toBeInTheDocument();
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

describe('the words drawn in a picture', () => {
  it('are not repeated, until the player asks for subtitles, which is remembered', async () => {
    const { unmount } = render(<App />);
    await goToOfficer();
    expect(screen.queryByText(GREETING)).not.toBeInTheDocument();
    await press('Show subtitles');
    expect(screen.getByText(GREETING)).toBeInTheDocument();
    unmount();

    render(<App />);
    await press('Continue');
    expect(screen.getByText(GREETING)).toBeInTheDocument();
    await press('Hide subtitles');
    expect(screen.queryByText(GREETING)).not.toBeInTheDocument();
  });

  it('always reach a screen reader', async () => {
    const { container } = render(<App />);
    await goToOfficer();
    expect(container.querySelector('[aria-live]')).toHaveTextContent(GREETING);
  });

  it('are typed out if the picture does not load, and only then', async () => {
    render(<App />);
    await goToOfficer();
    fireEvent.error(await screen.findByAltText(/^An officer in uniform/));
    expect(screen.getByText(GREETING)).toBeInTheDocument();
    await press('Continue');
    expect(screen.queryByText(/^You: “Wait a sec/)).not.toBeInTheDocument();
  });

  it('are typed out as soon as the browser translates the page, if nothing was chosen', async () => {
    render(<App />);
    await goToOfficer();
    document.documentElement.lang = 'fr';
    expect(await screen.findByText(GREETING)).toBeInTheDocument();

    document.documentElement.lang = 'en';
    expect(await screen.findByRole('button', { name: 'Show subtitles' })).toBeInTheDocument();
    expect(screen.queryByText(GREETING)).not.toBeInTheDocument();
  });

  it('are typed out where the picture is small, unless the player chose otherwise', async () => {
    const { matchMedia } = window;
    vi.stubGlobal('matchMedia', (query: string) =>
      matchMedia(query.includes('20rem') ? '(min-width: 1px)' : query),
    );
    const { unmount } = render(<App />);
    await goToOfficer();
    expect(screen.getByText(GREETING)).toBeInTheDocument();
    await press('Hide subtitles');
    expect(screen.queryByText(GREETING)).not.toBeInTheDocument();
    unmount();

    render(<App />);
    await press('Continue');
    expect(screen.queryByText(GREETING)).not.toBeInTheDocument();
    await press('Show subtitles');
    expect(screen.getByText(GREETING)).toBeInTheDocument();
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
    expect(screen.getByRole('button', { name: 'Change my last choice' })).toBeInTheDocument();
  });

  it('remembers what was found in earlier games', async () => {
    render(<App />);
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Continue');
    await pressAll(NEXT_MISSION, 'Sounds fun!', 'Continue', 'See what you found');
    expect(screen.getByRole('heading', { name: 'You have found 2 of 20 outcomes' })).toBeVisible();

    await pressAll('Play again', NEXT_MISSION, 'Yes, why not?', 'Continue');
    await pressAll(NEXT_MISSION, 'I’m not leaving home.', 'Continue');
    await pressAll(NEXT_MISSION, 'Host a workshop for them', 'Continue', 'See what you found');
    expect(screen.getByRole('heading', { name: 'You have found 4 of 20 outcomes' })).toBeVisible();
  });

  it('shows what was found from the first page too, without touching the game', async () => {
    render(<App />);
    expect(screen.queryByRole('button', { name: 'What you found' })).not.toBeInTheDocument();
    await pressAll('Start', 'Skip intro', NEXT_MISSION, 'Yes, why not?', 'Home', 'What you found');
    expect(window.location.hash).toBe('#found');
    expect(screen.getByRole('heading', { name: 'You have found 1 of 20 outcomes' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Play again' })).not.toBeInTheDocument();

    await press('Back to the start');
    await screen.findByRole('button', { name: 'What you found' });
    await press('Continue');
    expect(screen.getByText('You earn £3,500')).toBeInTheDocument();
  });

  it('says where to look for an outcome that is missing, but not what it is', async () => {
    window.history.replaceState(null, '', '/#found');
    render(<App />);
    await press('Not found yet: A boy called Billy');
    const dialog = screen.getByRole('dialog', { name: 'Not found yet' });
    expect(dialog).toHaveTextContent(
      'To get there, choose “No, it takes too long.” and then “Sounds fun!”.',
    );
    expect(dialog).toHaveTextContent('you will win before you arrive');
    expect(dialog).not.toHaveTextContent('Billy is British');
  });

  it('says what a picture shows if it does not load', async () => {
    render(<App />);
    await press('Start');
    expect(screen.getByText('Loading the picture…')).toBeInTheDocument();
    fireEvent.error(screen.getByAltText(/^A street full of robots/));
    expect(screen.getByText('The picture did not load')).toBeInTheDocument();
    await press('Continue');
    expect(await screen.findByAltText(/playing video games/)).toBeInTheDocument();
  });

  it('tells a screen reader about every new scene, and never loses its place', async () => {
    const { container } = render(<App />);
    const announced = () => container.querySelector('[aria-live]')?.textContent;
    await press('Start');
    expect(announced()).toMatch(/^A street full of robots.* Welcome to London/);
    expect(document.activeElement).not.toBe(document.body);

    await press('Skip intro');
    expect(announced()).toBe('You have £0 of £5,000.');
    expect(screen.getByRole('main')).toHaveFocus();
    expect(document.activeElement).not.toBe(document.body);

    await pressAll(NEXT_MISSION, 'Yes, why not?');
    // The second answer, because its button is gone from the next scene.
    await pressAll('Back', 'No, it takes too long.');
    expect(document.activeElement).not.toBe(document.body);
    await pressAll('Back', 'Yes, why not?');
    expect(announced()).toMatch(/You earn £3,500\. You have £3,500 of £5,000\. In 2037: Science/);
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
    render(<App />);
    expect(speak).not.toHaveBeenCalled();
    const spoken = () => speak.mock.lastCall?.[0].text;

    // From the first page on, for those who cannot read what the Start button says.
    await press('Read aloud');
    expect(spoken()).toMatch(/An illustrated story from 2017.*Press Start to begin/);

    await pressAll('Start', 'Skip intro', NEXT_MISSION);
    expect(spoken()).toMatch(/drone engineer again\?.*You can choose: Yes/);
    await press('Yes, why not?');
    expect(spoken()).toMatch(/You earn £3,500/);

    // A picture that is opened on the last page is read as well.
    await pressAll('Continue', NEXT_MISSION, 'Sounds fun!', 'Continue', 'See what you found');
    expect(spoken()).toMatch(/^You have found 2 of 20 outcomes/);
    await press(/beach/);
    expect(spoken()).toMatch(/^In 2037: Digital nomads/);

    await pressAll('Close', 'Stop reading');
    vi.unstubAllGlobals();
  });
});
