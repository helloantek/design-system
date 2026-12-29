// Value maths of a slider, shared by the adapters' Sliders.

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const decimalsOf = (n: number) => {
  const [digits, exponent] = String(n).split('e');
  return Math.max(0, (digits!.split('.')[1] ?? '').length - Number(exponent ?? 0));
};

/** The value on the nearest step between `min` and `max` (without float noise such as 0.30000000000000004). */
export function sliderSnap(value: number, min: number, max: number, step: number) {
  const snapped = Math.round((value - min) / step) * step + min;
  // Steps count from `min`, so a value carries the decimals of both (min 0.5, step 1: 1.5, 2.5, …).
  const decimals = Math.max(decimalsOf(step), decimalsOf(min));
  return clamp(Number(snapped.toFixed(decimals)), min, max);
}

/** Where a value sits on the track, from 0 to 1. */
export const sliderFraction = (value: number, min: number, max: number) => (max === min ? 0 : (value - min) / (max - min));

/**
 * The value a key moves a thumb to (WAI-ARIA slider): arrows by a step (Left / Right swapped right to left), Page Up /
 * Page Down by ten steps, Home and End to the ends. `undefined` for any other key.
 */
export function sliderKeyTarget(key: string, value: number, { min, max, step, rtl = false }: { min: number; max: number; step: number; rtl?: boolean }): number | undefined {
  const deltas: Record<string, number> = { ArrowRight: rtl ? -step : step, ArrowUp: step, ArrowLeft: rtl ? step : -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 };
  if (key in deltas) return value + deltas[key];
  if (key === 'Home') return min;
  if (key === 'End') return max;
  return undefined;
}

/** Which of a range's two thumbs a pointer at `value` moves: the nearest; between two equal thumbs, the one on its side. */
export function sliderNearestThumb(value: number, [from, to]: [number, number]): 0 | 1 {
  const d0 = Math.abs(value - from);
  const d1 = Math.abs(value - to);
  return d1 < d0 || (d1 === d0 && value > to) ? 1 : 0;
}
