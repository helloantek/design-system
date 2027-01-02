import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conversationGroups, conversationMatches, editChanged, titlePieces, undoSecondsLeft, variantsReady } from '../src/index.ts';

const chats = [
  { id: 'a', title: 'Release notes', group: 'Today' },
  { id: 'b', title: 'Q1 budget plan', group: 'Today', pinned: true },
  { id: 'c', title: 'Trip to Lisbon', group: 'Yesterday' },
  { id: 'd', title: 'Budget review notes', group: 'Today' },
  { id: 'e', title: 'Café menu' },
];

test('conversationGroups: pinned first, then groups in the order they appear', () => {
  const groups = conversationGroups(chats);
  assert.deepEqual(
    groups.map((g) => [g.label, g.chats.map((c) => c.id)]),
    [
      ['Pinned', ['b']],
      ['Today', ['a', 'd']],
      ['Yesterday', ['c']],
      ['Earlier', ['e']],
    ],
  );
  assert.equal(conversationGroups([{ id: 'x', title: 'x', group: 'Pinned' }], 'Pinned')[0].label, 'Pinned', 'a group named like the pinned heading still groups');
});

test('conversationMatches: every word, case and accents ignored', () => {
  assert.deepEqual(conversationMatches(chats, 'budget').map((c) => c.id), ['b', 'd']);
  assert.deepEqual(conversationMatches(chats, 'notes BUDGET').map((c) => c.id), ['d']);
  assert.deepEqual(conversationMatches(chats, 'cafe').map((c) => c.id), ['e']);
  assert.equal(conversationMatches(chats, '  ').length, 5);
});

test('titlePieces: the matched words are their own pieces', () => {
  assert.deepEqual(titlePieces('Q1 budget plan', 'budget'), [
    { text: 'Q1 ', match: false },
    { text: 'budget', match: true },
    { text: ' plan', match: false },
  ]);
  assert.deepEqual(titlePieces('Budget review', 'budget'), [
    { text: 'Budget', match: true },
    { text: ' review', match: false },
  ]);
  assert.deepEqual(titlePieces('Plan', ''), [{ text: 'Plan', match: false }]);
});

test('undoSecondsLeft, editChanged, variantsReady', () => {
  assert.equal(undoSecondsLeft(5000, 0), 5);
  assert.equal(undoSecondsLeft(5000, 1200), 4);
  assert.equal(undoSecondsLeft(5000, 6000), 0);
  assert.equal(editChanged('Hi', ' Hi '), false);
  assert.equal(editChanged('Hi', ''), false);
  assert.equal(editChanged('Hi', 'Hi there'), true);
  assert.equal(variantsReady(['done', 'writing']), false);
  assert.equal(variantsReady(['done', 'done']), true);
  assert.equal(variantsReady([]), false);
});
