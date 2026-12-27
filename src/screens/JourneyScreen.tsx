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

  const stops = journeyThrough(game.found);
  const count = stops.filter((stop) => stop.found).length;

  return (
    <div className={styles.layout}>
      <ul className={styles.stops}>
        {stops.map((stop) => (
          <li key={stop.id}>
            <button
              type="button"
              className={styles.stop}
              disabled={!stop.found}
              onClick={() => review(stop)}
            >
              <img
                src={stop.picture.thumbnail}
                alt={stop.found ? stop.picture.alt : 'Not discovered yet'}
              />
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <p>
          {`You have found ${count} of ${stops.length} outcomes. Tap a picture to see what it says about 2037.`}
        </p>
        {count < stops.length && <p>Play again and choose differently to find more.</p>}
        <Button onClick={game.playAgain}>Play again</Button>
        <Button onClick={game.openAbout} quiet>
          About this story
        </Button>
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
            <h2>In 2037</h2>
            <p>{selected.lesson}</p>
          </>
        )}
      </Dialog>
    </div>
  );
}
