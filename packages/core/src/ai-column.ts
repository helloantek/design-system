// AI Column (Sort UI 2.0 Patterns, stage 12): the parts both adapters need. What a cell of a column the AI fills is
// doing, how far the column got, and which cell to fill next.

/** A cell of an AI column: not run yet, waiting its turn, being filled, filled, or failed (with why). */
export type AiCellState = 'empty' | 'queued' | 'filling' | 'done' | 'failed';

/** How far a column got: "3 of 8", "7 of 8 · 1 failed"; `share` (0–1) is the filled part, for the progress line. */
export function aiColumnProgress(states: readonly AiCellState[], failedLabel = 'failed'): { done: number; failed: number; total: number; text: string; share: number } {
  const total = states.length;
  const done = states.filter((s) => s === 'done').length;
  const failed = states.filter((s) => s === 'failed').length;
  const text = `${done} of ${total}` + (failed ? ` · ${failed} ${failedLabel}` : '');
  return { done, failed, total, text, share: total ? done / total : 0 };
}

/** Whether any cell still waits or fills: the column runs (its head shows Stop). */
export const aiColumnRunning = (states: readonly AiCellState[]) => states.some((s) => s === 'queued' || s === 'filling');

/** Run on every row: each cell waits its turn, the first `parallel` fill at once. */
export function aiColumnStart(count: number, parallel = 1): AiCellState[] {
  return Array.from({ length: count }, (_, i) => (i < parallel ? 'filling' : 'queued'));
}

/** A cell finished (filled or failed): the next waiting cell from the top starts. */
export function aiColumnAdvance(states: readonly AiCellState[], finished: number, result: 'done' | 'failed'): AiCellState[] {
  const next = states.slice();
  next[finished] = result;
  const queued = next.indexOf('queued');
  if (queued !== -1) next[queued] = 'filling';
  return next;
}

/** Stop: cells waiting their turn go back to empty; the ones filling finish. */
export const aiColumnStop = (states: readonly AiCellState[]): AiCellState[] => states.map((s) => (s === 'queued' ? 'empty' : s));

/** Retry one failed cell: it waits its turn again (it fills at once when nothing else does). */
export function aiColumnRetry(states: readonly AiCellState[], index: number): AiCellState[] {
  const next = states.slice();
  next[index] = next.includes('filling') ? 'queued' : 'filling';
  return next;
}
