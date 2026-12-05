import assert from 'node:assert/strict';
import { test } from 'node:test';
import { giveHandoff, handoffColumns, handoffTargets, type HandoffLike } from '../src/handoff.ts';

const AGENTS = ['researcher', 'writer', 'checker'];
const ids = (list: HandoffLike[]) => list.map((h) => h.id).join(' ');

test('handoffColumns: one column between each two agents, latest on top', () => {
  const handoffs: HandoffLike[] = [
    { id: 'pricing', to: 'writer' },
    { id: 'macro', to: 'checker' },
    { id: 'refund', to: 'writer' },
    { id: 'lost', to: 'nobody' },
    { id: 'first', to: 'researcher' },
  ];
  assert.deepEqual(handoffColumns(AGENTS, handoffs).map(ids), ['pricing refund', 'macro']);
  assert.deepEqual(handoffColumns(['solo'], handoffs), [], 'a single agent has no handoffs');
});

test('handoffTargets: only further down the relay', () => {
  assert.deepEqual(handoffTargets(AGENTS, { id: 'a', to: 'writer' }), ['checker']);
  assert.deepEqual(handoffTargets(AGENTS, { id: 'a', to: 'checker' }), [], 'the last agent has none after it');
  assert.deepEqual(handoffTargets(AGENTS, { id: 'a', to: 'writer', past: true }), [], 'a past handoff stays');
});

test('giveHandoff: to the new agent, on top', () => {
  const handoffs: HandoffLike[] = [
    { id: 'macro', to: 'checker' },
    { id: 'pricing', to: 'writer' },
    { id: 'refund', to: 'writer' },
  ];
  const moved = giveHandoff(handoffs, 'refund', 'checker');
  assert.equal(ids(moved), 'refund macro pricing');
  assert.equal(moved[0]!.to, 'checker');
  assert.deepEqual(handoffColumns(AGENTS, moved).map(ids), ['pricing', 'refund macro']);
  assert.equal(handoffs[2]!.to, 'writer', 'the list given is not changed');
});
