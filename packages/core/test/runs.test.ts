import assert from 'node:assert/strict';
import { test } from 'node:test';
import { amountAxis, costRows, costTop, costTotals, formatCount, formatDuration, formatMoney, formatSeconds, timeAxis, traceCost, traceEnd, traceRows, traceSlowest, traceTotals, type TraceSpanLike } from '../src/runs.ts';

test('formatSeconds: tenths under 10 s, whole seconds under a minute, then minutes and seconds', () => {
  assert.equal(formatSeconds(6.9), '6.9s');
  assert.equal(formatSeconds(3), '3.0s');
  assert.equal(formatSeconds(18.2), '18s');
  assert.equal(formatSeconds(62), '1m 02s');
  assert.equal(formatSeconds(43, true), '+43s');
  assert.equal(formatDuration(0.875), '875ms');
  assert.equal(formatDuration(1.1), '1.1s');
});

test('formatCount and formatMoney write figures as the drafts do', () => {
  assert.deepEqual([960, 4100, 26000, 99700, 104100, 1_250_000].map(formatCount), ['960', '4.1k', '26.0k', '99.7k', '104k', '1.3M']);
  assert.equal(formatMoney(0.49), '$0.49');
});

test('timeAxis picks round ticks and a scale of whole ticks past the span', () => {
  assert.deepEqual(timeAxis(62), { tick: 20, scale: 80 });
  assert.deepEqual(timeAxis(66.2), { tick: 20, scale: 80 });
  assert.deepEqual(timeAxis(60), { tick: 15, scale: 60 });
  assert.deepEqual(timeAxis(8), { tick: 2, scale: 8 });
  assert.deepEqual(amountAxis(0.46), { tick: 0.2, scale: 0.5 });
  assert.deepEqual(amountAxis(125180), { tick: 60000, scale: 140000 });
  assert.deepEqual(amountAxis(0.35, 0.5), { tick: 0.2, scale: 0.5 });
});

const run: TraceSpanLike = {
  id: 'root',
  kind: 'agent',
  start: 0,
  status: 'running',
  cost: 0.01,
  children: [
    { id: 'plan', kind: 'llm', start: 1, duration: 6.9, cost: 0.12, tokens: 8200 },
    {
      id: 'coder',
      kind: 'agent',
      start: 16,
      children: [
        { id: 'tests', kind: 'tool', start: 43, duration: 8.4, status: 'failed' },
        { id: 'page', kind: 'llm', start: 19, duration: 14, cost: 0.11, tokens: 18400 },
        { id: 'again', kind: 'tool', start: 60, status: 'running' },
      ],
    },
  ],
};

test('traceEnd: a span ends with its time, its last child, or now while it runs', () => {
  assert.equal(traceEnd(run.children![0]), 7.9);
  assert.equal(traceEnd(run.children![1], 62), 62);
  assert.equal(traceEnd(run, 62), 62);
  assert.equal(traceCost(run), 0.24);
});

test('traceTotals counts calls, errors, cost and tokens; the slowest finished call is marked', () => {
  const totals = traceTotals(run, 62);
  assert.equal(totals.duration, 62);
  assert.equal(Math.round(totals.cost * 100) / 100, 0.24);
  assert.equal(totals.tokens, 26600);
  assert.deepEqual([totals.llmCalls, totals.toolCalls, totals.errors, totals.running], [2, 2, 1, true]);
  assert.equal(traceSlowest(run), 'page');
});

test('traceRows hides the spans of folded agents', () => {
  assert.deepEqual(
    traceRows(run, []).map((r) => `${r.span.id}:${r.depth}`),
    ['root:0', 'plan:1', 'coder:1', 'tests:2', 'page:2', 'again:2'],
  );
  assert.deepEqual(
    traceRows(run, ['coder']).map((r) => r.span.id),
    ['root', 'plan', 'coder'],
  );
});

const steps = [
  { id: 'plan', cost: 0.04, tokensIn: 4100, tokensOut: 960 },
  { id: 'research', children: [{ id: 'r1', cost: 0.01, tokensIn: 9000 }, { id: 'r2', cost: 0.02, tokensIn: 29400, tokensOut: 1300 }] },
  { id: 'write', cost: 0.25, tokensIn: 21800, tokensOut: 5560 },
  { id: 'review', status: 'running', children: [{ id: 'check', cost: 0.03 }, { id: 'links', status: 'running' }] },
];

test('costRows stacks each step where the one before it ended; sub-steps start with their parent', () => {
  const rows = costRows(steps, ['research'], 'cost').map((r) => [r.step.id, r.depth, Math.round(r.start * 100) / 100, Math.round(r.value * 100) / 100]);
  assert.deepEqual(rows, [
    ['plan', 0, 0, 0.04],
    ['research', 0, 0.04, 0.03],
    ['write', 0, 0.07, 0.25],
    ['review', 0, 0.32, 0.03],
    ['check', 1, 0.32, 0.03],
    ['links', 1, 0.35, 0],
  ]);
  assert.equal(costRows(steps, [], 'tokens')[3].start, 5060 + 9000);
});

test('costTotals adds the run up and costTop finds the heaviest step', () => {
  const totals = costTotals(steps);
  assert.equal(Math.round(totals.cost * 100) / 100, 0.35);
  assert.deepEqual([totals.tokensIn, totals.tokensOut, totals.running], [64300, 7820, true]);
  assert.equal(costTop(steps, 'cost'), 'write');
  assert.equal(costTop(steps, 'tokens'), 'research');
});
