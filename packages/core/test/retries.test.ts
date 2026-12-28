import assert from 'node:assert/strict';
import { test } from 'node:test';
import { retryDelay, retryPositions, retryState } from '../src/retries.ts';

test('retryDelay doubles up to its cap', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => retryDelay(n)), [2, 4, 8, 16, 32, 60]);
});

test('retryState follows the last try and the number of tries', () => {
  assert.equal(retryState([], 5), 'waiting');
  assert.equal(retryState([{ status: 'failed' }], 2), 'waiting');
  assert.equal(retryState([{ status: 'failed' }, { status: 'running' }], 2), 'running');
  assert.equal(retryState([{ status: 'failed' }, { status: 'success' }], 2), 'recovered');
  assert.equal(retryState([{ status: 'failed' }, { status: 'failed' }], 2), 'failed');
});

test('retryPositions spreads the tries, wider for longer waits', () => {
  assert.deepEqual(retryPositions(5).map((p) => Math.round(p * 22)), [0, 4, 9, 15, 22]);
  assert.deepEqual(retryPositions(1), [0]);
});
