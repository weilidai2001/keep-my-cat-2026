import { useState } from 'react';
import { journeyThrough, type Game, type JourneyStop } from '../game';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { fileFor } from '../ui/picture-files';
import styles from './JourneyScreen.module.css';

export function JourneyScreen({ game }: { readonly game: Game }) {
  const [isOpen, setIsOpen] = useState(false);
  // Kept while the dialog is closing, so it does not go blank as it fades out.
  const [selected, setSelected] = useState<JourneyStop | null>(null);

  const review = (stop: JourneyStop) => {
    setSelected(stop);
    setIsOpen(true);
  };

  return (
    <div className={styles.layout}>
      <ul className={styles.stops}>
        {journeyThrough(game.state.visited).map((stop) => (
          <li key={stop.id}>
            <button
              type="button"
              className={styles.stop}
              disabled={!stop.visited}
              onClick={() => review(stop)}
            >
              <img
                src={stop.picture.thumbnail}
                alt={stop.visited ? stop.picture.alt : 'Not discovered yet'}
              />
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <p>(Tap on each thumbnail to review your journey)</p>
        <Button onClick={game.playAgain}>Play again</Button>
      </div>
      <Dialog open={isOpen} label="What this means in 2037" onClose={() => setIsOpen(false)}>
        {selected && (
          <>
            <img
              src={fileFor(selected.picture)}
              alt={selected.picture.alt}
              width={850}
              height={850}
            />
            <p>{selected.lesson}</p>
          </>
        )}
      </Dialog>
    </div>
  );
}
