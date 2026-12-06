// Fan-out Grid: one agent hands a big job to many workers, one cell per task on a live grid. The legend's counts,
// moving between cells with the keyboard, and where a cell's card opens.

/** Where a task stands. */
export type FanoutStatus = 'waiting' | 'running' | 'retrying' | 'done' | 'failed';

export interface FanoutCounts {
  done: number;
  running: number;
  retrying: number;
  failed: number;
  waiting: number;
  total: number;
  /** No task waits, runs or retries any more. */
  finished: boolean;
}

/** How many tasks stand where, and whether the job is over. */
export function fanoutCounts(tasks: readonly { status: FanoutStatus }[]): FanoutCounts {
  const counts = { done: 0, running: 0, retrying: 0, failed: 0, waiting: 0 };
  for (const task of tasks) counts[task.status]++;
  return { ...counts, total: tasks.length, finished: counts.waiting + counts.running + counts.retrying === 0 };
}

export interface FanoutGridSize {
  /** Cells per row. */
  columns: number;
  /** Cells in all. */
  count: number;
}

/**
 * The cell a key moves to from `index` on a grid of `columns` per row (a grid's keys: arrows, Home and End along the
 * row, Ctrl+Home and Ctrl+End to the first and last cell). Null: the key does not move.
 */
export function fanoutKeyTarget(index: number, key: string, { columns, count }: FanoutGridSize, ctrl = false): number | null {
  if (count <= 0) return null;
  const col = index % columns;
  const row = index - col;
  let next: number;
  switch (key) {
    case 'ArrowRight':
      next = index + 1;
      break;
    case 'ArrowLeft':
      next = index - 1;
      break;
    case 'ArrowDown':
      next = index + columns;
      break;
    case 'ArrowUp':
      next = index - columns;
      break;
    case 'Home':
      next = ctrl ? 0 : row;
      break;
    case 'End':
      next = ctrl ? count - 1 : Math.min(count - 1, row + columns - 1);
      break;
    default:
      return null;
  }
  return next >= 0 && next < count ? next : index;
}

export interface FanoutTipOptions {
  columns: number;
  /** A cell's size and the step from one cell to the next, in px. */
  cell?: number;
  pitch?: number;
  /** The card's width, how far it starts left of its cell and how far below it. */
  width?: number;
  offset?: number;
  gap?: number;
}

/** Where the card of the cell at `index` opens, in px from the grid's top left: under the cell, kept inside the grid's width. */
export function fanoutTipPlace(index: number, { columns, cell = 11, pitch = 14, width = 232, offset = 12, gap = 6 }: FanoutTipOptions): { left: number; top: number } {
  const col = index % columns;
  const row = Math.floor(index / columns);
  const gridWidth = columns * pitch - (pitch - cell);
  return { left: Math.max(0, Math.min(col * pitch - offset, gridWidth - width)), top: row * pitch + cell + gap };
}
