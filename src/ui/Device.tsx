import type { ReactNode } from 'react';
import styles from './Device.module.css';

interface DeviceProps {
  /** Stays in place at the top, whatever is shown under it. */
  readonly bar?: ReactNode;
  readonly children: ReactNode;
}

/** Fills a phone's screen. On anything bigger, it is a sheet of paper on a desk. */
export function Device({ bar, children }: DeviceProps) {
  return (
    <div className={styles.desk}>
      <div className={styles.sheet}>
        {bar && <div className={styles.bar}>{bar}</div>}
        <div className={styles.screen}>{children}</div>
      </div>
    </div>
  );
}
