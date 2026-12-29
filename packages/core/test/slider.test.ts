import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sliderFraction, sliderKeyTarget, sliderNearestThumb, sliderSnap } from '../src/slider.ts';

test('sliderSnap rounds to the step, clamps, and drops float noise', () => {
  assert.equal(sliderSnap(83, 0, 160, 5), 85);
  assert.equal(sliderSnap(-4, 0, 100, 1), 0);
  assert.equal(sliderSnap(0.31, 0, 1, 0.1), 0.3);
});

test('sliderSnap keeps the decimals of min: steps count from it', () => {
  assert.equal(sliderSnap(1.5, 0.5, 10.5, 1), 1.5);
  assert.equal(sliderSnap(1.4, 0.5, 10.5, 1), 1.5);
  assert.equal(sliderSnap(0.15, 0.05, 1, 0.1), 0.15);
  assert.equal(sliderSnap(0.26, 0.05, 1, 0.1), 0.25);
  assert.equal(sliderSnap(10.5, 0.5, 10.5, 1), 10.5);
  assert.equal(sliderSnap(3e-7, 0, 1e-6, 1e-7), 3e-7);
});

test('sliderFraction and sliderKeyTarget', () => {
  assert.equal(sliderFraction(40, 0, 160), 0.25);
  assert.equal(sliderFraction(5, 5, 5), 0);
  const opts = { min: 0, max: 100, step: 5 };
  assert.equal(sliderKeyTarget('ArrowRight', 50, opts), 55);
  assert.equal(sliderKeyTarget('ArrowRight', 50, { ...opts, rtl: true }), 45);
  assert.equal(sliderKeyTarget('PageDown', 50, opts), 0);
  assert.equal(sliderKeyTarget('End', 50, opts), 100);
  assert.equal(sliderKeyTarget('x', 50, opts), undefined);
});

test('sliderNearestThumb picks the nearer thumb, and the side of the click between equal ones', () => {
  assert.equal(sliderNearestThumb(30, [25, 75]), 0);
  assert.equal(sliderNearestThumb(60, [25, 75]), 1);
  assert.equal(sliderNearestThumb(60, [50, 50]), 1);
  assert.equal(sliderNearestThumb(40, [50, 50]), 0);
});
