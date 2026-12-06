import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fanoutCounts, fanoutKeyTarget, fanoutTipPlace } from '../src/fanout.ts';

test('fanoutCounts: each status, and finished once nothing waits, runs or retries', () => {
  assert.deepEqual(fanoutCounts([{ status: 'done' }, { status: 'failed' }, { status: 'retrying' }, { status: 'waiting' }]), {
    done: 1,
    running: 0,
    retrying: 1,
    failed: 1,
    waiting: 1,
    total: 4,
    finished: false,
  });
  assert.equal(fanoutCounts([{ status: 'done' }, { status: 'failed' }]).finished, true);
  assert.equal(fanoutCounts([]).finished, true);
});

test('fanoutKeyTarget: arrows, Home and End on a grid, stopping at its edges', () => {
  const size = { columns: 40, count: 90 };
  assert.equal(fanoutKeyTarget(57, 'ArrowRight', size), 58);
  assert.equal(fanoutKeyTarget(57, 'ArrowDown', size), 57);
  assert.equal(fanoutKeyTarget(17, 'ArrowDown', size), 57);
  assert.equal(fanoutKeyTarget(17, 'ArrowUp', size), 17);
  assert.equal(fanoutKeyTarget(0, 'ArrowLeft', size), 0);
  assert.equal(fanoutKeyTarget(57, 'Home', size), 40);
  assert.equal(fanoutKeyTarget(57, 'End', size), 79);
  assert.equal(fanoutKeyTarget(81, 'End', size), 89);
  assert.equal(fanoutKeyTarget(57, 'Home', size, true), 0);
  assert.equal(fanoutKeyTarget(5, 'End', size, true), 89);
  assert.equal(fanoutKeyTarget(5, 'Enter', size), null);
});

test('fanoutTipPlace: under the cell, 12 px to its left, inside the grid', () => {
  assert.deepEqual(fanoutTipPlace(57, { columns: 40 }), { left: 226, top: 31 });
  assert.deepEqual(fanoutTipPlace(0, { columns: 40 }), { left: 0, top: 17 });
  assert.deepEqual(fanoutTipPlace(39, { columns: 40 }), { left: 325, top: 17 });
});
