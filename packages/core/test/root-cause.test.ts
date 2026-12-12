import assert from 'node:assert/strict';
import { test } from 'node:test';
import { causeHypotheses, causeLayout, causeLit, causeState, causeTotals, type CauseNodeLike } from '../src/root-cause.ts';

// Figma's Investigating: the failure, three hypotheses under an OR gate, two under the first one's AND gate.
const tree = (a: CauseNodeLike['status'], a1: CauseNodeLike['status'], a2: CauseNodeLike['status'], b: CauseNodeLike['status'] = 'ruled-out'): CauseNodeLike => ({
  id: 'failure',
  status: 'failed',
  children: [
    { id: 'coupon', status: a, children: [{ id: 'amount', status: a1 }, { id: 'cart', status: a2 }] },
    { id: 'stripe', status: b },
    { id: 'fixtures', status: 'ruled-out' },
  ],
});

test('causeHypotheses, causeTotals and causeState sum up the investigation', () => {
  const investigating = tree('checking', 'checking', 'untested');
  assert.deepEqual(causeHypotheses(investigating).map((n) => n.id), ['coupon', 'amount', 'cart', 'stripe', 'fixtures']);
  assert.deepEqual(causeTotals(investigating), { hypotheses: 5, ruledOut: 2 });
  assert.equal(causeState(investigating), 'investigating');
  assert.equal(causeState(tree('confirmed', 'cause', 'ruled-out')), 'found');
  assert.equal(causeState(tree('ruled-out', 'ruled-out', 'ruled-out')), 'stuck');
  assert.deepEqual(['checking', 'confirmed', 'cause', 'ruled-out', 'untested', 'failed'].map((s) => causeLit(s as CauseNodeLike['status'])), [true, true, true, false, false, false]);
});

test('causeLayout places the nodes in columns as drawn in Figma', () => {
  const layout = causeLayout(tree('checking', 'checking', 'untested'));
  assert.deepEqual(layout.places, {
    failure: { x: 186, y: 0, w: 236 },
    coupon: { x: 0, y: 140, w: 188 },
    amount: { x: 0, y: 280, w: 188 },
    cart: { x: 210, y: 280, w: 188 },
    stripe: { x: 210, y: 140, w: 188 },
    fixtures: { x: 420, y: 140, w: 188 },
  });
  assert.equal(layout.width, 608);
  assert.equal(layout.height, 376);
  assert.deepEqual(layout.gates, [
    { id: 'failure', x: 304, y: 120 },
    { id: 'coupon', x: 94, y: 260 },
  ]);
  assert.equal(layout.links, 'M304 96V120M94 120H514M94 120V140M94 236V260M94 260H304M94 260V280M304 260V280M304 120V140M514 120V140');
});

test('causeLayout lights the way down to the hypotheses in play, not past a ruled-out one', () => {
  assert.deepEqual(causeLayout(tree('checking', 'checking', 'untested')).lit, [
    { id: 'coupon', d: 'M304 96L304 112Q304 120 296 120L102 120Q94 120 94 128L94 140' },
    { id: 'amount', d: 'M94 236L94 280' },
  ]);
  assert.deepEqual(causeLayout(tree('ruled-out', 'checking', 'untested')).lit, []);
  assert.deepEqual(causeLayout(tree('ruled-out', 'ruled-out', 'ruled-out')).lit, []);
});

test('a lone hypothesis sits under the failure, and a later row never sits left of its parent', () => {
  const lone = causeLayout({ id: 'f', status: 'failed', children: [{ id: 'a', status: 'checking' }] });
  assert.deepEqual(lone.places, { f: { x: 0, y: 0, w: 236 }, a: { x: 0, y: 140, w: 188 } });
  const deep = causeLayout({
    id: 'f',
    status: 'failed',
    children: [{ id: 'a', status: 'untested' }, { id: 'b', status: 'untested', children: [{ id: 'b1', status: 'untested' }] }],
  });
  assert.equal(deep.places.b1.x, 210);
});
