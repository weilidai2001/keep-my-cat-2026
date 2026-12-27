import { motion } from 'motion/react';
import { useState } from 'react';
import type { Game } from '../game';
import { story, type SceneId } from '../story';
import type { Scene } from '../story/types';
import { Button } from '../ui/Button';
import { useSubtitles } from '../ui/subtitles';
import { explainEnding } from './ending';
import { ScenePicture } from './ScenePicture';
import styles from './SceneScreen.module.css';
import { Screen } from './Screen';
import { moneyEarned, moneySoFar } from './words';

interface Exit {
  readonly text: string;
  readonly go: () => void;
  readonly quiet?: boolean;
}

/** The buttons under a scene, the main one first. */
function exitsFrom(scene: Scene<SceneId>, game: Game): readonly Exit[] {
  const { sceneId } = game.state;
  const onwards = (text: string, to?: SceneId): Exit => ({ text, go: () => game.leave(to) });

  if (sceneId === story.won) return [onwards('See what you found')];
  if (sceneId === story.lost)
    return [
      { text: 'Change my last choice', go: game.rechoose },
      { ...onwards('See what you found'), quiet: true },
    ];
  if (scene.choices) return scene.choices.map(({ text, to }) => onwards(text, to));
  if (scene.next === undefined) return [onwards('Continue')];
  const next = onwards(scene.nextText ?? 'Continue', scene.next);
  return scene.skip ? [next, { ...onwards(scene.skip.text, scene.skip.to), quiet: true }] : [next];
}

export function SceneScreen({ game }: { readonly game: Game }) {
  const { sceneId } = game.state;
  const scene = story.scenes[sceneId];
  const exits = exitsFrom(scene, game);
  const ending = explainEnding(game.state);
  // Where there is only one way on, the picture itself can be tapped or swiped away.
  const hasChoice = scene.choices !== undefined || sceneId === story.lost;

  // The words in the picture can be read there, unless the picture is missing.
  const [missing, setMissing] = useState<SceneId>();
  const isTyped = useSubtitles().areShown || missing === sceneId;
  // With subtitles, pictures stay the same size, even where a scene has few words.
  const isShort = !isTyped && !ending && !(scene.text && scene.choices);

  return (
    <Screen
      toRead={scene.lesson ? 'much' : isShort ? 'little' : 'some'}
      top={
        // A new element for every scene, so that a browser translating the page cannot mix them up.
        <div key={sceneId} className={styles.words}>
          {scene.choices && <p className={styles.balance}>{moneySoFar(game.balance)}</p>}
          {scene.text && (ending ? <h2>{scene.text}</h2> : <p>{scene.text}</p>)}
          {isTyped &&
            scene.caption?.map((line) => (
              <p key={line} className={styles.caption}>
                {line}
              </p>
            ))}
          {ending && <p>{ending}</p>}
          {scene.reward !== undefined && (
            <motion.p
              className={scene.reward > 0 ? styles.earned : styles.nothing}
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.5 }}
            >
              {moneyEarned(scene.reward)}
            </motion.p>
          )}
          {scene.reward !== undefined && (
            <p className={styles.balance}>{moneySoFar(game.balance)}</p>
          )}
        </div>
      }
      picture={
        <ScenePicture
          id={sceneId}
          picture={scene.picture}
          entrance={scene.entrance}
          hint={sceneId === story.start}
          onMissing={() => setMissing(sceneId)}
          {...(!hasChoice && { onAdvance: () => game.leave(scene.next) })}
        />
      }
      note={
        scene.lesson && (
          <p key={sceneId} className={styles.lesson}>
            <span>In 2037</span>
            {scene.lesson}
          </p>
        )
      }
      controls={exits.map(({ text, go, quiet }, index) => (
        // By position, so the focus stays on the main button from one scene to the next.
        // oxlint-disable-next-line react/no-array-index-key
        <Button key={index} onClick={go} quiet={quiet ?? false}>
          {text}
        </Button>
      ))}
    />
  );
}
