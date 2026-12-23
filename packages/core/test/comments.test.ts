import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commentsInTab, editsWaiting, insertMention, mentionMatches, mentionMove, mentionOptions, mentionQuery, parseEditCommand } from '../src/comments.ts';

test('mentionQuery: an @ at the start or after a space, up to the caret', () => {
  assert.deepEqual(mentionQuery('@At'), { start: 0, query: 'At' });
  assert.deepEqual(mentionQuery('Can you @Le'), { start: 8, query: 'Le' });
  assert.deepEqual(mentionQuery('Ask @'), { start: 4, query: '' });
  assert.deepEqual(mentionQuery('@Atlas and more', 6), { start: 0, query: 'Atlas' });
});

test('mentionQuery: not an email address, not past a space, not without an @', () => {
  assert.equal(mentionQuery('lena@acme.com'), null);
  assert.equal(mentionQuery('@Atlas please'), null);
  assert.equal(mentionQuery('Rename it'), null);
  assert.equal(mentionQuery(''), null);
});

test('mentionMatches: any word of the name starts with the query', () => {
  assert.ok(mentionMatches('Atlas', 'at'));
  assert.ok(mentionMatches('Lena Lindqvist', 'lin'));
  assert.ok(mentionMatches('Lena Lindqvist', ''));
  assert.ok(!mentionMatches('Lena Lindqvist', 'at'));
});

test('mentionOptions: matches first, then the rest of the thread', () => {
  const people = [{ name: 'Lena Lindqvist' }, { name: 'Atlas' }, { name: 'Theo Brandt' }];
  assert.deepEqual(mentionOptions(people, 'At').map((p) => p.name), ['Atlas', 'Lena Lindqvist', 'Theo Brandt']);
  assert.deepEqual(mentionOptions(people, '').map((p) => p.name), ['Lena Lindqvist', 'Atlas', 'Theo Brandt']);
});

test('insertMention: replaces the @ being typed and puts the caret after a space', () => {
  assert.deepEqual(insertMention('@At', { start: 0, query: 'At' }, 3, 'Atlas'), { text: '@Atlas ', caret: 7 });
  assert.deepEqual(insertMention('Hi @Le what', { start: 3, query: 'Le' }, 6, 'Lena Lindqvist'), { text: 'Hi @Lena Lindqvist what', caret: 19 });
});

test('mentionMove: arrows go round, Home and End jump, other keys do not move', () => {
  assert.equal(mentionMove(2, 0, 'ArrowDown'), 1);
  assert.equal(mentionMove(2, 1, 'ArrowDown'), 0);
  assert.equal(mentionMove(2, 0, 'ArrowUp'), 1);
  assert.equal(mentionMove(3, 1, 'End'), 2);
  assert.equal(mentionMove(3, 2, 'Home'), 0);
  assert.equal(mentionMove(3, 0, 'Enter'), null);
  assert.equal(mentionMove(0, 0, 'ArrowDown'), null);
});

const COMMENTS = [
  { id: 'a', edit: true },
  { id: 'b' },
  { id: 'c', edit: true, status: 'running' as const },
  { id: 'd', edit: true, status: 'applied' as const },
];

test('commentsInTab: all, questions and edits, in the order given', () => {
  assert.deepEqual(commentsInTab(COMMENTS, 'all').map((c) => c.id), ['a', 'b', 'c', 'd']);
  assert.deepEqual(commentsInTab(COMMENTS, 'questions').map((c) => c.id), ['b']);
  assert.deepEqual(commentsInTab(COMMENTS, 'edits').map((c) => c.id), ['a', 'c', 'd']);
});

test('editsWaiting: edits not applied yet', () => {
  assert.equal(editsWaiting(COMMENTS), 2);
  assert.equal(editsWaiting([]), 0);
});

test('parseEditCommand: /edit at the start makes an edit', () => {
  assert.deepEqual(parseEditCommand('/edit Shorten the hero'), { edit: true, text: 'Shorten the hero' });
  assert.deepEqual(parseEditCommand('  /EDIT  x '), { edit: true, text: 'x' });
  assert.deepEqual(parseEditCommand('/editor is broken'), { edit: false, text: '/editor is broken' });
  assert.deepEqual(parseEditCommand(' A question? '), { edit: false, text: 'A question?' });
});
