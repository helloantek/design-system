import assert from 'node:assert/strict';
import { test } from 'node:test';
import { experimentBars, experimentLift } from '../src/experiment.ts';

test('experimentBars: the best rate fills 96 % of the track, as Figma draws Running (299, 334.6 and 284.8 of 348 px)', () => {
  assert.deepEqual(
    experimentBars([4.2, 4.7, 4.0]).map((share) => Math.round(share * 348 * 10) / 10),
    [299, 334.6, 284.8],
  );
  assert.deepEqual(experimentBars([0, 0]), [0, 0]);
});

test('experimentLift: the sign of the lift', () => {
  assert.equal(experimentLift('+11.9%'), 'up');
  assert.equal(experimentLift('−4.8%'), 'down');
  assert.equal(experimentLift('-5%'), 'down');
  assert.equal(experimentLift('Base'), 'flat');
  assert.equal(experimentLift(undefined), 'flat');
});
