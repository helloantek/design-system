// Data Table (Sort UI 2.0 Patterns, 6462:7476): a small table that works like a spreadsheet. Ranges of cells, moving
// with the keys, sorting, copy and paste as tab-separated text, and undo / redo of the values.

/** A cell: its row and column index (data columns only, the tick column not counted). */
export interface CellPos {
  row: number;
  col: number;
}

/** A rectangle of cells, inclusive on both ends. */
export interface CellRange {
  top: number;
  left: number;
  bottom: number;
  right: number;
}

/** The range between the cell a selection started at and the one it reaches now. */
export function cellRange(anchor: CellPos, focus: CellPos = anchor): CellRange {
  return {
    top: Math.min(anchor.row, focus.row),
    left: Math.min(anchor.col, focus.col),
    bottom: Math.max(anchor.row, focus.row),
    right: Math.max(anchor.col, focus.col),
  };
}

/** Whether a cell lies in a range. */
export function inCellRange(range: CellRange | null | undefined, row: number, col: number) {
  return !!range && row >= range.top && row <= range.bottom && col >= range.left && col <= range.right;
}

/** How many cells a range holds. */
export function cellCount(range: CellRange) {
  return (range.bottom - range.top + 1) * (range.right - range.left + 1);
}

/**
 * The cell a key moves to (Arrow keys, Home / End within the row, Ctrl+Home / Ctrl+End to the corners, Tab and
 * Shift+Tab along the row and on to the next or previous one), kept inside `rows` × `cols`. `null` for other keys.
 */
export function moveCell(pos: CellPos, key: string, rows: number, cols: number, { ctrl = false, shift = false } = {}): CellPos | null {
  const clamp = (row: number, col: number) => ({ row: Math.max(0, Math.min(rows - 1, row)), col: Math.max(0, Math.min(cols - 1, col)) });
  switch (key) {
    case 'ArrowUp':
      return clamp(ctrl ? 0 : pos.row - 1, pos.col);
    case 'ArrowDown':
      return clamp(ctrl ? rows - 1 : pos.row + 1, pos.col);
    case 'ArrowLeft':
      return clamp(pos.row, ctrl ? 0 : pos.col - 1);
    case 'ArrowRight':
      return clamp(pos.row, ctrl ? cols - 1 : pos.col + 1);
    case 'Home':
      return clamp(ctrl ? 0 : pos.row, 0);
    case 'End':
      return clamp(ctrl ? rows - 1 : pos.row, cols - 1);
    case 'Tab': {
      const step = shift ? -1 : 1;
      let col = pos.col + step;
      let row = pos.row;
      if (col >= cols) [row, col] = [row + 1, 0];
      if (col < 0) [row, col] = [row - 1, cols - 1];
      return row < 0 || row >= rows ? null : { row, col };
    }
    default:
      return null;
  }
}

export type SortDirection = 'ascending' | 'descending';

/**
 * The rows sorted by one value, as text compared with numbers in mind ("9" before "10"); empty values go last either
 * way. A stable sort: equal values keep their order.
 */
export function sortRows<T>(rows: readonly T[], value: (row: T) => string, direction: SortDirection): T[] {
  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
  return rows
    .map((row, i) => ({ row, i, v: value(row) }))
    .sort((a, b) => {
      if (!a.v !== !b.v) return a.v ? -1 : 1;
      const c = collator.compare(a.v, b.v);
      return (direction === 'ascending' ? c : -c) || a.i - b.i;
    })
    .map((x) => x.row);
}

/** The next direction when a column header is pressed: ascending, then descending, then not sorted. */
export function nextSort(current: SortDirection | null | undefined): SortDirection | null {
  return current === 'ascending' ? 'descending' : current === 'descending' ? null : 'ascending';
}

/** Cells as the clipboard holds them: a tab between cells, a line break between rows. */
export function toTsv(values: readonly (readonly string[])[]) {
  return values.map((row) => row.map((v) => v.replace(/[\t\n\r]+/g, ' ')).join('\t')).join('\n');
}

/** Clipboard text back into rows of cells (a trailing line break is dropped). */
export function parseTsv(text: string): string[][] {
  const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
  return lines.map((line) => line.split('\t'));
}

