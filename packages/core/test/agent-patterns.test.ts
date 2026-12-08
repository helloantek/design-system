import assert from 'node:assert/strict';
import { test } from 'node:test';
import { graphDetailPlace, graphLabelRoom, graphTileHalf, graphTotals } from '../src/agent-graph.ts';
import { treeAgents, treeAncestors, treeBelow, treeCost, treeFailed, treeTotals, type TreeAgentLike } from '../src/agent-tree.ts';
import { conflictOpen, conflictRow, conflictTotals, openConflictFile } from '../src/conflicts.ts';
import { toolAccessSides, toolAccessTotals, type ToolAccessLike } from '../src/tool-access.ts';

const tree: TreeAgentLike = {
  id: 'orch',
  status: 'running',
  cost: 1,
  children: [
    { id: 'res', status: 'done', cost: 0.25, children: [{ id: 'r1', status: 'done', cost: 0.02 }] },
    {
      id: 'coder',
      status: 'running',
      cost: 0.5,
      children: [
        { id: 'tester', status: 'failed', cost: 0.04 },
        { id: 'rev', status: 'needs-you', cost: 0.02 },
      ],
    },
  ],
};

test('treeAgents: depth first, the root first', () => {
  assert.deepEqual(treeAgents(tree).map((a) => a.id), ['orch', 'res', 'r1', 'coder', 'tester', 'rev']);
});

test('treeCost and treeBelow: a branch rolls up everything under it', () => {
  assert.equal(Math.round(treeCost(tree) * 100) / 100, 1.83);
  const coder = tree.children![1];
  assert.equal(Math.round(treeCost(coder) * 100) / 100, 0.56);
  assert.deepEqual(treeBelow(coder), { agents: 2, cost: 0.06 });
  assert.deepEqual(treeBelow({ id: 'x', status: 'done' }), { agents: 0, cost: 0 });
});

test('treeTotals: counts by status, all done, total cost', () => {
  const totals = treeTotals(tree);
  assert.deepEqual({ ...totals, cost: Math.round(totals.cost * 100) / 100 }, { agents: 6, running: 2, needsYou: 1, failed: 1, done: false, cost: 1.83 });
  assert.equal(treeTotals({ id: 'a', status: 'done', children: [{ id: 'b', status: 'done' }] }).done, true);
});

test('treeAncestors and treeFailed: the branches a failure opens', () => {
  assert.deepEqual(treeFailed(tree), ['tester']);
  assert.deepEqual(treeAncestors(tree, ['tester']), ['coder', 'orch']);
  assert.deepEqual(treeAncestors(tree, ['r1', 'rev']), ['res', 'coder', 'orch']);
  assert.deepEqual(treeAncestors(tree, ['orch']), []);
});

test('graphTileHalf and graphTotals', () => {
  assert.equal(graphTileHalf({ kind: 'tool' }), 15);
  assert.equal(graphTileHalf({ kind: 'person' }), 15);
  assert.equal(graphTileHalf({ kind: 'agent' }), 19);
  assert.equal(graphTileHalf({ kind: 'agent', lead: true }), 22);
  assert.deepEqual(
    graphTotals([
      { id: 'you', kind: 'person' },
      { id: 'a', kind: 'agent', status: 'needs-you' },
      { id: 'b', kind: 'agent', status: 'running' },
      { id: 't', kind: 'tool', status: 'failed' },
      { id: 'u', kind: 'tool' },
    ]),
    { agents: 2, tools: 2, needsYou: 1, failed: 1 },
  );
});

test('graphLabelRoom: a name, the model of an agent, and a gap', () => {
  assert.equal(graphLabelRoom({ kind: 'tool' }), 30);
  assert.equal(graphLabelRoom({ kind: 'agent', model: 'GPT-6 Sol' }), 50);
  assert.equal(graphLabelRoom({ kind: 'agent' }), 30);
});

test('graphDetailPlace: right and below; flips left near the right edge and above near the bottom', () => {
  const graph = { width: 640, height: 470 };
  assert.deepEqual(graphDetailPlace({ x: 230, y: 320, half: 19 }, graph), { left: 262, top: 344 });
  assert.deepEqual(graphDetailPlace({ x: 576, y: 150, half: 15 }, graph), { left: 312, top: 174 });
  assert.deepEqual(graphDetailPlace({ x: 230, y: 420, half: 15 }, graph), { left: 258, bottom: 74 });
});

const AGENTS = ['checkout', 'stripe', 'retries'];

test('conflictRow: conflict marks joined by a line, changed marks, kept mark', () => {
  assert.deepEqual(conflictRow({ id: 'p', changes: ['checkout', 'stripe', 'retries'], conflict: true }, AGENTS), {
    marks: ['conflict', 'conflict', 'conflict'],
    line: { from: 0, to: 2 },
  });
  assert.deepEqual(conflictRow({ id: 's', changes: ['checkout', 'retries'], conflict: true }, AGENTS), {
    marks: ['conflict', null, 'conflict'],
    line: { from: 0, to: 2 },
  });
  assert.deepEqual(conflictRow({ id: 'r', changes: ['checkout', 'retries'] }, AGENTS), { marks: ['changed', null, 'changed'], line: null });
  assert.deepEqual(conflictRow({ id: 'k', changes: ['checkout', 'stripe'], conflict: true, kept: 'stripe' }, AGENTS), {
    marks: [null, 'kept', null],
    line: null,
  });
});

test('conflictTotals, conflictOpen and openConflictFile', () => {
  const files = [
    { id: 'pay', changes: ['checkout', 'stripe', 'retries'], conflict: true, kept: 'stripe' },
    { id: 'rec', changes: ['checkout', 'retries'] },
    { id: 'spec', changes: ['checkout', 'retries'], conflict: true },
    { id: 'solo', changes: ['stripe'], conflict: true },
  ];
  assert.deepEqual(conflictTotals(files), { conflicts: 2, open: 1, settled: 1 });
  assert.equal(conflictOpen(files[3]), false);
  assert.equal(openConflictFile(files, null)?.id, 'spec');
  assert.equal(openConflictFile(files, 'pay')?.id, 'spec');
  assert.equal(openConflictFile(files, 'spec')?.id, 'spec');
  assert.equal(openConflictFile([files[0], files[1]], null), null);
});

test('toolAccessSides and toolAccessTotals', () => {
  const tools: ToolAccessLike[] = [
    { id: 'github', access: 'granted', calls: 3, state: 'calling' },
    { id: 'notion', access: 'denied' },
    { id: 'web', access: 'available' },
    { id: 'stripe', access: 'granted', calls: 1, state: 'failed' },
  ];
  const sides = toolAccessSides(tools);
  assert.deepEqual(sides.used.map((t) => t.id), ['github', 'stripe']);
  assert.deepEqual(sides.unused.map((t) => t.id), ['web', 'notion']);
  assert.deepEqual(toolAccessTotals(tools), { reachable: 3, total: 4, calls: 4, calling: 1, failed: 1 });
});
