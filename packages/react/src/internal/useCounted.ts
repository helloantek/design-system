import { countTo } from '@helloantek/ds-core';
import { useEffect, useRef, useState } from 'react';

/** Figures that count to their new values over `duration` ms; at first, and with reduced motion, they are just there. */
export function useCounted(values: number[], duration = 400): number[] {
  const [shown, setShown] = useState(values);
  const from = useRef(values);
  const key = values.join(' ');
  useEffect(() => {
    // Only figures still short of their values count; a count that was cut off (Strict Mode runs effects twice) goes on.
    if (from.current.join(' ') === key) return;
    const start = from.current;
    const show = (t: number) => {
      from.current = values.map((v, i) => countTo(start[i] ?? v, v, t));
      setShown(from.current);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      show(1);
      return;
    }
    let frame = 0;
    let began: number | undefined;
    const step = (now: number) => {
      began ??= now;
      const t = Math.min(1, (now - began) / duration);
      show(t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // The values are compared by `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, duration]);
  return shown;
}