/**
 * Where pasted cells land: from the range's top-left cell, as many as were copied; a single copied value fills the
 * whole range. Cells past the table's edge are dropped. Returns the cells to write and the range they cover.
 */
export function pasteCells(range: CellRange, grid: readonly (readonly string[])[], rows: number, cols: number) {
  const out: { row: number; col: number; value: string }[] = [];
  const single = grid.length === 1 && grid[0].length === 1;
  const height = single ? range.bottom - range.top + 1 : grid.length;
  const width = single ? range.right - range.left + 1 : Math.max(...grid.map((r) => r.length));
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const row = range.top + r;
      const col = range.left + c;
      const value = single ? grid[0][0] : grid[r]?.[c];
      if (row < rows && col < cols && value !== undefined) out.push({ row, col, value });
    }
  }
  const bottom = Math.min(rows - 1, range.top + height - 1);
  const right = Math.min(cols - 1, range.left + width - 1);
  return { cells: out, range: { top: range.top, left: range.left, bottom, right } };
}

/** Undo history: the states before the current one (latest last) and those undone (latest last). */
export interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

export function historyStart<T>(present: T): History<T> {
  return { past: [], present, future: [] };
}

/** A new state; it clears what was undone. At most `limit` steps are kept. */
export function historyPush<T>(h: History<T>, present: T, limit = 100): History<T> {
  return { past: [...h.past, h.present].slice(-limit), present, future: [] };
}

export function historyUndo<T>(h: History<T>): History<T> {
  if (!h.past.length) return h;
  return { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [...h.future, h.present] };
}

export function historyRedo<T>(h: History<T>): History<T> {
  if (!h.future.length) return h;
  return { past: [...h.past, h.present], present: h.future[h.future.length - 1], future: h.future.slice(0, -1) };
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const isoOf = (y: number, m: number, d: number) => {
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};
const same = (a: string, b: string) => a.replace(/\s+/g, ' ').trim().toLowerCase() === b.replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * Typed or pasted text of a date cell back into an ISO day ("2026-03-12"), read the way `format` writes dates, so
 * "12.03.2026" from a day-first format stays 12 March. Text that `format` writes for `current` keeps `current` (an edit
 * opened and closed without a change). `null` when the text does not read as a date.
 */
export function parseDateCell(text: string, format: (iso: string) => string, current?: string): string | null {
  const t = text.trim();
  if (!t) return null;
  if (current && ISO_DAY.test(current) && same(format(current), t)) return current;
  if (ISO_DAY.test(t)) return isoOf(+t.slice(0, 4), +t.slice(5, 7), +t.slice(8, 10));
  const native = new Date(t);
  const nativeIso = Number.isNaN(native.getTime()) ? null : isoOf(native.getFullYear(), native.getMonth() + 1, native.getDate());
  const numbers = t.match(/\d+/g)?.map(Number) ?? [];
  if (numbers.length !== 3) return nativeIso;
  // The order of day, month and year in `format`, read from a day whose parts all differ (22 November 2033).
  const sample = format('2033-11-22').match(/\d+/g)?.map(Number) ?? [];
  const order = sample.length === 3 && [2033, 33].some((y) => sample.includes(y)) && sample.includes(11) && sample.includes(22)
    ? sample.map((n) => (n === 22 ? 'd' : n === 11 ? 'm' : 'y'))
    : null;
  const read = (o: string[]) => {
    const part = (k: string) => numbers[o.indexOf(k)]!;
    const y = part('y');
    return isoOf(y < 100 ? 2000 + y : y, part('m'), part('d'));
  };
  const orders = [order, ['y', 'm', 'd'], ['d', 'm', 'y'], ['m', 'd', 'y']].filter((o): o is string[] => !!o);
  // The reading that `format` writes back as the same text wins; else the format's own order; else the browser's.
  for (const o of orders) {
    const iso = read(o);
    if (iso && same(format(iso), t)) return iso;
  }
  if (nativeIso && same(format(nativeIso), t)) return nativeIso;
  return (order && read(order)) ?? nativeIso;
}
