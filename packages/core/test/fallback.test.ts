import assert from 'node:assert/strict';
import { test } from 'node:test';
import { curvePath, fallbackMarks, fallbackOutcome, formatFallbackCost, formatFallbackTime } from '../src/fallback.ts';

test('fallbackOutcome: trying the nth model, answered by one, or failed by all', () => {
  const trying = fallbackOutcome([
    { status: 'failed', time: 1.6, cost: 0 },
    { status: 'failed', time: 5, cost: 0.0006 },
    { status: 'trying', time: 0.3 },
    { status: 'waiting' },
  ]);
  assert.deepEqual(trying, { state: 'trying', index: 3, time: 6.9, cost: 0.0006, failed: 2 });
  assert.equal(fallbackOutcome([{ status: 'answered', time: 1.4 }, { status: 'waiting' }]).state, 'answered');
  assert.equal(fallbackOutcome([{ status: 'failed' }, { status: 'failed' }]).state, 'failed');
});

test('fallbackMarks fills marks against the time-out, at least one once started', () => {
  assert.deepEqual([fallbackMarks(1.6, 5), fallbackMarks(5, 5), fallbackMarks(0.3, 5), fallbackMarks(1.9, 5), fallbackMarks(undefined, 5), fallbackMarks(9, 5)], [8, 24, 1, 9, 0, 24]);
});

test('curvePath bends halfway; costs and times read as drawn', () => {
  assert.equal(curvePath(166, 184, 209, 42), 'M166,184C187.5,184,187.5,42,209,42');
  assert.deepEqual([formatFallbackCost(0), formatFallbackCost(0.0006), formatFallbackTime(12.4), formatFallbackTime(5)], ['$0', '$0.0006', '12.4s', '5.0s']);
});
