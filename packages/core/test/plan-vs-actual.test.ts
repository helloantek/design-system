import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatClock, formatGap, planAxis, planTimeline } from '../src/plan-vs-actual.ts';

const PLAN = [20, 60, 20, 40, 30, 30];

test('planTimeline: behind (the Figma demo at 1:48)', () => {
  const steps = [
    { status: 'done' as const, planned: 20, actual: 16 },
    { status: 'done' as const, planned: 60, actual: 78 },
    { status: 'running' as const, planned: 20 },
    ...PLAN.slice(3).map((planned) => ({ status: 'pending' as const, planned })),
  ];
  const t = planTimeline(steps, 108);
  assert.deepEqual(
    t.rows.map((r) => [r.start, r.actual, r.over, r.delta]),
    [[0, 16, 0, -4], [16, 78, 18, 18], [94, 14, 0, undefined], [114, undefined, 0, undefined], [154, undefined, 0, undefined], [184, undefined, 0, undefined]],
  );
  assert.equal(t.plan, 200);
  assert.equal(t.eta, 214);
  assert.equal(t.finished, false);
  assert.deepEqual([t.scale, t.tick], [240, 30]);
});

test('planTimeline: a step at work past its plan pushes the rest', () => {
  const t = planTimeline([{ status: 'running', planned: 20 }, { status: 'pending', planned: 10 }], 25);
  assert.deepEqual([t.rows[0].over, t.rows[1].start, t.eta], [5, 25, 35]);
});

test('planTimeline: finished', () => {
  const t = planTimeline([{ status: 'done', planned: 20, actual: 16 }, { status: 'done', planned: 60, actual: 50 }]);
  assert.equal(t.finished, true);
  assert.equal(t.eta, 66);
});

test('planAxis picks a round end in at most 8 ticks', () => {
  assert.deepEqual(planAxis(214), { scale: 240, tick: 30 });
  assert.deepEqual(planAxis(200), { scale: 240, tick: 30 });
  assert.deepEqual(planAxis(40), { scale: 50, tick: 10 });
  assert.deepEqual(planAxis(500, 600), { scale: 600, tick: 120 });
});

test('formatClock and formatGap', () => {
  assert.equal(formatClock(16), '0:16');
  assert.equal(formatClock(200), '3:20');
  assert.equal(formatClock(3725), '1:02:05');
  assert.equal(formatGap(14), '14s');
  assert.equal(formatGap(-4, true), '−4s');
  assert.equal(formatGap(18, true), '+18s');
  assert.equal(formatGap(65, true), '+1:05');
});
