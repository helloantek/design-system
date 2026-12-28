import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatTokenPace, tokenBudgetOrder, tokenBudgetPace, tokenBudgetPast, tokenBudgetPercent, tokenBudgetState, tokenBudgetTeams } from '../src/index.ts';

const items = [
  { id: 'nightly', name: 'nightly', team: 'Finance', used: 210, share: 500 },
  { id: 'research', name: 'research', team: 'Research', used: 1840, share: 2000 },
  { id: 'invoice', name: 'invoice', team: 'Finance', used: 460, share: 1000 },
];

test('a row turns at the alert and is over only past its share', () => {
  assert.equal(tokenBudgetState({ used: 79, share: 100 }, 80), 'ok');
  assert.equal(tokenBudgetState({ used: 80, share: 100 }, 80), 'alert');
  assert.equal(tokenBudgetState({ used: 100, share: 100 }, 80), 'alert');
  assert.equal(tokenBudgetState({ used: 101, share: 100 }, 80), 'over');
  assert.equal(tokenBudgetState({ used: 0, share: 0 }, 80), 'ok');
});

test('the percent goes past 100 and survives an empty share', () => {
  assert.deepEqual([tokenBudgetPercent(620, 500), tokenBudgetPercent(0, 0), tokenBudgetPercent(5, 0)], [124, 0, 100]);
});

test('the pace spreads the days so far over the month', () => {
  assert.deepEqual(tokenBudgetPace(240, 24, 30, 280), { total: 300, over: 20 });
  assert.equal(tokenBudgetPace(100, 25, 31, 500).over, 0);
});

test('rows come fullest first, teams sum their agents', () => {
  assert.deepEqual(tokenBudgetOrder(items).map((i) => i.id), ['research', 'invoice', 'nightly']);
  assert.deepEqual(tokenBudgetTeams(items), [
    { id: 'Finance', name: 'Finance', agents: 2, used: 670, share: 1500 },
    { id: 'Research', name: 'Research', agents: 1, used: 1840, share: 2000 },
  ]);
});

test('those over their share count as past the alert too', () => {
  assert.deepEqual(tokenBudgetPast([...items, { used: 9, share: 5 }], 80), { past: 2, over: 1 });
});

test('the pace reads in the unit of the month', () => {
  assert.deepEqual([formatTokenPace(5_722_000, 5_500_000), formatTokenPace(222_000, 5_500_000), formatTokenPace(820_000, 900_000)], ['5.7M', '0.2M', '820k']);
});
