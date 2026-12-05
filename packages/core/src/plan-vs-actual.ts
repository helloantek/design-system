// Plan vs Actual: where each step's planned and actual bars sit on the run's timeline, in seconds from the start.

export type PlanStepStatus = 'done' | 'running' | 'pending';

export interface PlanStepTimes {
  status: PlanStepStatus;
  /** Seconds the plan gave the step. */
  planned: number;
  /** Seconds it took (done). */
  actual?: number;
}

export interface PlanRow {
  /** Where the step started, or (not started) is expected to; its planned bar starts there too. */
  start: number;
  planned: number;
  /** Seconds it has run: done, what it took; at work, so far; not started, undefined. */
  actual?: number;
  /** Seconds over its plan (actual − planned), done or at work; 0 when within it. */
  over: number;
  /** Done: actual − planned (negative: under plan). */
  delta?: number;
  /** Where the row's bars end: the later of the planned and actual bar. */
  end: number;
}

export interface PlanTimeline {
  rows: PlanRow[];
  /** The planned total. */
  plan: number;
  /** When the run is expected to end (finished: when it did). */
  eta: number;
  finished: boolean;
  /** The axis: 0 to `scale` seconds, a grid line every `tick`. */
  scale: number;
  tick: number;
}

const TICKS = [5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200];

/**
 * The timeline of a run at `now` seconds: done steps where they ran, the step at work from where it started, the rest
 * after it, each at its planned length or longer. The axis ends on a round tick past the plan and the ETA, with room
 * for the figures after the last bar.
 */
export function planTimeline(steps: PlanStepTimes[], now = 0, scale?: number): PlanTimeline {
  let at = 0;
  const rows = steps.map((step): PlanRow => {
    const start = at;
    if (step.status === 'pending') {
      at = start + step.planned;
      return { start, planned: step.planned, over: 0, end: at };
    }
    const actual = step.status === 'done' ? (step.actual ?? step.planned) : Math.max(0, now - start);
    at = start + (step.status === 'done' ? actual : Math.max(actual, step.planned));
    return {
      start,
      planned: step.planned,
      actual,
      over: Math.max(0, actual - step.planned),
      delta: step.status === 'done' ? actual - step.planned : undefined,
      end: start + Math.max(actual, step.planned),
    };
  });
  const plan = steps.reduce((sum, step) => sum + step.planned, 0);
  const finished = steps.length > 0 && steps.every((step) => step.status === 'done');
  const axis = planAxis(Math.max(plan, at, ...rows.map((row) => row.end)), scale);
  return { rows, plan, eta: at, finished, ...axis };
}

/** A round axis for `max` seconds, 10% roomier, in at most 8 ticks; or `scale` as given, ticked the same way. */
export function planAxis(max: number, scale?: number) {
  const span = scale ?? max * 1.1;
  const tick = TICKS.find((t) => Math.ceil(span / t) <= 8) ?? Math.ceil(span / 8);
  return { scale: scale ?? Math.max(1, Math.ceil(span / tick)) * tick, tick };
}

/** Seconds as a clock: 0:16, 3:20, 1:02:05. */
export function formatClock(seconds: number) {
  const s = Math.round(Math.abs(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** A gap in seconds: 14s under a minute, else as a clock (1:05). `signed` adds + or − (a real minus sign). */
export function formatGap(seconds: number, signed = false) {
  const s = Math.round(seconds);
  const body = Math.abs(s) < 60 ? `${Math.abs(s)}s` : formatClock(s);
  return signed ? `${s < 0 ? '−' : '+'}${body}` : body;
}
