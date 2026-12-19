import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateRangeComparison, dateRangeDays, dateRangePick, dateRangePreset, dateRangePresetOf, formatDateRange } from '../src/date-range.ts';

// Figma's sample: today is Saturday, Nov 21, 2026.
const today = new Date(2026, 10, 21);
const d = (m: number, day: number, y = 2026) => new Date(y, m - 1, day);

test('dateRangePreset: Last 30 days ends today and is 30 days long (Oct 23 – Nov 21)', () => {
  const range = dateRangePreset('last-30', today)!;
  assert.deepEqual(range, { from: d(10, 23), to: d(11, 21) });
  assert.equal(dateRangeDays(range), 30);
});

test('dateRangePreset: months, quarters and the year', () => {
  assert.deepEqual(dateRangePreset('this-month', today), { from: d(11, 1), to: d(11, 21) });
  assert.deepEqual(dateRangePreset('last-month', today), { from: d(10, 1), to: d(10, 31) });
  assert.deepEqual(dateRangePreset('this-quarter', today), { from: d(10, 1), to: d(11, 21) });
  assert.deepEqual(dateRangePreset('year-to-date', today), { from: d(1, 1), to: d(11, 21) });
  assert.deepEqual(dateRangePreset('yesterday', today), { from: d(11, 20), to: d(11, 20) });
  assert.equal(dateRangePreset('custom', today), null);
});

test('dateRangePresetOf: a range that matches a preset names it, anything else is custom', () => {
  assert.equal(dateRangePresetOf({ from: d(10, 23), to: d(11, 21) }, today), 'last-30');
  assert.equal(dateRangePresetOf({ from: d(10, 23), to: d(11, 20) }, today), 'custom');
  assert.equal(dateRangePresetOf({ from: d(10, 23) }, today), 'custom');
});

test('dateRangeComparison: the previous period is as long and ends the day before; the previous year shifts a year', () => {
  const range = { from: d(10, 23), to: d(11, 21) };
  assert.deepEqual(dateRangeComparison(range, 'previous-period'), { from: d(9, 23), to: d(10, 22) });
  assert.deepEqual(dateRangeComparison(range, 'previous-year'), { from: d(10, 23, 2025), to: d(11, 21, 2025) });
  assert.equal(dateRangeComparison(range, 'off'), null);
  assert.equal(dateRangeComparison({ from: d(10, 23) }, 'previous-period'), null);
});

test('dateRangePick: start, end, and a day before the start starts again', () => {
  let range = dateRangePick({}, d(10, 23));
  assert.deepEqual(range, { from: d(10, 23), to: undefined });
  range = dateRangePick(range, d(11, 21));
  assert.deepEqual(range, { from: d(10, 23), to: d(11, 21) });
  assert.deepEqual(dateRangePick(range, d(10, 1)), { from: d(10, 1), to: undefined });
  assert.deepEqual(dateRangePick({ from: d(10, 23) }, d(10, 1)), { from: d(10, 1), to: undefined });
});

test('formatDateRange: as the trigger and the footer write it', () => {
  assert.equal(formatDateRange({ from: d(10, 23), to: d(11, 21) }), 'Oct 23 – Nov 21, 2026');
  assert.equal(formatDateRange({ from: d(9, 23), to: d(10, 22) }, { year: false }), 'Sep 23 – Oct 22');
  assert.equal(formatDateRange({ from: d(12, 30, 2025), to: d(1, 5) }), 'Dec 30, 2025 – Jan 5, 2026');
  assert.equal(formatDateRange({ from: d(11, 21), to: d(11, 21) }), 'Nov 21, 2026');
  assert.equal(formatDateRange({ from: d(10, 23) }), 'Oct 23 – …');
  assert.equal(formatDateRange({}), '');
});
