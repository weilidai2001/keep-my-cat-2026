import { MotionConfig } from 'motion/react';
import { useEffect, useRef, type ComponentType } from 'react';
import { useGame, type Game } from './game';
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

export function App() {
  const game = useGame();
  const { state, isAbout } = game;
  const Screen = isAbout ? AboutScreen : screens[state.screen];
  const hasToolbar = isAbout || state.screen !== 'title';

  const words = wordsOn(game);
  const reader = useReadAloud(`${words.text} ${words.options}`.trim());

  const still = useStill();
  useEffect(() => {
    document.documentElement.toggleAttribute('data-still', still);
  }, [still]);

  useEffect(() => preloadUpcoming(state), [state]);

  // The button that was pressed is gone when another screen takes over, and the focus with it.
  // Without this, a keyboard or screen reader would start from the top of the page again.
  const main = useRef<HTMLElement>(null);
  const shown = useRef(Screen);
  useEffect(() => {
    if (shown.current === Screen) return;
    shown.current = Screen;
    if (document.activeElement === document.body) main.current?.focus({ preventScroll: true });
  }, [Screen]);

  return (
    <MotionConfig reducedMotion={still ? 'always' : 'user'}>
      <Device bar={hasToolbar && <Toolbar game={game} reader={reader} />}>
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
