import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  aiColumnAdvance,
  aiColumnProgress,
  aiColumnRetry,
  aiColumnRunning,
  aiColumnStart,
  aiColumnStop,
  extractedFieldState,
  extractionProgress,
  findPhrase,
  formatConfidence,
  isUnsure,
  placeholderWidth,
  sentenceSegments,
} from '../src/index.ts';

test('formatConfidence and isUnsure: whole percent, unsure below 90%', () => {
  assert.equal(formatConfidence(0.976), '98%');
  assert.equal(formatConfidence(1.2), '100%');
  assert.equal(isUnsure(0.88), true);
  assert.equal(isUnsure(0.9), false);
});

test('extractedFieldState: pending, read, conflict, picked, edited', () => {
  assert.equal(extractedFieldState({}), 'pending');
  assert.equal(extractedFieldState({ value: 'x' }), 'read');
  assert.equal(extractedFieldState({ readings: [1, 2] }), 'conflict');
  assert.equal(extractedFieldState({ readings: [1, 2], picked: 0, value: 'x' }), 'picked');
  assert.equal(extractedFieldState({ value: 'x', edited: true, readings: [1, 2] }), 'edited');
});

test('extractionProgress: ready once every field is read and no conflict is left', () => {
  assert.deepEqual(extractionProgress([{ value: 'a' }, {}]), { total: 2, read: 1, conflicts: 0, ready: false });
  assert.deepEqual(extractionProgress([{ value: 'a' }, { readings: [1, 2] }]), { total: 2, read: 2, conflicts: 1, ready: false });
  assert.deepEqual(extractionProgress([{ value: 'a' }, { readings: [1, 2], picked: 1 }]), { total: 2, read: 2, conflicts: 0, ready: true });
  assert.deepEqual([0, 1, 2, 3].map(placeholderWidth), [120, 72, 96, 120]);
});

test('aiColumn: fills from the top, Stop clears the queue, Retry queues a failed cell', () => {
  let s = aiColumnStart(4);
  assert.deepEqual(s, ['filling', 'queued', 'queued', 'queued']);
  assert.equal(aiColumnRunning(s), true);
  s = aiColumnAdvance(s, 0, 'done');
  s = aiColumnAdvance(s, 1, 'failed');
  assert.deepEqual(s, ['done', 'failed', 'filling', 'queued']);
  assert.deepEqual(aiColumnProgress(s), { done: 1, failed: 1, total: 4, text: '1 of 4 · 1 failed', share: 0.25 });
  assert.deepEqual(aiColumnStop(s), ['done', 'failed', 'filling', 'empty']);
  assert.deepEqual(aiColumnRetry(s, 1), ['done', 'queued', 'filling', 'queued']);
  assert.deepEqual(aiColumnRetry(['done', 'failed'], 1), ['done', 'filling']);
  assert.equal(aiColumnRunning(['done', 'failed', 'empty']), false);
});

test('sentenceSegments: the words of each condition, in order, the rest plain', () => {
  const s = 'Deals over $10k owned by me that are hot';
  const segs = sentenceSegments(s, [
    { id: 'owner', from: findPhrase(s, 'owned by me') },
    { id: 'amount', from: findPhrase(s, 'over $10k') },
    { id: 'none', from: findPhrase(s, 'nope') },
  ]);
  assert.deepEqual(segs, [{ text: 'Deals ' }, { text: 'over $10k', condition: 'amount' }, { text: ' ' }, { text: 'owned by me', condition: 'owner' }, { text: ' that are hot' }]);
  assert.deepEqual(sentenceSegments('', []), [{ text: '' }]);
});

