import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guardrailCounts, guardrailHitsShown, markGuardrailHit, policyBlockNext, preflightSummary } from '../src/safety.ts';
import type { GuardrailHitLike } from '../src/safety.ts';

const checks = (...s: ('waiting' | 'running' | 'passed' | 'warning' | 'failed')[]) => s.map((status) => ({ status }));

test('preflightSummary: checking while a check waits or runs, Run held back', () => {
  const s = preflightSummary(checks('passed', 'passed', 'running', 'waiting', 'waiting'));
  assert.deepEqual(s, { state: 'checking', done: 2, total: 5, current: 3, warnings: 0, failed: 0, canRun: false });
});

test('preflightSummary: all passed, a warning still runs, a failure holds Run back', () => {
  assert.equal(preflightSummary(checks('passed', 'passed')).state, 'passed');
  assert.equal(preflightSummary(checks('passed', 'passed')).canRun, true);
  const warn = preflightSummary(checks('passed', 'warning'));
  assert.deepEqual([warn.state, warn.warnings, warn.canRun, warn.current], ['warning', 1, true, 0]);
  const fail = preflightSummary(checks('failed', 'warning', 'passed'));
  assert.deepEqual([fail.state, fail.failed, fail.canRun, fail.done], ['failed', 1, false, 3]);
});

test('preflightSummary: no checks pass at once', () => {
  assert.deepEqual(preflightSummary([]), { state: 'passed', done: 0, total: 0, current: 0, warnings: 0, failed: 0, canRun: true });
});

test('policyBlockNext: ask, then approve, decline or cancel; other actions change nothing', () => {
  assert.equal(policyBlockNext('blocked', 'ask'), 'asked');
  assert.equal(policyBlockNext('asked', 'approve'), 'approved');
  assert.equal(policyBlockNext('asked', 'decline'), 'declined');
  assert.equal(policyBlockNext('asked', 'cancel'), 'blocked');
  assert.equal(policyBlockNext('blocked', 'approve'), 'blocked');
  assert.equal(policyBlockNext('approved', 'ask'), 'approved');
});

const hits: GuardrailHitLike[] = [
  { id: 'a', action: 'redacted' },
  { id: 'b', action: 'blocked' },
  { id: 'c', action: 'redacted' },
];

test('guardrailHitsShown: a filter keeps the hits of its action', () => {
  assert.deepEqual(guardrailHitsShown(hits, 'all').map((h) => h.id), ['a', 'b', 'c']);
  assert.deepEqual(guardrailHitsShown(hits, 'blocked').map((h) => h.id), ['b']);
  assert.deepEqual(guardrailHitsShown(hits, 'redacted').map((h) => h.id), ['a', 'c']);
});

test('markGuardrailHit and guardrailCounts: a hit marked "Not a hit" stops counting, Undo brings it back', () => {
  assert.deepEqual(guardrailCounts(hits), { all: 3, blocked: 1, redacted: 2 });
  const marked = markGuardrailHit(hits, 'a');
  assert.equal(marked[0].notHit, true);
  assert.equal(marked[1], hits[1]);
  assert.deepEqual(guardrailCounts(marked), { all: 2, blocked: 1, redacted: 1 });
  assert.deepEqual(guardrailCounts(markGuardrailHit(marked, 'a', false)), { all: 3, blocked: 1, redacted: 2 });
});
