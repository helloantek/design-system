// Usage Meter (Sort UI 2.0 Patterns, 6479:7853): what a plan has used this period and what is left.

/** How a limit stands: room to spare, near it (80 % or more) or at / over it. */
export type UsageTone = 'ok' | 'near' | 'over';

/** The share used in whole percent (`limit` 0 or none: 0). */
export function usageShare(used: number, limit: number | null | undefined) {
  return limit ? Math.round((Math.max(0, used) / limit) * 100) : 0;
}

/**
 * How a limit stands: `over` past it (or at it, with `atLimit: 'over'`, as for seats), `near` from `near` of it
 * (80 % by default), else `ok`. An unlimited one (`limit` null) is always `ok`.
 */
export function usageTone(used: number, limit: number | null | undefined, { near = 0.8, atLimit = 'over' as UsageTone } = {}): UsageTone {
  if (!limit) return 'ok';
  if (used > limit) return 'over';
  if (used === limit) return atLimit;
  return used >= near * limit ? 'near' : 'ok';
}

/** One day's bar: its height in px (a 2 px stub for a day without use or still to come) and whether it is a peak. */
export interface UsageDay {
  height: number;
  /** A day still to come (`null`): a stub in the muted colour. */
  future: boolean;
  /** A day at 85 % or more of the busiest one. */
  peak: boolean;
}

/** The bars per day, scaled so the busiest day is `height` px high. */
export function usageDays(days: (number | null)[], height = 32, peak = 0.85): UsageDay[] {
  const busiest = Math.max(0, ...days.map((d) => d ?? 0));
  return days.map((d) => {
    const v = d ?? 0;
    return {
      height: busiest > 0 && v > 0 ? Math.max(2, Math.round((v / busiest) * height * 10) / 10) : 2,
      future: d === null,
      peak: busiest > 0 && v >= peak * busiest,
    };
  });
}

/** The average per day over the days so far (whole number); 0 before the first. */
export function usageAverage(days: (number | null)[]) {
  const past = days.filter((d): d is number => d !== null);
  return past.length ? Math.round(past.reduce((a, b) => a + b, 0) / past.length) : 0;
}
