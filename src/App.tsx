import { MotionConfig } from 'motion/react';
import { useEffect, type ComponentType } from 'react';
import { useGame, type Game } from './game';
import type { State } from './game/rules';
import { preloadUpcoming } from './preload';
import { JourneyScreen } from './screens/JourneyScreen';
import { MapScreen } from './screens/MapScreen';
import { SceneScreen } from './screens/SceneScreen';
import { TitleScreen } from './screens/TitleScreen';
import { Device } from './ui/Device';

const screens: Record<State['screen'], ComponentType<{ readonly game: Game }>> = {
  title: TitleScreen,
  map: MapScreen,
  scene: SceneScreen,
  journey: JourneyScreen,
};

export function App() {
  const game = useGame();
  const Screen = screens[game.state.screen];

  useEffect(() => preloadUpcoming(game.state), [game.state]);

  return (
    <MotionConfig reducedMotion="user">
      <Device>
        <main style={{ blockSize: '100%' }}>
          <h1 className="visually-hidden">Keep My Cat</h1>
          <Screen game={game} />
        </main>
      </Device>
    </MotionConfig>
  );
}
