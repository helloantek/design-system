import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatRunCost, promptLines, promptMissing, tokensPerSecond } from '../src/index.ts';

test('promptLines: words and variables, line by line', () => {
  assert.deepEqual(promptLines('Reply in {language}.\n{message}\n'), [['Reply in ', { name: 'language' }, '.'], [{ name: 'message' }], []]);
});

test('promptMissing: the variables without a value, spaces alone do not count', () => {
  assert.deepEqual(promptMissing(['a', 'b', 'c'], { a: 'x', b: '  ' }), ['b', 'c']);
});

test('tokensPerSecond and formatRunCost', () => {
  assert.equal(tokensPerSecond(61, 2.4), 25);
  assert.equal(tokensPerSecond(undefined, 2.4), undefined);
  assert.equal(tokensPerSecond(5, 0), undefined);
  assert.deepEqual([0.002, 0.25, 1.2].map((c) => formatRunCost(c)), ['$0.002', '$0.25', '$1.20']);
});
