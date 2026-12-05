import type { PlanVsActualStep } from './PlanVsActual';

// The Figma demo: a migration planned at 3:20.
export const TASK = 'Migrate the billing tables';

const PLAN: { id: string; label: string; planned: number }[] = [
  { id: 'schema', label: 'Read the schema', planned: 20 },
  { id: 'copy', label: 'Copy the invoices', planned: 60 },
  { id: 'count', label: 'Check the row counts', planned: 20 },
  { id: 'switch', label: 'Switch reads', planned: 40 },
  { id: 'drop', label: 'Drop the old table', planned: 30 },
  { id: 'docs', label: 'Update the docs', planned: 30 },
];

/** The plan with the steps done so far (what each took, in seconds) and the next one at work. */
export const run = (took: number[]): PlanVsActualStep[] =>
  PLAN.map((step, index) => ({ ...step, status: index < took.length ? 'done' : index === took.length ? 'running' : 'pending', actual: took[index] }));

/** What each step takes: done in 3:33, 13 s over plan. */
export const TOOK = [16, 78, 18, 48, 26, 27];
/** 1:48 in, the copy ran 18 s over: 14 s behind. */
export const BEHIND = run([16, 78]);
/** 1:10 in, both steps early: 18 s ahead. */
export const AHEAD = run([14, 48]);
export const FINISHED = run(TOOK);
