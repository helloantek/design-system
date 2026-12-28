// Eval Compare: two runs of the same eval side by side. What became of each case, and which ones a filter shows.

/** `fixed` failed before and passes now, `regressed` passed before and fails now; `pass` and `fail` did not move. */
export type EvalVerdict = 'fixed' | 'regressed' | 'pass' | 'fail';
export type EvalCompareFilter = 'all' | 'changed' | 'failing';

/** A case with its result in the baseline and in the candidate. */
export interface EvalCompareCaseLike {
  before: { pass: boolean };
  after: { pass: boolean };
}

/** What became of a case between the runs. */
export function evalVerdict({ before, after }: EvalCompareCaseLike): EvalVerdict {
  if (before.pass === after.pass) return after.pass ? 'pass' : 'fail';
  return after.pass ? 'fixed' : 'regressed';
}

/** Whether a filter shows the case: Changed the ones that moved, Failing the ones the candidate fails. */
export function evalCompareShows(item: EvalCompareCaseLike, filter: EvalCompareFilter): boolean {
  if (filter === 'all') return true;
  return filter === 'failing' ? !item.after.pass : item.before.pass !== item.after.pass;
}

/** How many cases each filter shows, and how many were fixed and regressed. */
export function evalCompareCounts(cases: readonly EvalCompareCaseLike[]): Record<EvalCompareFilter | 'fixed' | 'regressed', number> {
  const counts = { all: cases.length, changed: 0, failing: 0, fixed: 0, regressed: 0 };
  for (const item of cases) {
    const verdict = evalVerdict(item);
    if (verdict === 'fixed' || verdict === 'regressed') {
      counts[verdict]++;
      counts.changed++;
    }
    if (!item.after.pass) counts.failing++;
  }
  return counts;
}
