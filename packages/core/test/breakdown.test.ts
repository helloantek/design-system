import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breakdownLargest, breakdownShares, breakdownStack, breakdownTicks } from '../src/breakdown.ts';

test('breakdownStack: parts as Figma draws Backlog and Canceled (150 px for 100, a 1 px gap under each part)', () => {
  const backlog = breakdownStack(
    [
      { id: 'urgent', value: 3 },
      { id: 'high', value: 6 },
      { id: 'medium', value: 6 },
      { id: 'low', value: 8 },
      { id: 'none', value: 3 },
    ],
    100,
    150,
  );
  // Figma: y 145.5 h3.5, 136.5 h8, 127.5 h8, 115.5 h11, 111 h3.5 (top = 150 - bottom - height).
  assert.deepEqual(backlog.map((p) => [150 - p.bottom - p.height, p.height]), [[145.5, 3.5], [136.5, 8], [127.5, 8], [115.5, 11], [111, 3.5]]);
  const canceled = breakdownStack([{ id: 'urgent', value: 0 }, { id: 'high', value: 1 }, { id: 'medium', value: 3 }, { id: 'low', value: 1 }, { id: 'none', value: 2 }], 100, 150);
  assert.deepEqual(canceled.map((p) => [p.id, 150 - p.bottom - p.height, p.height]), [['high', 148.5, 1], ['medium', 144, 3.5], ['low', 142.5, 1], ['none', 139.5, 2]]);
});

test('breakdownTicks: a round top in five steps', () => {
  assert.deepEqual(breakdownTicks(96), [100, 80, 60, 40, 20, 0]);
  assert.deepEqual(breakdownTicks(0), [5, 4, 3, 2, 1, 0]);
});

test('breakdownShares and breakdownLargest: whole shares adding up to 100, the largest part', () => {
  assert.deepEqual(breakdownShares([18400, 16900, 9800, 7300, 5200]), [32, 29, 17, 13, 9]);
  assert.deepEqual(breakdownShares([52100, 49800, 26300, 19900, 13100]), [32, 31, 16, 12, 8]);
  assert.deepEqual(breakdownShares([0, 0]), [0, 0]);
  assert.equal(breakdownLargest([18400, 16900]), 0);
  assert.equal(breakdownLargest([0, 0]), -1);
});
