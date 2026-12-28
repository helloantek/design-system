import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countTo, estimateCredits, formatRoughTime, formatTokenAmount } from '../src/index.ts';

test('formatTokenAmount keeps three digits and drops trailing zeros', () => {
  assert.deepEqual([3_200_000, 32_000_000, 1_840_000, 460_000, 999_950, 840, 0].map(formatTokenAmount), ['3.2M', '32M', '1.84M', '460k', '1M', '840', '0']);
});

test('formatRoughTime rounds to seconds, minutes or hours', () => {
  assert.deepEqual([40, 59.7, 720, 3580, 7200, 5400].map(formatRoughTime), ['~40 s', '~1 min', '~12 min', '~1 h', '~2 h', '~1.5 h']);
});

test('estimateCredits caps the share and says what is missing', () => {
  assert.deepEqual(estimateCredits(4.4, 44), { share: 0.1, missing: 0 });
  assert.deepEqual(estimateCredits(44, 42), { share: 1, missing: 2 });
  assert.deepEqual(estimateCredits(42, 42), { share: 1, missing: 0 });
  assert.deepEqual(estimateCredits(1, 0), { share: 1, missing: 1 });
});

test('countTo starts at one value and ends exactly on the other', () => {
  assert.equal(countTo(4.4, 1.05, 0), 4.4);
  assert.equal(countTo(4.4, 1.05, 1), 1.05);
  assert.ok(countTo(0, 10, 0.5) > 5, 'it slows down at the end');
});
