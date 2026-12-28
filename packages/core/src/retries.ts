// Retry Timeline: the waits between tries, where each try stands on the line, and what the step is doing now.

export type RetryAttemptStatus = 'failed' | 'running' | 'success';
export type RetryState = 'waiting' | 'running' | 'recovered' | 'failed';

export interface RetryAttemptLike {
  status: RetryAttemptStatus;
}

/** The wait after try number `attempt` (from 1), in seconds: it doubles from `base` and stops growing at `max`. */
export const retryDelay = (attempt: number, base = 2, max = 60) => Math.min(max, base * 2 ** (attempt - 1));

/**
 * What the step is doing: a try runs, one worked, the tries ran out, or it waits for the next one.
 */
export function retryState(attempts: readonly RetryAttemptLike[], maxAttempts: number): RetryState {
  const last = attempts[attempts.length - 1];
  if (last?.status === 'running') return 'running';
  if (last?.status === 'success') return 'recovered';
  return attempts.length >= maxAttempts ? 'failed' : 'waiting';
}

/**
 * Where each try stands on the line, from 0 to 1. A longer wait takes more room, but by doublings, not seconds: with
 * 2, 4, 8 and 16 s the last wait would otherwise leave the first three on top of each other.
 */
export function retryPositions(count: number, base = 2, max = 60): number[] {
  const ends = [0];
  for (let i = 1; i < count; i++) ends.push(ends[i - 1] + 4 + Math.log2(retryDelay(i, base, max) / base));
  const whole = ends[ends.length - 1] || 1;
  return ends.slice(0, count).map((end) => end / whole);
}
