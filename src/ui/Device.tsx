import type { ReactNode } from 'react';
import styles from './Device.module.css';

/** Fills a phone's screen. On anything bigger, draws a phone and puts the game inside it. */
export function Device({ children }: { readonly children: ReactNode }) {
  return (
    <div className={styles.desk}>
      <div className={styles.phone}>
        <div className={styles.screen}>{children}</div>
      </div>
    </div>
  );
}
