import { MotionConfig } from 'motion/react';
import { useEffect, useRef, type ComponentType } from 'react';
import { useGame, type Game, type Page } from './game';
import type { State } from './game/rules';
import { preloadUpcoming } from './preload';
import { AboutScreen } from './screens/AboutScreen';
import { JourneyScreen } from './screens/JourneyScreen';
import { MapScreen } from './screens/MapScreen';
import { SceneScreen } from './screens/SceneScreen';
import { TitleScreen } from './screens/TitleScreen';
import { Toolbar } from './screens/Toolbar';
import { wordsOn } from './screens/words';
import { Device } from './ui/Device';
import { useReadAloud } from './ui/read-aloud';
import { useStill } from './ui/stillness';

const screens: Record<State['screen'], ComponentType<{ readonly game: Game }>> = {
  title: TitleScreen,
  map: MapScreen,
  scene: SceneScreen,
  journey: JourneyScreen,
};

const pages: Record<Page, ComponentType<{ readonly game: Game }>> = {
  about: AboutScreen,
  found: JourneyScreen,
};

export function App() {
  const game = useGame();
  const { state, page } = game;
  const Screen = page ? pages[page] : screens[state.screen];

  const words = wordsOn(game);
  useReadAloud(`${words.text} ${words.options}`.trim());

  const still = useStill();
  useEffect(() => {
    document.documentElement.toggleAttribute('data-still', still);
  }, [still]);

  useEffect(() => preloadUpcoming(state), [state]);

  // The button that was pressed may be gone from the next screen or scene, and the focus with it.
  // Without this, a keyboard or screen reader would start from the top of the page again.
  const main = useRef<HTMLElement>(null);
  const place = `${page} ${state.screen} ${state.sceneId}`;
  const shown = useRef(place);
  useEffect(() => {
    if (shown.current === place) return;
    shown.current = place;
    if (document.activeElement === document.body) main.current?.focus({ preventScroll: true });
  }, [place]);

  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <Device bar={<Toolbar game={game} />}>
        <main ref={main} tabIndex={-1} style={{ blockSize: '100%', outline: 'none' }}>
          <h1 className="visually-hidden">Keep My Cat</h1>
          <Screen game={game} />
        </main>
        {/* Always on the page, because a screen reader only announces changes to what it knows. */}
        <p className="visually-hidden" aria-live="polite">
          {`${words.picture} ${words.text}`.trim()}
        </p>
      </Device>
    </MotionConfig>
  );
}
