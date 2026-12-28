// Session Replay: the steps shown beside the playhead, where the playhead stands and how long a step stays.

export type ReplayStepKind = 'llm' | 'tool' | 'done';

/** What the replay maths reads of a step. */
export interface ReplayStepLike {
  /** When it started, in seconds from the start of the run. */
  at: number;
}

/** Seconds as a clock: 72.4 → "01:12", with `tenths` "01:12.4". Tenths are cut, not rounded, so the clock never runs ahead. */
export function replayClock(seconds: number, tenths = false) {
  const t = Math.floor(seconds * 10 + 1e-6);
  const whole = Math.floor(t / 10);
  const clock = `${String(Math.floor(whole / 60)).padStart(2, '0')}:${String(whole % 60).padStart(2, '0')}`;
  return tenths ? `${clock}.${t % 10}` : clock;
}

/** Seconds as minutes: 220 → "3:40". */
export const replayMinutes = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** The first step of the list beside the output: `size` steps with three before the current one, kept inside the run. */
export function replayWindow(count: number, current: number, size = 6) {
  return Math.max(0, Math.min(current - 3, count - size));
}

/** The middle of a step's block on the timeline, from 0 to 1. */
export const replayFraction = (index: number, count: number) => (count === 0 ? 0 : (index + 0.5) / count);

/** The step under a pointer at `fraction` of the timeline. */
export const replayStepAt = (fraction: number, count: number) => Math.min(count - 1, Math.max(0, Math.floor(fraction * count)));

/** Seconds a step stays before the next one: the time the run took, at the speed, but never longer than `maxWait`. */
export function replayWait(steps: readonly ReplayStepLike[], index: number, speed: number, maxWait: number) {
  const next = steps[index + 1];
  return next ? Math.min(maxWait, Math.max(0, next.at - steps[index].at)) / speed : 0;
}
