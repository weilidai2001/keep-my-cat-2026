import { useState } from 'react';
import { journeyThrough, type Game, type Hint, type JourneyStop } from '../game';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { fileFor } from '../ui/picture-files';
import { useReadAloud } from '../ui/read-aloud';
import styles from './JourneyScreen.module.css';
import { outcomesFound } from './words';

/** Where to look for an outcome, without giving away what it is. */
function whereToLook({ mission, choices, canWinFirst }: Hint): readonly string[] {
  const answers = choices.map((choice) => `“${choice}”`).join(' and then ');
  return [
    `It belongs to the mission “${mission}”.`,
    ...(choices.length > 0 ? [`To get there, choose ${answers}.`] : []),
    ...(canWinFirst ? ['Do not earn too much on the way, or you will win before you arrive.'] : []),
  ];
}

/** Every outcome in the story: at the end of a game, or as a page of its own. */
export function JourneyScreen({ game }: { readonly game: Game }) {
  const [isOpen, setIsOpen] = useState(false);
  // Kept while the dialog is closing, so it does not go blank as it fades out.
  const [selected, setSelected] = useState<JourneyStop | null>(null);

  const review = (stop: JourneyStop) => {
    setSelected(stop);
    setIsOpen(true);
  };

  const title = selected?.found ? 'In 2037' : 'Not found yet';
  const lines = selected && (selected.found ? [selected.lesson] : whereToLook(selected.hint));
  useReadAloud(isOpen && lines ? `${title}: ${lines.join(' ')}` : '');

  const stops = journeyThrough(game.found);
  const hasMissing = stops.some((stop) => !stop.found);

  return (
    <div className={styles.layout}>
      <h2 className={styles.title}>{outcomesFound(game)}</h2>
      <ul className={styles.stops}>
        {stops.map((stop) => (
          <li key={stop.id}>
            <button type="button" className={styles.stop} onClick={() => review(stop)}>
              <img
                className={stop.found ? '' : styles.missing}
                src={stop.picture.thumbnail}
                alt={stop.found ? stop.picture.alt : `Not found yet: ${stop.hint.mission}`}
              />
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <p>
          Open a picture to see what it says about 2037.
          {hasMissing && ' The grey ones are still missing, and tell you where to look.'}
        </p>
        {game.page ? (
          <Button onClick={game.back}>Back to the start</Button>
        ) : (
          <>
            <Button onClick={game.playAgain}>Play again</Button>
            <Button onClick={() => game.open('about')} quiet>
              About this story
            </Button>
          </>
        )}
      </div>
      <Dialog open={isOpen} label={title} onClose={() => setIsOpen(false)}>
        {selected && (
          <div className={styles.review}>
            {selected.found && (
              <img
                src={fileFor(selected.picture)}
                alt={selected.picture.alt}
                width={850}
                height={850}
              />
            )}
            <div>
              <h2>{title}</h2>
              {lines?.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
