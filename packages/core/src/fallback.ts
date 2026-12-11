// Fallback Chain maths shared by the adapters: how a request that falls back through models ends, how much of a
// model's time-out it used, and the curved links between the request, the models and the response.

export type FallbackStatus = 'waiting' | 'trying' | 'failed' | 'answered';

export interface FallbackModelLike {
  status: FallbackStatus;
  /** Seconds it took (or has taken so far). */
  time?: number;
  cost?: number;
}

/** Where the request stands: trying the nth model (1-based), answered by one, or failed by all; with time and cost. */
export function fallbackOutcome(models: FallbackModelLike[]) {
  const time = Math.round(models.reduce((sum, m) => sum + (m.time ?? 0), 0) * 1e6) / 1e6;
  const cost = Math.round(models.reduce((sum, m) => sum + (m.cost ?? 0), 0) * 1e9) / 1e9;
  const answered = models.findIndex((m) => m.status === 'answered');
  const trying = models.findIndex((m) => m.status === 'trying');
  const state: 'answered' | 'trying' | 'failed' | 'waiting' =
    answered >= 0 ? 'answered' : trying >= 0 ? 'trying' : models.length > 0 && models.every((m) => m.status === 'failed') ? 'failed' : 'waiting';
  return { state, index: (answered >= 0 ? answered : trying) + 1, time, cost, failed: models.filter((m) => m.status === 'failed').length };
}

/** How many of `count` marks a model's time fills against its time-out: at least one once it started. */
export function fallbackMarks(time: number | undefined, timeout: number, count = 24) {
  if (!time || time <= 0 || timeout <= 0) return 0;
  return Math.min(count, Math.max(1, Math.round((time / timeout) * count)));
}

/** A link that leaves one node and reaches the next horizontally: a cubic curve bending halfway. */
export function curvePath(x0: number, y0: number, x1: number, y1: number) {
  const mid = Math.round(((x0 + x1) / 2) * 10) / 10;
  return `M${x0},${y0}C${mid},${y0},${mid},${y1},${x1},${y1}`;
}

/** Dollars as the chain writes them: $0, or to the hundredth of a cent ($0.0006). */
export const formatFallbackCost = (amount: number) => (amount === 0 ? '$0' : `$${amount.toFixed(4)}`);

/** Seconds to a tenth: 0.3s, 12.4s. */
export const formatFallbackTime = (seconds: number) => `${seconds.toFixed(1)}s`;
