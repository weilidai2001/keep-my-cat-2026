import type { ReactNode } from 'react';
import styles from './Screen.module.css';

interface ScreenProps {
  /** Shown first: what is being said, or a heading. */
  readonly top: ReactNode;
  readonly picture: ReactNode;
  /** More to read, under the picture. */
  readonly note?: ReactNode;
  /** The buttons. They stay in view, however much there is to read. */
  readonly controls: ReactNode;
  /** How much there is to read. Where space is short, that decides the size of the picture. */
  readonly toRead?: 'little' | 'some' | 'much';
}

/** The layout most screens share: words, a square picture, and buttons in reach of a thumb. */
export function Screen({ top, picture, note, controls, toRead = 'some' }: ScreenProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.top}>{top}</div>
      <div className={`${styles.picture} ${styles[toRead]}`}>{picture}</div>
      {note && <div className={styles.note}>{note}</div>}
      <div className={styles.controls}>{controls}</div>
    </div>
  );
}
