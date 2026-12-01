import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addMonths, calendarKeyTarget, calendarWeekdays, calendarWeeks, isoDay } from '../src/calendar.ts';

test('calendarWeeks: six weeks from the week start; March 2026 starts on Sunday', () => {
  const weeks = calendarWeeks(new Date(2026, 2, 1));
  assert.equal(weeks.length, 6);
  assert.equal(isoDay(weeks[0][0]), '2026-03-01');
  assert.equal(isoDay(weeks[5][6]), '2026-04-11');
  assert.equal(isoDay(calendarWeeks(new Date(2026, 2, 1), 1)[0][0]), '2026-02-23', 'Monday first: the week of 1 March starts on 23 February');
});

test('addMonths keeps the day inside the month', () => {
  assert.equal(isoDay(addMonths(new Date(2026, 0, 31), 1)), '2026-02-28');
  assert.equal(isoDay(addMonths(new Date(2026, 2, 17), -12)), '2025-03-17');
});

test('calendarKeyTarget: days, weeks, week ends, months and years', () => {
  const d = new Date(2026, 2, 18); // a Wednesday
  const at = (key: string, shift = false, start = 0) => isoDay(calendarKeyTarget(key, d, shift, start)!);
  assert.equal(at('ArrowLeft'), '2026-03-17');
  assert.equal(at('ArrowDown'), '2026-03-25');
  assert.equal(at('Home'), '2026-03-15');
  assert.equal(at('End'), '2026-03-21');
  assert.equal(at('Home', false, 1), '2026-03-16', 'Monday first');
  assert.equal(at('PageDown'), '2026-04-18');
  assert.equal(at('PageUp', true), '2025-03-18');
  assert.equal(calendarKeyTarget('a', d, false), undefined);
});

test('calendarWeekdays: two letters and the full name, from the week start', () => {
  assert.deepEqual(calendarWeekdays('en-US')[0], { short: 'Su', long: 'Sunday' });
  assert.equal(calendarWeekdays('en-US', 1)[0].long, 'Monday');
});
