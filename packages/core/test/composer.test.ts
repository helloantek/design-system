import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMPOSER_COMMANDS, composerPieces, dayPart, insertMentionItem, mentionChips, mentionGroups, mentionText, mentionTrigger, removeMentionBefore, typeNext, voicedBars, type MentionItemLike } from '../src/index.ts';

const ITEMS: MentionItemLike[] = [
  { id: 'maya', kind: 'person', name: 'Maya Chen' },
  { id: 'marek', kind: 'person', name: 'Marek Nowak' },
  { id: 'zoe', kind: 'person', name: 'Zoë Ek' },
  { id: 'research', kind: 'agent', name: 'Market research' },
  { id: 'mail', kind: 'agent', name: 'Mail agent' },
  { id: 'pdf', kind: 'file', name: 'Q1-research.pdf' },
  { id: 'share', kind: 'command', name: 'share' },
  { id: 'plan', kind: 'command', name: 'plan' },
];
const ids = (groups: { items: MentionItemLike[] }[]) => groups.map((g) => g.items.map((i) => i.id));

test('composerPieces tints a pattern in blue and ranges in their tone', () => {
  assert.deepEqual(composerPieces('Use /plan now', COMPOSER_COMMANDS), [
    { start: 0, text: 'Use ' },
    { start: 4, text: '/plan', tone: 'blue' },
    { start: 9, text: ' now' },
  ]);
  assert.deepEqual(composerPieces('a b c', [{ start: 2, end: 9, tone: 'muted' }, { start: 3, end: 4 }]), [
    { start: 0, text: 'a ' },
    { start: 2, text: 'b c', tone: 'muted' },
  ]);
  assert.deepEqual(composerPieces('@Maya Chen', [{ start: 0, end: 10, tone: 'neutral' }]), [{ start: 0, text: '@Maya Chen', tone: 'neutral', words: ['@Maya', 'Chen'] }]);
  assert.deepEqual(composerPieces('and/or', COMPOSER_COMMANDS), [{ start: 0, text: 'and/or' }]);
  assert.deepEqual(composerPieces('x', false), [{ start: 0, text: 'x' }]);
  assert.deepEqual(composerPieces('', COMPOSER_COMMANDS), []);
});

test('mentionTrigger finds the @ or / under the caret', () => {
  assert.deepEqual(mentionTrigger('Share it with @ma', 17), { sign: '@', start: 14, query: 'ma' });
  assert.deepEqual(mentionTrigger('/', 1), { sign: '/', start: 0, query: '' });
  assert.equal(mentionTrigger('tomek@acme', 10), null);
  assert.equal(mentionTrigger('and / or', 8), null);
  const text = '/plan';
  assert.equal(mentionTrigger(text, 5, mentionChips(text, ITEMS)), null);
  assert.deepEqual(mentionTrigger(text, 3, mentionChips(text, ITEMS)), { sign: '/', start: 0, query: 'pl' });
});

test('mentionGroups keeps what starts with the query, by kind', () => {
  assert.deepEqual(ids(mentionGroups(ITEMS, { sign: '@', query: 'ma' })), [['maya', 'marek'], ['research', 'mail']]);
  assert.deepEqual(ids(mentionGroups(ITEMS, { sign: '@', query: 'research' })), [['research'], ['pdf']]);
  assert.deepEqual(ids(mentionGroups(ITEMS, { sign: '@', query: 'zoe' })), [['zoe']]);
  assert.deepEqual(ids(mentionGroups(ITEMS, { sign: '/', query: '' })), [['share', 'plan']]);
  assert.deepEqual(mentionGroups(ITEMS, { sign: '@', query: 'xyz' }), []);
});

test('a pick replaces the trigger, reads as a mention, and Backspace removes it whole', () => {
  const trigger = mentionTrigger('Ask @ma about it', 7)!;
  const next = insertMentionItem('Ask @ma about it', trigger, ITEMS[4]);
  assert.deepEqual(next, { text: 'Ask @Mail agent about it', caret: 16 });
  const chips = mentionChips(next.text, ITEMS);
  assert.deepEqual(chips.map((c) => [c.start, c.end, c.item.id]), [[4, 15, 'mail']]);
  assert.deepEqual(removeMentionBefore(next.text, 15, chips), { text: 'Ask  about it', caret: 4 });
  assert.equal(removeMentionBefore(next.text, 14, chips), null);
  // Two mentions side by side stand two spaces apart.
  const typed = '@Mail agent @ma @Maya Chen';
  const around = mentionChips(typed, ITEMS);
  assert.deepEqual(insertMentionItem(typed, mentionTrigger(typed, 15, around)!, ITEMS[1], around), { text: '@Mail agent  @Marek Nowak  @Maya Chen', caret: 27 });
});

test('mentionChips wants the whole name on its own', () => {
  assert.deepEqual(mentionChips('@Maya Chenoweth x@Maya Chen Q1-research.pdf, /plans', ITEMS).map((c) => c.item.id), ['pdf']);
  assert.equal(mentionText(ITEMS[5]), 'Q1-research.pdf');
});

test('dayPart and typeNext', () => {
  const at = (h: number) => dayPart(new Date(2027, 0, 1, h));
  assert.deepEqual([at(3), at(5), at(12), at(18)], ['evening', 'morning', 'afternoon', 'evening']);
  assert.equal(typeNext('a👋b', 'a'), 'a👋');
  assert.equal(typeNext('ab', 'ab'), 'ab');
});

test('voicedBars: loud bars, and dips of one or two between them; silence and the edges stay quiet', () => {
  const drawn = (levels: number[]) => voicedBars(levels).map((on) => (on ? '#' : '.')).join('');
  assert.equal(drawn([0, 0.1, 0.5, 0, 0.6, 0.1, 0, 0.7, 0]), '..######.');
  assert.equal(drawn([0.5, 0, 0, 0, 0.5]), '#...#');
  assert.equal(drawn([]), '');
});
