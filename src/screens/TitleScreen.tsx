import { useState } from 'react';
import type { Game } from '../game';
import { story } from '../story';
import { picture } from '../story/picture';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { fileFor } from '../ui/picture-files';
import { Screen } from './Screen';
import styles from './TitleScreen.module.css';

const poster = picture(
  'title',
  'I will do anything to keep my cat! An angry man flies like a superhero, with his cat beside him.',
);

export function TitleScreen({ game }: { readonly game: Game }) {
  const { saved } = game;
  const [isAsking, setIsAsking] = useState(false);
  // Before the first outcome, and after the end, there is nothing to lose.
  const isUnderWay =
    saved?.screen !== 'journey' &&
    saved?.visited.some((id) => story.scenes[id].reward !== undefined);

  return (
    <>
      <Screen
        isWordy
        top={
          <>
            <p>An illustrated story from 2017 about life in 2037</p>
            <p className={styles.note}>Contains some adult humour</p>
          </>
        }
        picture={<img src={fileFor(poster)} alt={poster.alt} width={900} height={938} />}
        controls={
          <>
            {saved ? (
              <>
                <Button onClick={game.resume}>Continue</Button>
                <Button onClick={() => (isUnderWay ? setIsAsking(true) : game.start())}>
                  New game
                </Button>
              </>
            ) : (
              <Button onClick={game.start}>Start</Button>
            )}
            <Button onClick={game.openAbout} quiet>
              About this story
            </Button>
          </>
        }
      />
      <Dialog open={isAsking} label="Start a new game?" onClose={() => setIsAsking(false)}>
        <div className={styles.question}>
          <h2>Start a new game?</h2>
          <p>You will lose the game you have now. The outcomes you have found are kept.</p>
          <Button onClick={() => setIsAsking(false)}>Keep my game</Button>
          <Button onClick={game.start} quiet>
            Start again
          </Button>
        </div>
      </Dialog>
    </>
  );
}
