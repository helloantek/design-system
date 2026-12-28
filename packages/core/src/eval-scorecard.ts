// Eval Scorecard: one eval run against its pass marks and the version before it.

export type EvalStatus = 'empty' | 'running' | 'passed' | 'regressed';

export interface EvalMetricLike {
  /** In percent. */
  score: number;
  /** The least it has to score, in percent. */
  passMark: number;
}

/** A metric passes at its mark, not only above it. */
export const evalMetricPasses = ({ score, passMark }: EvalMetricLike) => score >= passMark;

/** Passed when the overall score and every metric reach their marks. */
export const evalPasses = (overall: EvalMetricLike, metrics: readonly EvalMetricLike[]) => [overall, ...metrics].every(evalMetricPasses);

/** Whether a change helped: up for a score, down for a latency or a cost. */
export function evalChange(delta: number, lowerIsBetter = false): 'better' | 'worse' | 'same' {
  if (delta === 0) return 'same';
  return delta > 0 !== lowerIsBetter ? 'better' : 'worse';
}

/** A change with its sign: 3 → "+3", -9 → "−9", 0 → "0". */
export const formatEvalDelta = (delta: number) => (delta === 0 ? '0' : `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`);
