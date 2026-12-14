import assert from 'node:assert/strict';
import { test } from 'node:test';
import { usageAverage, usageDays, usageShare, usageTone } from '../src/usage.ts';

test('usageShare and usageTone: the share used, near from 80 %, over past the limit (seats at it), unlimited is fine', () => {
  assert.equal(usageShare(7420, 10000), 74);
  assert.equal(usageShare(11240, 10000), 112);
  assert.equal(usageShare(12, null), 0);
  assert.equal(usageTone(7420, 10000), 'ok');
  assert.equal(usageTone(9610, 10000), 'near');
  assert.equal(usageTone(11240, 10000), 'over');
  assert.equal(usageTone(8, 10), 'near');
  assert.equal(usageTone(10, 10), 'over');
  assert.equal(usageTone(12, null), 'ok');
});

test('usageDays: the busiest day is 32 px, peaks from 85 % of it, stubs for days without use and days to come', () => {
  const days = usageDays([252, 445, 240, 461, 0, null], 32);
  assert.deepEqual(
    days.map((d) => d.height),
    [17.5, 30.9, 16.7, 32, 2, 2],
  );
  assert.deepEqual(
    days.map((d) => d.peak),
    [false, true, false, true, false, false],
  );
  assert.deepEqual(
    days.map((d) => d.future),
    [false, false, false, false, false, true],
  );
});

test('usageAverage: over the days so far', () => {
  assert.equal(usageAverage([300, 400, null, null]), 350);
  assert.equal(usageAverage([null, null]), 0);
});
