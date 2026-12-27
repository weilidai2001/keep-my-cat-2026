import { AnimatePresence, motion, useIsPresent, type PanInfo } from 'motion/react';
import { useState } from 'react';
import type { Entrance, Picture } from '../story/types';
import hintDot from '../ui/art/hint.webp';
import { entranceVariants } from '../ui/entrances';
import { fileFor, useFreshPicture } from '../ui/picture-files';
import styles from './ScenePicture.module.css';

interface ScenePictureProps {
  /** Changing the id is what replaces one picture with the next. */
  readonly id: string;
  readonly picture: Picture;
  readonly entrance: Entrance;
  /** Called when the player taps the picture or swipes it away. Left out when there is a choice. */
  readonly onAdvance?: () => void;
  /** Called when there is no picture to see. */
  readonly onMissing: () => void;
  /** After a while, show that the picture can be swiped. */
  readonly hint: boolean;
}

export function ScenePicture({ id, hint, ...card }: ScenePictureProps) {
  return (
    <div className={styles.frame}>
      <AnimatePresence initial custom={card.entrance}>
        <Card key={id} {...card} />
      </AnimatePresence>
      {hint && <img className={styles.hint} src={hintDot} alt="" />}
    </div>
  );
}

const isSwipeLeft = ({ offset, velocity }: PanInfo) => offset.x < -80 || velocity.x < -400;

function Card({ picture, entrance, onAdvance, onMissing }: Omit<ScenePictureProps, 'id' | 'hint'>) {
  const src = useFreshPicture(fileFor(picture));
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);
  // Only once it has settled, so a double tap cannot skip the picture that comes after this one.
  const isLive = useIsPresent() && hasArrived && onAdvance !== undefined;

  // Without the picture, say what it shows, so that the story can go on.
  if (hasFailed)
    return (
      <p className={styles.missing}>
        <span>The picture did not load</span>
        {picture.alt}
      </p>
    );

  const image = (
    <motion.img
      className={isLive ? styles.live : styles.card}
      src={src}
      alt={picture.alt}
      draggable={false}
      // Wait for the picture, so the entrance is not over before there is anything to see.
      onLoad={() => setIsLoaded(true)}
      onError={() => {
        setHasFailed(true);
        onMissing();
      }}
      custom={entrance}
      variants={entranceVariants(entrance)}
      initial="hidden"
      animate={isLoaded ? 'shown' : 'hidden'}
      exit="gone"
      onAnimationComplete={(name) => name === 'shown' && setHasArrived(true)}
      drag={isLive ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0.8, right: 0.1 }}
      {...(isLive && {
        onTap: onAdvance,
        onDragEnd: (_event: unknown, info: PanInfo) => isSwipeLeft(info) && onAdvance(),
      })}
    />
  );

  return (
    <>
      {image}
      {!isLoaded && <p className={styles.loading}>Loading the picture…</p>}
    </>
  );
}
