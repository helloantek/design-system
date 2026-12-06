import assert from 'node:assert/strict';
import { test } from 'node:test';
import { delegateBusyUntil, delegateKeyTarget } from '../src/delegate.ts';

test('delegateBusyUntil: a clock time plus minutes, past the hour and midnight', () => {
  assert.equal(delegateBusyUntil('13:17', 12), '13:29');
  assert.equal(delegateBusyUntil('13:55', 7), '14:02');
  assert.equal(delegateBusyUntil('23:58', 5), '00:03');
  assert.equal(delegateBusyUntil('9:05', 0), '09:05');
  assert.equal(delegateBusyUntil('soon', 5), 'soon');
});

test('delegateKeyTarget: arrows one agent at a time, Home and End', () => {
  assert.equal(delegateKeyTarget(1, 'ArrowDown', 4), 2);
  assert.equal(delegateKeyTarget(3, 'ArrowDown', 4), 3);
  assert.equal(delegateKeyTarget(0, 'ArrowUp', 4), 0);
  assert.equal(delegateKeyTarget(2, 'Home', 4), 0);
  assert.equal(delegateKeyTarget(0, 'End', 4), 3);
  assert.equal(delegateKeyTarget(0, 'Enter', 4), null);
  assert.equal(delegateKeyTarget(0, 'ArrowDown', 0), null);
});
