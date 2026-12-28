import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evalChange, evalPasses, formatEvalDelta } from '../src/index.ts';

test('an eval passes when the overall score and every metric reach their marks', () => {
  assert.equal(evalPasses({ score: 85, passMark: 85 }, [{ score: 90, passMark: 85 }]), true);
  assert.equal(evalPasses({ score: 87, passMark: 85 }, [{ score: 74, passMark: 80 }]), false);
  assert.equal(evalPasses({ score: 84, passMark: 85 }, []), false);
});

test('a change helps or hurts by the direction that is good', () => {
  assert.deepEqual([evalChange(3), evalChange(-9), evalChange(0), evalChange(-0.3, true), evalChange(2, true)], ['better', 'worse', 'same', 'better', 'worse']);
  assert.deepEqual([3, -9, 0].map(formatEvalDelta), ['+3', '−9', '0']);
});
