// Geometry shared by the chart adapters: colours, the value scale and the line paths (in a 100 × 100 box stretched
// over the plot).

/** The chart colours in the order the Figma demos use them (pink, orange, teal, …). */
const PALETTE = [7, 3, 5, 6, 1, 2, 4, 8, 9, 10];

/** Colour of the series at `index` when it has none of its own. */
export const chartColor = (index: number) => `var(--ds-chart-${PALETTE[index % PALETTE.length]})`;

/** The smallest "round" number (1, 2, 2.5 or 5 × 10ⁿ) at or above `value`. */
export function niceMax(value: number) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * power >= value - 1e-9) ?? 10;
  return step * power;
}

/** A percentage kept between 0 and 100. */
export const clampPct = (v: number) => Math.min(100, Math.max(0, v));

export type ChartPoint = [number, number];

/** Straight segments through the points. */
export function linearPath(points: ChartPoint[]) {
  return points.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');
}

/** Monotone cubic interpolation in x (Fritsch–Carlson): smooth, without overshooting the data. */
export function monotonePath(points: ChartPoint[]) {
  const n = points.length;
  if (n < 3) return linearPath(points);
  const slopes = points.slice(0, -1).map(([x, y], i) => (points[i + 1][1] - y) / (points[i + 1][0] - x));
  const tangents = points.map((_, i) => (i === 0 ? slopes[0] : i === n - 1 ? slopes[n - 2] : slopes[i - 1] * slopes[i] <= 0 ? 0 : (slopes[i - 1] + slopes[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (slopes[i] === 0) {
      tangents[i] = tangents[i + 1] = 0;
      continue;
    }
    const a = tangents[i] / slopes[i];
    const b = tangents[i + 1] / slopes[i];
    const h = a * a + b * b;
    if (h > 9) {
      const t = 3 / Math.sqrt(h);
      tangents[i] = t * a * slopes[i];
      tangents[i + 1] = t * b * slopes[i];
    }
  }
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const dx = (x1 - x0) / 3;
    d += `C${x0 + dx},${y0 + tangents[i] * dx},${x1 - dx},${y1 - tangents[i + 1] * dx},${x1},${y1}`;
  }
  return d;
}

/** Steps between the band centres, from the start of the plot to its end. */
export function stepPath(points: ChartPoint[]) {
  let d = `M0,${points[0][1]}`;
  points.forEach(([x, y], i) => {
    if (i > 0) d += `V${y}`;
    const next = points[i + 1];
    d += `H${next ? (x + next[0]) / 2 : 100}`;
  });
  return d;
}

/** The category a pointer at `fraction` (0–1 along the plot) is over, for `count` bands or points. */
export function chartIndexAt(fraction: number, count: number, bands: boolean) {
  const f = Math.min(1, Math.max(0, fraction));
  return bands ? Math.min(count - 1, Math.floor(f * count)) : Math.round(f * (count - 1));
}

/**
 * The category a key moves to from `active` (null: none): arrows step (Right/Left, or Down/Up for horizontal bars),
 * Home and End jump to the ends, Escape clears. Returns `undefined` for keys the plot does not handle.
 */
export function chartKeyTarget(key: string, active: number | null, count: number, vertical: boolean): number | null | undefined {
  const steps: Record<string, number> = vertical ? { ArrowDown: 1, ArrowUp: -1 } : { ArrowRight: 1, ArrowLeft: -1 };
  const step = steps[key];
  if (step) return active === null ? (step > 0 ? 0 : count - 1) : active + step;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  if (key === 'Escape' && active !== null) return null;
  return undefined;
}
