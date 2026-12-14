// Breakdown Chart (6455:7027) and Compact Breakdown (6457:7087): a count split into parts.

/** A part of a stacked bar, bottom up: its offset from the bottom and its height in px, a 1 px gap above each part. */
export interface BreakdownPart {
  id: string;
  value: number;
  bottom: number;
  height: number;
}

/**
 * The parts of one bar, stacked from the bottom in the given order. Each takes `value / max` of the plot's height,
 * the lowest 1 px of it left as a gap (as drawn: 3 of 100 on 150 px is a 3.5 px part over a 1 px gap); a part
 * thinner than 1 px is drawn 1 px high down from its top, and an empty one not at all.
 */
export function breakdownStack(parts: { id: string; value: number }[], max: number, height: number): BreakdownPart[] {
  const unit = max > 0 ? height / max : 0;
  const out: BreakdownPart[] = [];
  let below = 0;
  for (const part of parts) {
    if (!(part.value > 0)) continue;
    const full = part.value * unit;
    const top = below + full;
    const drawn = Math.max(1, full - 1);
    out.push({ id: part.id, value: part.value, bottom: round(top - drawn), height: round(drawn) });
    below = top;
  }
  return out;
}

/** The value axis: 0 up to a round maximum in five steps, top first (96 → 100, 80, 60, 40, 20, 0). */
export function breakdownTicks(largest: number, steps = 5) {
  const step = Math.max(1, niceStep(Math.max(largest, 1) / steps));
  const max = step * steps;
  return Array.from({ length: steps + 1 }, (_, i) => max - i * step);
}

/** Each value's share of the total in whole percent, rounded on its own as drawn (so they can add up to 99 or 101); all 0 when there is nothing. */
export function breakdownShares(values: number[]) {
  const total = values.reduce((sum, v) => sum + Math.max(0, v), 0);
  return values.map((v) => (total > 0 ? Math.round((Math.max(0, v) / total) * 100) : 0));
}

/** The index of the largest value (the first of equals), or -1 when every value is 0. */
export function breakdownLargest(values: number[]) {
  let best = -1;
  values.forEach((v, i) => {
    if (v > 0 && (best < 0 || v > values[best])) best = i;
  });
  return best;
}

function niceStep(raw: number) {
  const power = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5, 10].find((s) => s * power >= raw - 1e-9) ?? 10) * power;
}

const round = (v: number) => Math.round(v * 100) / 100;
