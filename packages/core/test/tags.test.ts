import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addTags, looksLikeEmail, splitTags, tagIndex } from '../src/tags.ts';

test('splitTags: a pasted list splits at commas, spaces and new lines', () => {
  assert.deepEqual(splitTags('ana@acme.com, lea@acme.com\nomar@acme.com  kim@acme.com;'), ['ana@acme.com', 'lea@acme.com', 'omar@acme.com', 'kim@acme.com']);
  assert.deepEqual(splitTags(' , \n'), []);
});

test('addTags: new values go to the end; a duplicate points at the chip already there', () => {
  const added = addTags(['maya@acme.com', 'jonas@acme.com'], 'JONAS@acme.com, ana@acme.com');
  assert.deepEqual(added.values, ['maya@acme.com', 'jonas@acme.com', 'ana@acme.com']);
  assert.deepEqual(added.duplicates, [{ value: 'JONAS@acme.com', index: 1 }]);
  assert.deepEqual(added.overflow, []);
});

test('addTags: a value twice in one paste lands once', () => {
  const added = addTags([], 'a b a');
  assert.deepEqual(added.values, ['a', 'b']);
  assert.deepEqual(added.duplicates, [{ value: 'a', index: 0 }]);
});

test('addTags: the limit leaves the rest out', () => {
  const added = addTags(['a', 'b'], 'c d e', 3);
  assert.deepEqual(added.values, ['a', 'b', 'c']);
  assert.deepEqual(added.overflow, ['d', 'e']);
});

test('tagIndex and looksLikeEmail', () => {
  assert.equal(tagIndex(['Onboarding', 'Q4'], 'onboarding'), 0);
  assert.equal(tagIndex(['Onboarding'], 'Q4'), -1);
  assert.equal(looksLikeEmail('jonas@acme.com'), true);
  assert.equal(looksLikeEmail('jonas@acme'), false);
  assert.equal(looksLikeEmail('jonas acme.com'), false);
});
