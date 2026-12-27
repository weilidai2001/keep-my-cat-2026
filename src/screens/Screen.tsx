import type { ReactNode } from 'react';
import styles from './Screen.module.css';

interface ScreenProps {
  /** Shown first: what is being said, or a heading. */
  readonly top?: ReactNode;
  readonly picture: ReactNode;
  readonly controls: ReactNode;
  /** Where space is short, make the picture smaller, because there is a lot to read. */
  readonly isWordy?: boolean;
}

/** The layout most screens share: words, a square picture, and buttons in reach of a thumb. */
export function Screen({ top, picture, controls, isWordy = false }: ScreenProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.top}>{top}</div>
      <div className={`${styles.picture} ${isWordy ? styles.small : ''}`}>{picture}</div>
      <div className={styles.controls}>{controls}</div>
    </div>
  );
}
