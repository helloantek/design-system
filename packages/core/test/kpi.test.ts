import assert from 'node:assert/strict';
import { test } from 'node:test';
import { kpiArea, kpiDayAt, kpiDays, kpiLine, kpiTicks } from '../src/kpi.ts';

test('kpiLine: points spread over the plot, control points halfway, as Figma draws Organic search', () => {
  const d = kpiLine([4200, 4700, 3900], 6000, 358, 114);
  assert.equal(d, 'M0,34.2C89.5,34.2 89.5,24.7 179,24.7C268.5,24.7 268.5,39.9 358,39.9');
  assert.equal(kpiLine([], 6000), '');
});

test('kpiArea: the line closed down to the axis', () => {
  assert.match(kpiArea([4900, 3600], 6000, 358, 114), /^M0,20\.9C179,20\.9 179,45\.6 358,45\.6L358,114L0,114Z$/);
});

test('kpiTicks, kpiDays and kpiDayAt: top, middle and 0; first, middle and last day; the nearest day', () => {
  assert.deepEqual(kpiTicks(6000), [6000, 3000, 0]);
  assert.deepEqual(kpiDays(['Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9']), ['Mar 3', 'Mar 6', 'Mar 9']);
  assert.equal(kpiDayAt(0.66, 7), 4);
  assert.equal(kpiDayAt(1.2, 7), 6);
});
