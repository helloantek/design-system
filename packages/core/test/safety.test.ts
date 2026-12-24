import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agentTerminalState, changePreviewCount, changesetCount, changesetFileCount, decideHunk, guardrailCounts, guardrailHitsShown, injectionWarningNext, leaveChangeRecord, markGuardrailHit, policyBlockNext, preflightSummary, rejectUndecidedHunks, trustLevelChanges, trustLevelEnabled, trustLevelKeyTarget, trustLevelWarns } from '../src/safety.ts';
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

test('injectionWarningNext: skip or read once, Undo brings the choice back; a blocked source offers none', () => {
  assert.equal(injectionWarningNext('needs-you', 'skip'), 'skipped');
  assert.equal(injectionWarningNext('needs-you', 'read'), 'read');
  assert.equal(injectionWarningNext('skipped', 'undo'), 'needs-you');
  assert.equal(injectionWarningNext('read', 'undo'), 'needs-you');
  assert.equal(injectionWarningNext('skipped', 'read'), 'skipped');
  assert.equal(injectionWarningNext('blocked', 'skip'), 'blocked');
  assert.equal(injectionWarningNext('blocked', 'undo'), 'blocked');
});

test('changePreviewCount and leaveChangeRecord: a record left out stops counting, putting it back counts it again', () => {
  const records = [
    { id: 'a', fields: [1, 2] },
    { id: 'b', fields: [1] },
    { id: 'c', fields: [1] },
  ];
  assert.deepEqual(changePreviewCount(records), { total: 4, kept: 4, records: 3 });
  const left = leaveChangeRecord(records, 'c');
  assert.equal(left[0], records[0]);
  assert.deepEqual(changePreviewCount(left), { total: 4, kept: 3, records: 2 });
  assert.deepEqual(changePreviewCount(leaveChangeRecord(left, 'c', false)), { total: 4, kept: 4, records: 3 });
});

test('agentTerminalState: a waiting command wins, then a running one, then the last outcome', () => {
  const c = (...s: ('done' | 'running' | 'waiting' | 'denied' | 'failed')[]) => s.map((status) => ({ status }));
  assert.deepEqual(agentTerminalState(c('done', 'done', 'waiting')), { state: 'waiting', waiting: 1 });
  assert.deepEqual(agentTerminalState(c('done', 'running')), { state: 'running', waiting: 0 });
  assert.equal(agentTerminalState(c('done', 'denied')).state, 'denied');
  assert.equal(agentTerminalState(c('failed', 'done')).state, 'idle');
  assert.equal(agentTerminalState([]).state, 'idle');
});

test('changesetCount, decideHunk and rejectUndecidedHunks: verdicts per hunk, sums per file and changeset', () => {
  const files = [
    { added: 12, removed: 4, hunks: [{ id: 'a', verdict: 'accepted' as const }, { id: 'b' }] },
    { added: 8, removed: 3, hunks: [{ id: 'c' }] },
  ];
  assert.deepEqual(changesetFileCount(files[0]), { hunks: 2, decided: 1, accepted: 1, rejected: 0 });
  assert.deepEqual(changesetCount(files), { files: 2, added: 20, removed: 7, hunks: 3, decided: 1, accepted: 1, rejected: 0, acceptedFiles: 1 });
  const rejected = decideHunk(files, 'b', 'rejected');
  assert.equal(rejected[0].hunks[1].verdict, 'rejected');
  assert.equal(rejected[1], files[1], 'other files stay as they are');
  assert.equal(decideHunk(rejected, 'b')[0].hunks[1].verdict, undefined, 'Undo takes the verdict back');
  const rest = rejectUndecidedHunks(files);
  assert.deepEqual(changesetCount(rest), { files: 2, added: 20, removed: 7, hunks: 3, decided: 3, accepted: 1, rejected: 2, acceptedFiles: 1 });
});

test('trust levels: a locked action keeps Ask first, Just do it on a risky action warns, changes against the saved levels', () => {
  const read = { id: 'read' };
  const refunds = { id: 'refunds', risk: 'risky' as const };
  const del = { id: 'delete', risk: 'destructive' as const, locked: true };
  assert.equal(trustLevelEnabled(del, 'ask'), true);
  assert.equal(trustLevelEnabled(del, 'auto'), false);
  assert.equal(trustLevelWarns(read, 'auto'), false);
  assert.equal(trustLevelWarns(refunds, 'auto'), true);
  assert.equal(trustLevelWarns(refunds, 'risky'), false);
  const saved = { read: 'auto', refunds: 'risky', delete: 'ask' } as const;
  assert.deepEqual(trustLevelChanges([read, refunds, del], saved, saved), []);
  assert.deepEqual(trustLevelChanges([read, refunds, del], saved, { ...saved, refunds: 'auto' }), ['refunds']);
  assert.equal(trustLevelKeyTarget(read, 'auto', 'ArrowRight'), 'ask', 'wraps');
  assert.equal(trustLevelKeyTarget(read, 'ask', 'ArrowLeft'), 'auto');
  assert.equal(trustLevelKeyTarget(read, 'risky', 'End'), 'auto');
  assert.equal(trustLevelKeyTarget(del, 'ask', 'ArrowRight'), 'ask', 'a locked action has nowhere to go');
  assert.equal(trustLevelKeyTarget(read, 'ask', 'Enter'), null);
});
