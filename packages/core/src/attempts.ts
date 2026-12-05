/** Where an attempt stands. */
export type AttemptStatus = 'running' | 'done' | 'failed';

/** What ranking needs to know about an attempt. */
export interface AttemptLike {
  id: string;
  status: AttemptStatus;
  /** 0–100, once done. */
  score?: number;
}

/** The finished attempt with the highest score (the first of equals), or undefined while none is done. */
export function bestAttempt<T extends AttemptLike>(attempts: readonly T[]): T | undefined {
  let best: T | undefined;
  for (const attempt of attempts) {
    if (attempt.status !== 'done') continue;
    if (!best || (attempt.score ?? 0) > (best.score ?? 0)) best = attempt;
  }
  return best;
}

/** True once no attempt is still running. */
export function attemptsSettled(attempts: readonly AttemptLike[]): boolean {
  return attempts.length > 0 && attempts.every((a) => a.status !== 'running');
}

/** How many attempts have finished, well or not. */
export function attemptsFinished(attempts: readonly AttemptLike[]): number {
  return attempts.filter((a) => a.status !== 'running').length;
}

/**
 * The order to show the attempts in. While they race, as given. Once settled, ranked: the picked one first, then the
 * rest by score (highest first; equal scores keep their order), the failed ones last.
 */
export function rankAttempts<T extends AttemptLike>(attempts: readonly T[], picked?: string): T[] {
  if (!attemptsSettled(attempts)) return [...attempts];
  const rank = (a: T) => (a.id === picked ? 2 : a.status === 'failed' ? 0 : 1);
  return attempts
    .map((attempt, index) => ({ attempt, index }))
    .sort((x, y) => rank(y.attempt) - rank(x.attempt) || (y.attempt.score ?? 0) - (x.attempt.score ?? 0) || x.index - y.index)
    .map(({ attempt }) => attempt);
}
