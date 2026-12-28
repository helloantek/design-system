// Cost Estimate: what a run will cost before it starts.


/** 3200000 → "3.2M", 1840000 → "1.84M", 460000 → "460k": three digits at most, no trailing zeros. */
export function formatTokenAmount(tokens: number): string {
  const units: [number, string][] = [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'k'],
  ];
  for (const [size, unit] of units) {
    // 999,950 is "1M", not "1000k".
    if (tokens >= size * 0.9995) return `${Number((tokens / size).toPrecision(3))}${unit}`;
  }
  return String(Math.round(tokens));
}

/** A rough time: 40 → "~40 s", 720 → "~12 min", 7200 → "~2 h", 5400 → "~1.5 h". */
export function formatRoughTime(seconds: number): string {
  if (seconds < 59.5) return `~${Math.round(seconds)} s`;
  if (seconds < 3570) return `~${Math.round(seconds / 60)} min`;
  return `~${Math.round(seconds / 360) / 10} h`;
}

/** How much of the credits left the run takes (0 to 1), and what is missing when it takes more. */
export function estimateCredits(cost: number, credits: number): { share: number; missing: number } {
  return { share: credits > 0 ? Math.min(1, cost / credits) : cost > 0 ? 1 : 0, missing: Math.max(0, Math.round((cost - credits) * 100) / 100) };
}

/** A figure on its way from one value to the next, `t` from 0 to 1, slowing down at the end. */
export const countTo = (from: number, to: number, t: number) => (t >= 1 ? to : from + (to - from) * (1 - (1 - Math.max(0, t)) ** 3));
