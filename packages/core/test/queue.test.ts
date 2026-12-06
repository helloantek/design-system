import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bumpPath, queueDepthChart } from '../src/queue.ts';

test('bumpPath: level in and out of each point, turning half-way', () => {
  assert.equal(bumpPath([[0, 10], [20, 30], [40, 30]]), 'M0 10C10 10 10 30 20 30C30 30 30 30 40 30');
  assert.equal(bumpPath([]), '');
});

test('queueDepthChart: scale, line and the latest value', () => {
  const chart = queueDepthChart([0, 20, 40], { width: 100, height: 80 })!;
  assert.equal(chart.max, 40);
  assert.equal(chart.line, 'M0 80C25 80 25 40 50 40C75 40 75 0 100 0');
  assert.equal(chart.area, `${chart.line}V80H0Z`);
  assert.deepEqual(chart.now, { value: 40, left: 100, top: 0, below: true });
  assert.equal(chart.paused, undefined);
  assert.equal(queueDepthChart([16], { width: 100 })!.now.left, 0, 'a single value sits at the start');
  assert.equal(queueDepthChart([60, 10])!.max, 100, 'a value over 40 rounds the scale up');
  assert.equal(queueDepthChart([]), undefined);
});

test('queueDepthChart: the paused stretch starts where the live line ends', () => {
  const chart = queueDepthChart([10, 10, 20, 30], { width: 90, height: 80, pausedFrom: 1 })!;
  assert.equal(chart.line, 'M0 60C15 60 15 60 30 60');
  assert.deepEqual(chart.paused, { x: 30, line: 'M30 60C45 60 45 40 60 40C75 40 75 20 90 20', area: 'M30 60C45 60 45 40 60 40C75 40 75 20 90 20V80H30Z' });
  assert.equal(chart.now.below, true, 'near the top, the label goes under the dot');
});
