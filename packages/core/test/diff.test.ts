import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diffLines, diffWords } from '../src/diff.ts';

test('diffLines: unified rows with numbers, removed lines before added ones', () => {
  assert.deepEqual(diffLines('a\nb\nc', 'a\nB\nc\nd'), [
    { type: 'context', oldNumber: 1, newNumber: 1, text: 'a' },
    { type: 'removed', oldNumber: 2, text: 'b' },
    { type: 'added', newNumber: 2, text: 'B' },
    { type: 'context', oldNumber: 3, newNumber: 3, text: 'c' },
    { type: 'added', newNumber: 4, text: 'd' },
  ]);
  assert.deepEqual(diffLines('same', 'same'), [{ type: 'context', oldNumber: 1, newNumber: 1, text: 'same' }]);
});

test('diffWords: the ranges of a line that are not in the other', () => {
  assert.deepEqual(diffWords('const a = 1', 'const a = 2'), [[10, 11]]);
  assert.deepEqual(diffWords('await save(note)', 'await save(note).catch(fail)'), []);
  assert.deepEqual(diffWords('one two three', 'one three'), [[4, 8]]);
});
