import { useState } from 'react';
import arm from '../ui/art/arm.webp';
import { CountUp } from '../ui/CountUp';
import { money } from '../ui/money';
import styles from './Watch.module.css';

interface WatchProps {
  readonly balance: number;
  readonly previousBalance: number;
}

/** Your arm, with your balance on the watch. Tap the watch to see what is under the numbers. */
export function Watch({ balance, previousBalance }: WatchProps) {
  const [isOn, setIsOn] = useState(true);

  return (
    <div className={styles.arm}>
      <img src={arm} alt="" />
      <button
        type="button"
        className={isOn ? styles.face : styles.faceOff}
        aria-label={`Balance: ${money(balance)}`}
        onClick={() => setIsOn((wasOn) => !wasOn)}
      >
        <CountUp from={previousBalance} to={balance} format={(value) => money(Math.round(value))} />
      </button>
    </div>
  );
}
