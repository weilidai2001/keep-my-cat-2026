import type { ReactNode } from 'react';
import type { Game } from '../game';
import { setSubtitles, useSubtitles } from '../ui/subtitles';
import styles from './Toolbar.module.css';

const icons = {
  back: 'M14.6 4.8 7.2 12l7.6 7.3',
  words:
    'M3.9 5.7 20.2 5.4 20.1 18.5 4 18.7 3.9 5.7ZM7.4 14.9l5.6-.1M16 14.8h.9M7.3 11.4h1.6M12 11.3l4.8-.1',
  noWords: 'M3.9 5.7 20.2 5.4 20.1 18.5 4 18.7 3.9 5.7ZM9.4 9.6l5.2 5M14.7 9.5l-5.3 5.2',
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

/** The ways out, and the subtitles, which a player may want at any moment. */
export function Toolbar({ game }: { readonly game: Game }) {
  const hasSubtitles = useSubtitles();
  const isInside = game.page !== null || game.state.screen !== 'title';

  return (
    <nav className={`${styles.bar} ${isInside ? '' : styles.outside}`} aria-label="Game">
      {isInside && (
        <Tool icon="back" onClick={game.back}>
          Back
        </Tool>
      )}
      <Tool icon={hasSubtitles ? 'noWords' : 'words'} onClick={() => setSubtitles(!hasSubtitles)}>
        {hasSubtitles ? 'Hide subtitles' : 'Show subtitles'}
      </Tool>
      {isInside && (
        <Tool icon="home" onClick={game.goHome}>
          Home
        </Tool>
      )}
    </nav>
  );
}
