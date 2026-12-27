import { useState } from 'react';
import { rules, type Game } from '../game';
import { story } from '../story';
import { picture } from '../story/picture';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { fileFor } from '../ui/picture-files';
import { Screen } from './Screen';
import styles from './TitleScreen.module.css';
import { moneySoFar, TAGLINE, WARNING } from './words';

const poster = picture(
  'title',
  'I will do anything to keep my cat! An angry man flies like a superhero, with his cat beside him.',
);

export function TitleScreen({ game }: { readonly game: Game }) {
  // A game that has ended has nothing left to continue. What it found has a page of its own.
  const saved = game.saved?.screen === 'journey' ? null : game.saved;
  const [isAsking, setIsAsking] = useState(false);
  // Before the first outcome, there is nothing to lose.
  const isUnderWay = saved?.visited.some((id) => story.scenes[id].reward !== undefined);

  return (
    <>
      <Screen
        toRead="much"
        top={
          <>
            <p>{TAGLINE}</p>
            <p className={styles.note}>{WARNING}</p>
          </>
        }
        picture={<img src={fileFor(poster)} alt={poster.alt} width={900} height={938} />}
        controls={
          <>
            {saved ? (
              <>
                {isUnderWay && <p>{moneySoFar(rules.balanceOf(saved))}</p>}
                <Button onClick={game.resume}>Continue</Button>
                <Button onClick={() => (isUnderWay ? setIsAsking(true) : game.start())}>
                  New game
                </Button>
              </>
            ) : (
              <Button onClick={game.start}>Start</Button>
            )}
            <div className={styles.pages}>
              {game.found.length > 0 && (
                <Button onClick={() => game.open('found')} quiet>
                  What you found
                </Button>
              )}
              <Button onClick={() => game.open('about')} quiet>
                About this story
              </Button>
            </div>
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
