import assert from 'node:assert/strict';
import { test } from 'node:test';
import { replayClock, replayMinutes, replayStepAt, replayWait, replayWindow } from '../src/replay.ts';

test('replayClock and replayMinutes', () => {
  assert.equal(replayClock(72.4), '01:12');
  assert.equal(replayClock(72.4, true), '01:12.4');
  assert.equal(replayClock(178.1, true), '02:58.1');
  assert.equal(replayClock(59.99, true), '00:59.9');
  assert.equal(replayMinutes(220), '3:40');
});

test('replayWindow keeps three steps before the current one and stays inside the run', () => {
  assert.equal(replayWindow(23, 6), 3);
  assert.equal(replayWindow(23, 0), 0);
  assert.equal(replayWindow(23, 22), 17);
  assert.equal(replayWindow(4, 3), 0);
});

test('replayStepAt and replayWait', () => {
  assert.equal(replayStepAt(0, 23), 0);
  assert.equal(replayStepAt(1, 23), 22);
  assert.equal(replayStepAt(0.5, 10), 5);
  const steps = [{ at: 0 }, { at: 1 }, { at: 30 }];
  assert.equal(replayWait(steps, 0, 2, 2), 0.5);
  assert.equal(replayWait(steps, 1, 1, 2), 2);
  assert.equal(replayWait(steps, 2, 1, 2), 0);
});
