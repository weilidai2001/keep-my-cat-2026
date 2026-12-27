import type { ReactNode } from 'react';
import type { Game } from '../game';
import { canRead, setReading, useIsReading } from '../ui/read-aloud';
import { setStill, useStill } from '../ui/stillness';
import { setSubtitles, useSubtitles } from '../ui/subtitles';
import styles from './Toolbar.module.css';

const icons = {
  back: 'M14.6 4.8 7.2 12l7.6 7.3',
  read: 'M4 9.6v5l3.6.2 4.6 4V5.2L7.4 9.4 4 9.6ZM15.6 9c1.6 1.7 1.7 4.4.1 6.1M18.4 6.4c3 3 3.1 8.2.2 11.3',
  quiet: 'M4 9.6v5l3.6.2 4.6 4V5.2L7.4 9.4 4 9.6ZM15.8 9.6l4.8 5M20.7 9.5l-5 5.2',
  words:
    'M3.9 5.7 20.2 5.4 20.1 18.5 4 18.7 3.9 5.7ZM7.4 14.9l5.6-.1M16 14.8h.9M7.3 11.4h1.6M12 11.3l4.8-.1',
  noWords: 'M3.9 5.7 20.2 5.4 20.1 18.5 4 18.7 3.9 5.7ZM9.4 9.6l5.2 5M14.7 9.5l-5.3 5.2',
  stop: 'M8.8 5.4 8.9 18.7M15.2 5.3l.1 13.3',
  move: 'M7.6 4.9 18.8 12 7.7 19.2 7.6 4.9Z',
  home: 'M3.8 11.7 12 4.6l8.3 7M6.3 10.6l.1 8.9 11.3-.1-.1-9M10.3 19.2l.1-5.2 3.3.1v5',
};

interface ToolProps {
  readonly icon: keyof typeof icons;
  readonly onClick: () => void;
  readonly children: ReactNode;
}

function Tool({ icon, onClick, children }: ToolProps) {
  return (
    <button type="button" className={styles.tool} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={icons[icon]} />
      </svg>
      <span>{children}</span>
    </button>
  );
}

/** The ways out, and the settings a player may want at any moment. */
export function Toolbar({ game }: { readonly game: Game }) {
  const still = useStill();
  const isReading = useIsReading();
  const subtitles = useSubtitles();
  const isInside = game.page !== null || game.state.screen !== 'title';

  return (
    <nav className={`${styles.bar} ${isInside ? '' : styles.outside}`} aria-label="Game">
      {isInside && (
        <Tool icon="back" onClick={game.back}>
          Back
        </Tool>
      )}
      {canRead() && game.page !== 'about' && (
        <Tool icon={isReading ? 'quiet' : 'read'} onClick={() => setReading(!isReading)}>
          {isReading ? 'Stop reading' : 'Read aloud'}
        </Tool>
      )}
      {!subtitles.areNeeded && (
        <Tool
          icon={subtitles.areShown ? 'noWords' : 'words'}
          onClick={() => setSubtitles(!subtitles.areShown)}
        >
          {subtitles.areShown ? 'Hide subtitles' : 'Show subtitles'}
        </Tool>
      )}
      <Tool icon={still ? 'move' : 'stop'} onClick={() => setStill(!still)}>
        {still ? 'Start motion' : 'Stop motion'}
      </Tool>
      {isInside && (
        <Tool icon="home" onClick={game.goHome}>
          Home
        </Tool>
      )}
    </nav>
  );
}
