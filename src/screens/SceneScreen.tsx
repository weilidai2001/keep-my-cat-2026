import { motion } from 'motion/react';
import type { Game } from '../game';
import { story, type SceneId } from '../story';
import type { Scene } from '../story/types';
import { Button } from '../ui/Button';
import { money } from '../ui/money';
import { explainEnding } from './ending';
import { ScenePicture } from './ScenePicture';
import styles from './SceneScreen.module.css';
import { Screen } from './Screen';

interface Exit {
  readonly text: string;
  readonly to?: SceneId;
  readonly quiet?: boolean;
}

/** The buttons under a scene, the main one first. */
function exitsFrom(scene: Scene<SceneId>): readonly Exit[] {
  if (scene.choices) return scene.choices;
  if (scene.next === undefined) return [{ text: 'Continue' }];
  const next: Exit = { text: scene.nextText ?? 'Continue', to: scene.next };
  return scene.skip ? [next, { ...scene.skip, quiet: true }] : [next];
}

export function SceneScreen({ game }: { readonly game: Game }) {
  const { sceneId } = game.state;
  const scene = story.scenes[sceneId];
  const exits = exitsFrom(scene);
  const ending = explainEnding(game.state);

  return (
    <Screen
      isWordy={scene.lesson !== undefined}
      top={
        // A new element for every scene, so that a browser translating the page cannot mix them up.
        <div key={sceneId} className={styles.words}>
          {scene.text && <p>{scene.text}</p>}
          {scene.caption?.map((line) => (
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
              {`+${money(scene.reward)}`}
            </motion.p>
          )}
        </div>
      }
      picture={
        <ScenePicture
          id={sceneId}
          picture={scene.picture}
          entrance={scene.entrance}
          hint={sceneId === story.start}
          // Where there is only one way on, the picture itself can be tapped or swiped away.
          {...(!scene.choices && { onAdvance: () => game.leave(scene.next) })}
        />
      }
      controls={
        <>
          {scene.lesson && (
            <p key={sceneId} className={styles.lesson}>
              <span>In 2037</span>
              {scene.lesson}
            </p>
          )}
          {exits.map(({ text, to, quiet }, index) => (
            // By position, so the focus stays on the main button from one scene to the next.
            // oxlint-disable-next-line react/no-array-index-key
            <Button key={index} onClick={() => game.leave(to)} quiet={quiet ?? false}>
              {text}
            </Button>
          ))}
        </>
      }
    />
  );
}
