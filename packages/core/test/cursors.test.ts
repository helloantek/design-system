import assert from 'node:assert/strict';
import { test } from 'node:test';
import { docPending, docSuggestions } from '../src/cursors.ts';

const plan = { kind: 'suggestion' as const, id: 'plan' };
const date = { kind: 'suggestion' as const, id: 'date' };

test('docSuggestions: the suggestions in text and code lines, in reading order', () => {
  const blocks = [
    { text: ['Pulse 2.0 launch ', plan] },
    { text: ['Teams lose 38% of their week.'] },
    {},
    { lines: [['const rollout = {'], ['  everyone: "', date, '",'], ['};']] },
  ];
  assert.deepEqual(docSuggestions(blocks).map((s) => s.id), ['plan', 'date']);
  assert.deepEqual(docSuggestions([]), []);
  assert.deepEqual(docSuggestions([{ text: ['plain', { kind: 'other' }, null] }]), []);
});

test('docPending: suggestions and comments, singular or plural, or nothing', () => {
  assert.equal(docPending(2, 0), '2 suggestions');
  assert.equal(docPending(1, 0), '1 suggestion');
  assert.equal(docPending(0, 1), '1 comment');
  assert.equal(docPending(2, 3), '2 suggestions · 3 comments');
  assert.equal(docPending(0, 0), '');
});
