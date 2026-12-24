import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect } from 'react';

interface CountUpProps {
  readonly from: number;
  readonly to: number;
  readonly format: (value: number) => string;
}

/** A number that runs from one value to another, like an odometer. */
export function CountUp({ from, to, format }: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const value = useMotionValue(reduceMotion ? to : from);
  const text = useTransform(value, format);

  useEffect(() => {
    const running = animate(value, to, { duration: reduceMotion ? 0 : 1, delay: 0.4 });
    return () => running.stop();
  }, [value, to, reduceMotion]);

  return <motion.span>{text}</motion.span>;
}
