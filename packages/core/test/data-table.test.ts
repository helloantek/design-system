import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cellCount, cellRange, historyPush, historyRedo, historyStart, historyUndo, inCellRange, moveCell, nextSort, parseDateCell, parseTsv, pasteCells, sortRows, toTsv } from '../src/data-table.ts';

test('cellRange: any two corners make the same range; inCellRange and cellCount', () => {
  const r = cellRange({ row: 3, col: 1 }, { row: 1, col: 1 });
  assert.deepEqual(r, { top: 1, left: 1, bottom: 3, right: 1 });
  assert.equal(cellCount(r), 3);
  assert.ok(inCellRange(r, 2, 1));
  assert.ok(!inCellRange(r, 2, 2));
  assert.ok(!inCellRange(null, 0, 0));
});

test('moveCell: arrows stay inside, Ctrl jumps to the edge, Tab wraps to the next row and stops at the end', () => {
  assert.deepEqual(moveCell({ row: 0, col: 0 }, 'ArrowUp', 5, 4), { row: 0, col: 0 });
  assert.deepEqual(moveCell({ row: 0, col: 0 }, 'ArrowDown', 5, 4), { row: 1, col: 0 });
  assert.deepEqual(moveCell({ row: 2, col: 1 }, 'ArrowRight', 5, 4, { ctrl: true }), { row: 2, col: 3 });
  assert.deepEqual(moveCell({ row: 2, col: 1 }, 'End', 5, 4, { ctrl: true }), { row: 4, col: 3 });
  assert.deepEqual(moveCell({ row: 1, col: 3 }, 'Tab', 5, 4), { row: 2, col: 0 });
  assert.deepEqual(moveCell({ row: 1, col: 0 }, 'Tab', 5, 4, { shift: true }), { row: 0, col: 3 });
  assert.equal(moveCell({ row: 4, col: 3 }, 'Tab', 5, 4), null);
  assert.equal(moveCell({ row: 0, col: 0 }, 'a', 5, 4), null);
});

test('sortRows: dates as ISO text, numbers by value, empty last, stable; nextSort cycles', () => {
  const rows = [{ v: '2026-03-12' }, { v: '2026-01-04' }, { v: '' }, { v: '2026-08-21' }];
  assert.deepEqual(sortRows(rows, (r) => r.v, 'ascending').map((r) => r.v), ['2026-01-04', '2026-03-12', '2026-08-21', '']);
  assert.deepEqual(sortRows(rows, (r) => r.v, 'descending').map((r) => r.v), ['2026-08-21', '2026-03-12', '2026-01-04', '']);
  assert.deepEqual(sortRows([{ v: '10' }, { v: '9' }], (r) => r.v, 'ascending').map((r) => r.v), ['9', '10']);
  assert.equal(nextSort(null), 'ascending');
  assert.equal(nextSort('ascending'), 'descending');
  assert.equal(nextSort('descending'), null);
});

test('toTsv and parseTsv round-trip; pasteCells fills from the corner or repeats one value over the range', () => {
  const text = toTsv([['Code', 'github.com'], ['Docs', 'notion.so']]);
  assert.equal(text, 'Code\tgithub.com\nDocs\tnotion.so');
  assert.deepEqual(parseTsv(`${text}\n`), [['Code', 'github.com'], ['Docs', 'notion.so']]);
  const block = pasteCells({ top: 3, left: 2, bottom: 3, right: 2 }, [['a', 'b'], ['c', 'd']], 5, 4);
  assert.deepEqual(block.cells.map((c) => [c.row, c.col, c.value]), [[3, 2, 'a'], [3, 3, 'b'], [4, 2, 'c'], [4, 3, 'd']]);
  const clipped = pasteCells({ top: 4, left: 3, bottom: 4, right: 3 }, [['a', 'b'], ['c', 'd']], 5, 4);
  assert.deepEqual(clipped.cells.map((c) => c.value), ['a']);
  assert.deepEqual(clipped.range, { top: 4, left: 3, bottom: 4, right: 3 });
  const fill = pasteCells({ top: 0, left: 1, bottom: 2, right: 1 }, [['Chat']], 5, 4);
  assert.deepEqual(fill.cells.map((c) => [c.row, c.value]), [[0, 'Chat'], [1, 'Chat'], [2, 'Chat']]);
});

test('history: undo and redo walk the states; a new state clears the redo side', () => {
  let h = historyStart('a');
  h = historyPush(h, 'b');
  h = historyPush(h, 'c');
  h = historyUndo(h);
  assert.equal(h.present, 'b');
  h = historyRedo(h);
  assert.equal(h.present, 'c');
  h = historyUndo(historyUndo(h));
  assert.equal(h.present, 'a');
  assert.equal(historyUndo(h), h);
  h = historyPush(h, 'z');
  assert.deepEqual(h.future, []);
  assert.equal(historyRedo(h), h);
});

test('parseDateCell: reads dates the way the format writes them', () => {
  const dmy = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
  const us = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const noYear = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  // An edit opened and closed without a change keeps the value (report: 12.03.2026 became 2026-12-03).
  assert.equal(parseDateCell('12.03.2026', dmy, '2026-03-12'), '2026-03-12');
  assert.equal(parseDateCell('Mar 12', noYear, '2024-03-12'), '2024-03-12');
  // Typed or pasted text follows the format's order, not the browser's month-first reading.
  assert.equal(parseDateCell('12.03.2026', dmy), '2026-03-12');
  assert.equal(parseDateCell('05.04.2026', dmy, '2026-03-12'), '2026-04-05');
  assert.equal(parseDateCell('5.4.26', dmy), '2026-04-05');
  assert.equal(parseDateCell('2026-04-05', dmy), '2026-04-05');
  assert.equal(parseDateCell('Mar 12, 2026', us), '2026-03-12');
  assert.equal(parseDateCell('3/12/2026', us), '2026-03-12');
  assert.equal(parseDateCell(' Apr 5, 2026 ', us, '2026-03-12'), '2026-04-05');
  assert.equal(parseDateCell('31.02.2026', dmy), null);
  assert.equal(parseDateCell('not a date', dmy), null);
  assert.equal(parseDateCell('', dmy), null);
});
