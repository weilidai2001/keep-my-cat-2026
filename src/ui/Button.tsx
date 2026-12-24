import type { ReactNode } from 'react';
import styles from './Button.module.css';

interface ButtonProps {
  readonly children: ReactNode;
  readonly onClick: () => void;
  /** Quiet buttons are for the way out, such as skipping the intro. */
  readonly quiet?: boolean;
}

export function Button({ children, onClick, quiet = false }: ButtonProps) {
  return (
    <button type="button" className={quiet ? styles.quiet : styles.button} onClick={onClick}>
      {children}
    </button>
  );
}
