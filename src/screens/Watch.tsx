import arm from '../ui/art/arm.webp';
import { CountUp } from '../ui/CountUp';
import { money } from '../ui/money';
import styles from './Watch.module.css';

interface WatchProps {
  readonly balance: number;
  readonly previousBalance: number;
}

/** Your arm, with your balance on the watch. */
export function Watch({ balance, previousBalance }: WatchProps) {
  return (
    <div className={styles.arm}>
      <img src={arm} alt={`Balance: ${money(balance)}`} />
      <div className={styles.face} aria-hidden="true">
        <CountUp from={previousBalance} to={balance} format={(value) => money(Math.round(value))} />
      </div>
    </div>
  );
}
