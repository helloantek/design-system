import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fleetPaths, fleetRollup, sameFleetLinks, type FleetStatus } from '../src/fleet.ts';

const LABELS = {
  needYou: (n: number) => `${n} needs you`,
  failed: (n: number) => `${n} failed`,
  runningOf: (r: number, t: number) => `${r} of ${t} running`,
  allDone: (t: number) => `All ${t} done`,
};
const subs = (...statuses: FleetStatus[]) => statuses.map((status) => ({ status }));

test('fleetRollup: needs you, else failed, else running, else all done', () => {
  assert.deepEqual(fleetRollup(subs('done', 'needs-you', 'failed', 'running'), LABELS), { status: 'needs-you', note: '1 needs you' });
  assert.deepEqual(fleetRollup(subs('done', 'failed', 'running'), LABELS), { status: 'failed', note: '1 failed' });
  assert.deepEqual(fleetRollup(subs('running', 'running', 'done', 'done'), LABELS), { status: 'running', note: '2 of 4 running' });
  assert.deepEqual(fleetRollup(subs('done', 'done', 'done'), LABELS), { status: 'done', note: 'All 3 done' });
  assert.equal(fleetRollup([], LABELS), undefined, 'no sub-agents, no footer note');
});

test('fleetPaths: a stub to the trunk, then an elbow to each sub-agent', () => {
  assert.deepEqual(fleetPaths({ from: 100, to: [100, 40, 220], width: 44 }), [
    'M0 100H10',
    'M10 100H44',
    'M10 100V48Q10 40 18 40H44',
    'M10 100V212Q10 220 18 220H44',
  ]);
  assert.equal(fleetPaths({ from: 100, to: [104], width: 44 })[1], 'M10 100V100Q10 104 14 104H44', 'a short drop gets a smaller elbow');
});

test('sameFleetLinks: compares values', () => {
  assert.ok(sameFleetLinks({ from: 1, to: [2, 3], width: 44 }, { from: 1, to: [2, 3], width: 44 }));
  assert.ok(!sameFleetLinks({ from: 1, to: [2, 3], width: 44 }, { from: 1, to: [2, 4], width: 44 }));
  assert.ok(!sameFleetLinks(null, { from: 1, to: [], width: 44 }));
  assert.ok(sameFleetLinks(null, null));
});
