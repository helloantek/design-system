import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatCount } from '../src/runs.ts';
import { noticePosition, noticesBehind, setupProgress, toggleReaction } from '../src/people.ts';

test('toggleReaction: pressing adds yours, pressing again takes it back', () => {
  const start = [
    { id: 'like', count: 24 },
    { id: 'repost', count: 3, pressed: true },
  ];
  const liked = toggleReaction(start, 'like');
  assert.deepEqual(liked[0], { id: 'like', count: 25, pressed: true });
  assert.equal(liked[1], start[1]);
  assert.deepEqual(toggleReaction(liked, 'like')[0], { id: 'like', count: 24, pressed: false });
  assert.deepEqual(toggleReaction(start, 'repost')[1], { id: 'repost', count: 2, pressed: false });
});

test('toggleReaction: an unknown id changes nothing; a count never goes below 0', () => {
  assert.deepEqual(toggleReaction([{ id: 'a', count: 1 }], 'b'), [{ id: 'a', count: 1 }]);
  assert.equal(toggleReaction([{ id: 'a', count: 0, pressed: true }], 'a')[0].count, 0);
});

test('formatCount: the compact counts of the Reaction Bar', () => {
  assert.equal(formatCount(1200), '1.2k');
  assert.equal(formatCount(86), '86');
});

test('noticePosition: the front notice of the batch', () => {
  assert.deepEqual(noticePosition(3, 3), { index: 1, total: 3 });
  assert.deepEqual(noticePosition(3, 2), { index: 2, total: 3 });
  assert.deepEqual(noticePosition(3, 1), { index: 3, total: 3 });
  assert.equal(noticePosition(1, 1), null);
  assert.equal(noticePosition(3, 0), null);
});

test('noticesBehind: one card per notice waiting, at most two', () => {
  assert.deepEqual([0, 1, 2, 3, 7].map(noticesBehind), [0, 0, 1, 2, 2]);
});

test('setupProgress: clamps the step and is done at the last one', () => {
  assert.deepEqual(setupProgress(3, 5), { step: 3, total: 5, done: false });
  assert.deepEqual(setupProgress(5, 5), { step: 5, total: 5, done: true });
  assert.deepEqual(setupProgress(9, 5), { step: 5, total: 5, done: true });
  assert.deepEqual(setupProgress(-1, 0), { step: 0, total: 1, done: false });
});
