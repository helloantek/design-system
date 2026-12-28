import { countTo } from '@helloantek/ds-core';
import { computed, effect, signal, untracked, type Signal } from '@angular/core';

/**
 * Figures that count to their new values over `duration` ms; at first, and with reduced motion, they are just there.
 * Call it in an injection context, as `computed` fields are.
 */
export function counted(values: Signal<number[]>, duration = 400): Signal<number[]> {
  const shown = signal<number[] | undefined>(undefined);
  // The effect follows the figures, not the array: a new array with the same figures neither restarts nor cuts the count.
  const key = computed(() => values().join(' '));
  let first = true;
  effect((onCleanup) => {
    key();
    const to = untracked(values);
    const start = untracked(shown) ?? to;
    const show = (t: number) => shown.set(to.map((v, i) => countTo(start[i] ?? v, v, t)));
    const instant = first;
    first = false;
    if (instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
    onCleanup(() => cancelAnimationFrame(frame));
  });
  return computed(() => shown() ?? values());
}
