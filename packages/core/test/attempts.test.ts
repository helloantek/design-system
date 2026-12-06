import assert from 'node:assert/strict';
import { test } from 'node:test';
import { attemptsFinished, attemptsSettled, bestAttempt, rankAttempts, type AttemptLike } from '../src/attempts.ts';

const A: AttemptLike = { id: 'a', status: 'done', score: 92 };
const B: AttemptLike = { id: 'b', status: 'failed' };
const C: AttemptLike = { id: 'c', status: 'done', score: 78 };
const ids = (list: AttemptLike[]) => list.map((a) => a.id).join('');

test('bestAttempt: the highest score among the finished ones', () => {
  assert.equal(bestAttempt([A, B, C])?.id, 'a');
  assert.equal(bestAttempt([C, { id: 'd', status: 'done', score: 78 }])?.id, 'c', 'the first of equals');
  assert.equal(bestAttempt([{ id: 'r', status: 'running' }, B]), undefined, 'none done yet');
  assert.equal(bestAttempt([{ id: 'r', status: 'running', score: 99 }, C])?.id, 'c', 'a running one does not count');
});

test('attemptsSettled and attemptsFinished', () => {
  const running: AttemptLike = { id: 'r', status: 'running' };
  assert.equal(attemptsSettled([A, B, C]), true);
  assert.equal(attemptsSettled([A, running]), false);
  assert.equal(attemptsSettled([]), false);
  assert.equal(attemptsFinished([A, B, running]), 2);
});

test('rankAttempts: as given while racing; then the pick, by score, failed last', () => {
  const running: AttemptLike = { id: 'r', status: 'running' };
  assert.equal(ids(rankAttempts([A, B, running])), 'abr', 'racing keeps the order');
  assert.equal(ids(rankAttempts([A, B, C], 'a')), 'acb', 'Figma Finished');
  assert.equal(ids(rankAttempts([A, B, C], 'c')), 'cab', 'Figma Switched: your pick leads');
  assert.equal(ids(rankAttempts([B, C, A])), 'acb', 'without a pick, by score');
});
