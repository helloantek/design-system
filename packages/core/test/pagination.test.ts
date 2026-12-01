import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paginationRange } from '../src/pagination.ts';

test('paginationRange: Figma sample, ends, single-page gaps and wider counts', () => {
  assert.deepEqual(paginationRange(2, 12), [1, 2, 3, 'ellipsis', 12], 'page 2 of 12 → 1 2 3 … 12');
  assert.deepEqual(paginationRange(6, 12), [1, 'ellipsis', 5, 6, 7, 'ellipsis', 12]);
  assert.deepEqual(paginationRange(3, 12), [1, 2, 3, 4, 'ellipsis', 12], 'a one-page gap shows the page');
  assert.deepEqual(paginationRange(12, 12), [1, 'ellipsis', 11, 12]);
  assert.deepEqual(paginationRange(1, 1), [1]);
  assert.deepEqual(paginationRange(10, 20, 2, 2), [1, 2, 'ellipsis', 8, 9, 10, 11, 12, 'ellipsis', 19, 20]);
});
