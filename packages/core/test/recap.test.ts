import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatRecapSpan, recapCounts, recapCurve, type RecapEventLike } from '../src/recap.ts';

// Figma's Recap: six events over 13h 30m (6:40 PM to 8:10 AM).
const NIGHT: RecapEventLike[] = [
  { status: 'done', at: 25, size: 0.93 },
  { status: 'done', at: 90, size: 0.68 },
  { status: 'done', at: 230, size: 0.78 },
  { status: 'needs', at: 454, size: 0.63 },
  { status: 'failed', at: 502, size: 0.7 },
  { status: 'needs', at: 597, size: 0.58 },
];
// Figma's line, every 3.8 units, in the chart's own units (baseline at 80).
const FIGMA = '53.2 42.7 28.9 14.6 3.8 0 4.8 16.3 30.6 43.9 53.4 58.3 58.7 54.8 47.1 37 26.7 19.4 17.7 22.1 31.2 41.8 51.4 58.4 62.7 64.9'
  .split(' ')
  .map((y) => Number(y) + 13.5);

test('recapCurve matches the drawn curve within half a pixel', () => {
  const { line, dots } = recapCurve(NIGHT, 810);
  const ys = [...line.matchAll(/[ML][\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]));
  assert.equal(ys.length, 161);
  FIGMA.forEach((y, i) => assert.ok(Math.abs(ys[i] - y) < 0.6, `point ${i}: ${ys[i]} vs ${y}`));
  assert.deepEqual(dots.map((d) => d.x), [18.8, 67.6, 172.6, 340.8, 376.8, 448.1]);
  assert.ok(Math.abs(dots[0].y - 13.5) < 0.6);
});

test('recapCurve closes the area on the baseline, and an empty night is flat', () => {
  assert.match(recapCurve(NIGHT, 810).area, /L608 80L0 80Z$/);
  assert.ok(recapCurve([], 810).line.split('L').every((p) => p.endsWith(' 80')));
});

test('recapCounts and formatRecapSpan sum up the night', () => {
  assert.deepEqual(recapCounts(NIGHT), { needs: 2, failed: 1, done: 3 });
  assert.deepEqual([formatRecapSpan(810), formatRecapSpan(45), formatRecapSpan(120)], ['13h 30m', '45m', '2h']);
});
