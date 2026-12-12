import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  bracketCurrent,
  bracketJudged,
  bracketLayout,
  bracketLinks,
  bracketMatchIndex,
  bracketMatchPlace,
  bracketPair,
  bracketRoundNames,
  bracketRounds,
  bracketSlots,
  bracketWinner,
  type BracketMatchLike,
} from '../src/bracket.ts';

const ANSWERS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
// Figma's Judging: the quarterfinals and the first semifinal are done, the second semifinal is being judged.
const JUDGING: BracketMatchLike[] = [
  { status: 'done', winner: 'a' },
  { status: 'done', winner: 'c' },
  { status: 'done', winner: 'e' },
  { status: 'done', winner: 'h' },
  { status: 'done', winner: 'a' },
  { status: 'judging' },
  { status: 'waiting' },
];

test('bracketRounds, bracketMatchIndex and bracketMatchPlace number the matches round by round', () => {
  assert.deepEqual([bracketRounds(2), bracketRounds(4), bracketRounds(8), bracketRounds(16)], [1, 2, 3, 4]);
  assert.deepEqual([bracketMatchIndex(8, 0, 3), bracketMatchIndex(8, 1, 1), bracketMatchIndex(8, 2, 0)], [3, 5, 6]);
  assert.deepEqual([bracketMatchPlace(8, 0), bracketMatchPlace(8, 5), bracketMatchPlace(8, 6)], [
    { round: 0, index: 0 },
    { round: 1, index: 1 },
    { round: 2, index: 0 },
  ]);
});

test('bracketSlots moves each winner on, and leaves undecided slots empty', () => {
  const slots = bracketSlots(ANSWERS, JUDGING);
  assert.deepEqual(slots, [ANSWERS, ['a', 'c', 'e', 'h'], ['a', null]]);
  assert.deepEqual(bracketPair(slots, 8, 5), ['e', 'h']);
  assert.deepEqual(bracketPair(slots, 8, 6), ['a', null]);
  // A winner who is not in the match does not move on.
  assert.deepEqual(bracketSlots(['a', 'b'], [{ status: 'done', winner: 'z' }]), [['a', 'b']]);
});

test('bracketWinner, bracketCurrent and bracketJudged sum up the bracket', () => {
  assert.equal(bracketWinner(ANSWERS, JUDGING), null);
  assert.equal(bracketCurrent(JUDGING), 5);
  assert.equal(bracketJudged(JUDGING), 5);
  const done = [...JUDGING.slice(0, 5), { status: 'done', winner: 'e' }, { status: 'done', winner: 'a' }] as BracketMatchLike[];
  assert.equal(bracketWinner(ANSWERS, done), 'a');
  assert.equal(bracketCurrent(done), -1);
  const tie = [...done.slice(0, 6), { status: 'tie' }] as BracketMatchLike[];
  assert.equal(bracketCurrent(tie), 6);
  assert.equal(bracketJudged(tie), 7);
});

test('bracketRoundNames names the rounds in play order', () => {
  assert.deepEqual(bracketRoundNames(8), ['Quarterfinal', 'Semifinal', 'Final']);
  assert.deepEqual(bracketRoundNames(16), ['Round of 16', 'Quarterfinal', 'Semifinal', 'Final']);
  assert.deepEqual(bracketRoundNames(2), ['Final']);
});

test('bracketLayout places the slots as drawn in Figma', () => {
  const layout = bracketLayout(8);
  assert.deepEqual(
    layout.positions.map((round) => round.map((p) => p.y)),
    [[22, 60, 108, 146, 194, 232, 280, 318], [41, 127, 213, 299], [84, 256]],
  );
  assert.deepEqual(layout.positions.map((round) => round[0].x), [0, 211, 422]);
  assert.deepEqual(layout.winner, { x: 422, y: 170 });
  assert.equal(layout.height, 350);
  assert.equal(layout.width, 608);
});

test('bracketLinks: an elbow for the winner, dashed lines for the loser and an undecided match', () => {
  const links = bracketLinks(8, JUDGING, bracketSlots(ANSWERS, JUDGING));
  const first = links.filter((l) => l.round === 0 && l.slot < 2);
  assert.deepEqual(first, [
    { d: 'M186,38H190.5Q198.5,38,198.5,46V49Q198.5,57,206.5,57H211', kind: 'won', round: 0, slot: 0, answer: 'a' },
    { d: 'M186,76H198.5V57', kind: 'open', round: 0, slot: 1, answer: 'b' },
  ]);
  // The judging semifinal: both ways dashed, and a stub into the empty final slot.
  const judging = links.filter((l) => l.round === 1 && (l.slot >= 2 || l.slot === -1));
  assert.deepEqual(judging.map((l) => l.kind), ['open', 'open', 'open']);
  assert.equal(judging[2].d, 'M409.5,272H422');
  // The final has no links of its own.
  assert.equal(links.filter((l) => l.round === 2).length, 0);
});
