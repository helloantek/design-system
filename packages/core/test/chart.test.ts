import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chartColor, chartIndexAt, chartKeyTarget, clampPct, linearPath, monotonePath, niceMax, stepPath } from '../src/chart.ts';

test('chartColor follows the demos’ order and wraps', () => {
  assert.equal(chartColor(0), 'var(--ds-chart-7)');
  assert.equal(chartColor(1), 'var(--ds-chart-3)');
  assert.equal(chartColor(10), 'var(--ds-chart-7)');
});

test('niceMax rounds up to 1, 2, 2.5 or 5 × 10ⁿ', () => {
  assert.equal(niceMax(0), 1);
  assert.equal(niceMax(305), 500);
  assert.equal(niceMax(200), 200);
  assert.equal(niceMax(201), 250);
  assert.equal(niceMax(0.7), 1);
  assert.equal(niceMax(1100), 2000);
});

test('clampPct keeps 0–100', () => {
  assert.equal(clampPct(-5), 0);
  assert.equal(clampPct(42), 42);
  assert.equal(clampPct(120), 100);
});

test('linearPath and stepPath', () => {
  assert.equal(linearPath([[0, 10], [50, 20], [100, 0]]), 'M0,10L50,20L100,0');
  assert.equal(stepPath([[25, 10], [75, 20]]), 'M0,10H50V20H100');
});

test('monotonePath is linear under three points and flat where the data is flat', () => {
  assert.equal(monotonePath([[0, 0], [100, 50]]), 'M0,0L100,50');
  const d = monotonePath([[0, 50], [50, 50], [100, 50]]);
  assert.equal(d, 'M0,50C16.666666666666668,50,33.33333333333333,50,50,50C66.66666666666667,50,83.33333333333333,50,100,50');
  // A peak does not overshoot: the control points next to it stay at its height.
  const peak = monotonePath([[0, 100], [50, 0], [100, 100]]);
  assert.match(peak, /,50,0C/);
  assert.ok(!/-\d/.test(peak.replace(/^M/, '')), 'no control point above the top');
});

test('chartIndexAt: bands floor, points round', () => {
  assert.equal(chartIndexAt(0.99, 6, true), 5);
  assert.equal(chartIndexAt(1, 6, true), 5);
  assert.equal(chartIndexAt(0.5, 6, true), 3);
  assert.equal(chartIndexAt(0.5, 5, false), 2);
  assert.equal(chartIndexAt(-1, 5, false), 0);
});

test('chartKeyTarget', () => {
  assert.equal(chartKeyTarget('ArrowRight', null, 6, false), 0);
  assert.equal(chartKeyTarget('ArrowLeft', null, 6, false), 5);
  assert.equal(chartKeyTarget('ArrowRight', 2, 6, false), 3);
  assert.equal(chartKeyTarget('ArrowDown', 2, 6, true), 3);
  assert.equal(chartKeyTarget('ArrowRight', 2, 6, true), undefined);
  assert.equal(chartKeyTarget('Home', 3, 6, false), 0);
  assert.equal(chartKeyTarget('End', 3, 6, false), 5);
  assert.equal(chartKeyTarget('Escape', 3, 6, false), null);
  assert.equal(chartKeyTarget('Escape', null, 6, false), undefined);
  assert.equal(chartKeyTarget('a', 3, 6, false), undefined);
});
