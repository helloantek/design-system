import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agentDone, findingProgressStep, findingsOrder, findingTotals } from '../src/findings.ts';

test('findingTotals: sums checks, critical issues and warnings over the agents', () => {
  const totals = findingTotals([
    { checked: 11, checks: 24, critical: 1, warnings: 1 },
    { checked: 9, checks: 18, warnings: 1 },
    { checked: 5, checks: 12, critical: 1 },
    { checked: 7, checks: 10 },
  ]);
  assert.deepEqual(totals, { checked: 32, checks: 64, critical: 2, warnings: 2, done: false });
});

test('findingTotals: done once every check ran; extra checks never count past the total', () => {
  assert.equal(findingTotals([{ checked: 30, checks: 24 }, { checked: 18, checks: 18 }]).checked, 42);
  assert.equal(findingTotals([{ checked: 24, checks: 24 }, { checked: 18, checks: 18 }]).done, true);
  assert.equal(findingTotals([]).done, false);
});

test('agentDone: all checks ran', () => {
  assert.equal(agentDone({ checked: 24, checks: 24 }), true);
  assert.equal(agentDone({ checked: 23, checks: 24 }), false);
  assert.equal(agentDone({ checked: 0, checks: 0 }), false);
});

test('findingProgressStep: eighths, at least one, at most seven', () => {
  assert.equal(findingProgressStep({ checked: 11, checks: 24 }), 4);
  assert.equal(findingProgressStep({ checked: 5, checks: 12 }), 3);
  assert.equal(findingProgressStep({ checked: 7, checks: 10 }), 6);
  assert.equal(findingProgressStep({ checked: 0, checks: 10 }), 1);
  assert.equal(findingProgressStep({ checked: 99, checks: 100 }), 7);
  assert.equal(findingProgressStep({ checked: 0, checks: 0 }), 1);
});

test('findingsOrder: newest first while checking, most severe first when done', () => {
  const feed = [
    { id: 'a', severity: 'critical' as const },
    { id: 'b', severity: 'warning' as const },
    { id: 'c', severity: 'note' as const },
    { id: 'd', severity: 'critical' as const },
    { id: 'e', severity: 'warning' as const },
  ];
  assert.deepEqual(findingsOrder(feed, false).map((f) => f.id), ['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual(findingsOrder(feed, true).map((f) => f.id), ['a', 'd', 'b', 'e', 'c']);
  assert.notEqual(findingsOrder(feed, false), feed);
});
