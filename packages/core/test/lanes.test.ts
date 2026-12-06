import assert from 'node:assert/strict';
import { test } from 'node:test';
import { laneBlockPlace, laneHandoffs, lanesSummary, laneStatus } from '../src/lanes.ts';

test('laneBlockPlace: minutes ago on a 30-minute axis', () => {
  assert.deepEqual(laneBlockPlace({ start: 30, end: 20 }), { left: 0, width: 33.333, open: false });
  assert.deepEqual(laneBlockPlace({ start: 13 }), { left: 56.667, width: 43.333, open: true });
  assert.deepEqual(laneBlockPlace({ start: 45, end: 25 }), { left: 0, width: 16.667, open: false });
});

test('laneStatus and lanesSummary: needs you, failed, running, idle', () => {
  assert.equal(laneStatus([{ status: 'done' }, { status: 'running' }, { status: 'needs-you' }]), 'needs-you');
  assert.equal(laneStatus([{ status: 'done' }]), 'idle');
  assert.equal(laneStatus([]), 'idle');
  assert.deepEqual(lanesSummary([{ blocks: [{ status: 'running' }] }, { blocks: [{ status: 'failed' }] }, { blocks: [] }]), { running: 1, needs: 0, failed: 1 });
});

test('laneHandoffs: from the end of the block handed off to the start of the next, down or up', () => {
  const lanes = [
    { blocks: [{ id: 'a', status: 'done' as const, start: 30, end: 20 }] },
    { blocks: [] },
    { blocks: [{ id: 'b', status: 'done' as const, start: 19, end: 7, from: 'a' }] },
    { blocks: [{ id: 'c', status: 'running' as const, start: 6, from: 'b' }, { id: 'd', status: 'done' as const, start: 5, end: 1, from: 'c' }] },
  ];
  assert.deepEqual(laneHandoffs(lanes), ['M144.667 33C144.667 60 165.333 60 165.333 87', 'M335.333 113C335.333 120 356 120 356 127']);
  assert.deepEqual(laneHandoffs([{ blocks: [{ id: 'x', status: 'done', start: 10, end: 5, from: 'y' }] }, { blocks: [{ id: 'y', status: 'done', start: 20, end: 15 }] }]), ['M218 47C218 40 297.333 40 297.333 33']);
});
