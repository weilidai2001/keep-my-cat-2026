import type { Game } from '../game';
import { story } from '../story';
import type { MapMission } from '../story/types';
import activeDot from '../ui/art/mission-active.webp';
import completedDot from '../ui/art/mission-completed.webp';
import lockedDot from '../ui/art/mission-locked.webp';
import mysteryMark from '../ui/art/mystery.webp';
import pathDot from '../ui/art/path.webp';
import title from '../ui/art/title.webp';
import { money } from '../ui/money';
import styles from './MapScreen.module.css';
import { Watch } from './Watch';
import { nextMission } from './words';

const missions: Readonly<Record<string, MapMission>> = story.map.missions;
const columns = Math.max(...story.map.rows.map((row) => row.length));

function Tile({ symbol, game }: { readonly symbol: string; readonly game: Game }) {
  if (symbol === ' ') return <span />;
  if (symbol === '.') return <img className={styles.path} src={pathDot} alt="" />;
  if (symbol === '?') return <img src={mysteryMark} alt="" />;

  const mission = missions[symbol];
  if (!mission) throw new Error(`The map has a "${symbol}" on it, but no such mission.`);

  if (mission.scene === game.state.sceneId)
    return (
      <button
        type="button"
        className={styles.active}
        aria-label={`Start mission: ${mission.title}`}
        onClick={game.openMission}
      >
        <img src={activeDot} alt="" />
      </button>
    );

  return (game.state.visited as readonly string[]).includes(mission.scene) ? (
    <img src={completedDot} alt={`Completed: ${mission.title}`} />
  ) : (
    <img src={lockedDot} alt={`Not reached: ${mission.title}`} />
  );
}

export function MapScreen({ game }: { readonly game: Game }) {
  const progress = Math.min(1, game.balance / story.goal);

  return (
    <div className={styles.layout}>
      <img className={styles.title} src={title} alt="Keep my cat!" />
      <div className={styles.goal}>
        <p>{`You have ${money(game.balance)} of ${money(story.goal)}`}</p>
        <div className={styles.progress} style={{ '--progress': progress }} />
        <p className={styles.next}>{`Next: ${nextMission(game)?.title}. Tap the pink dot.`}</p>
      </div>
      <div className={styles.map} style={{ '--columns': columns }}>
        {story.map.rows.map((row, y) =>
          [...row].map((symbol, x) => (
            // The map never changes, so a tile's place on it is its identity.
            // oxlint-disable-next-line react/no-array-index-key
            <Tile key={`${x},${y}`} symbol={symbol} game={game} />
          )),
        )}
      </div>
      <Watch balance={game.balance} previousBalance={game.previousBalance} />
    </div>
  );
}
