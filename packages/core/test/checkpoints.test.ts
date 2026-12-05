import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkpointLines, currentCheckpoint } from '../src/checkpoints.ts';

const done = { status: 'done' as const };

test('a run: the way to the last checkpoint is blue', () => {
  assert.deepEqual(checkpointLines([done, done, done]), [
    { lane: 0, dot: 'path', down: 'path' },
    { lane: 0, dot: 'path', up: 'path', down: 'path' },
    { lane: 0, dot: 'current', up: 'path' },
  ]);
});

test('failed: a red dot, the way into it grey', () => {
  assert.deepEqual(checkpointLines([done, { status: 'failed' }]), [
    { lane: 0, dot: 'path', down: 'off' },
    { lane: 0, dot: 'failed', up: 'off' },
  ]);
});

test('stopped: the current checkpoint is the one before it, the stopped one grey', () => {
  const nodes = [done, done, { status: 'stopped' as const }];
  assert.equal(currentCheckpoint(nodes), 1);
  assert.deepEqual(checkpointLines(nodes), [
    { lane: 0, dot: 'path', down: 'path' },
    { lane: 0, dot: 'current', up: 'path', down: 'off' },
    { lane: 0, dot: 'off', up: 'off' },
  ]);
});

test('rewound: the new attempt branches out past the checkpoint it left', () => {
  const nodes = [done, done, { status: 'failed' as const, abandoned: true }, done, done];
  assert.equal(currentCheckpoint(nodes), 4);
  assert.deepEqual(checkpointLines(nodes), [
    { lane: 0, dot: 'path', down: 'path' },
    { lane: 0, dot: 'path', up: 'path', down: 'path' },
    { lane: 0, dot: 'off', up: 'off', branch: { shape: 'curve', tone: 'path' } },
    { lane: 1, dot: 'path', up: 'path', down: 'path' },
    { lane: 1, dot: 'current', up: 'path' },
  ]);
});

test('rewound past two: the branch runs by the second', () => {
  const lines = checkpointLines([done, { ...done, abandoned: true }, { ...done, abandoned: true }, done]);
  assert.deepEqual(lines[1].branch, { shape: 'curve', tone: 'path' });
  assert.deepEqual(lines[2], { lane: 0, dot: 'off', up: 'off', branch: { shape: 'through', tone: 'path' } });
  assert.deepEqual(lines[3], { lane: 1, dot: 'current', up: 'path' });
});
