import assert from 'node:assert/strict';
import { test } from 'node:test';
import { workflowLabelAt, workflowLayout, workflowLinkState, workflowPath, workflowRoute } from '../src/workflow.ts';

const IDS = ['trig', 'ai', 'cond', 'send', 'post', 'backup', 'rest'];
const LINKS = [
  { from: 'trig', to: 'ai' },
  { from: 'ai', to: 'cond' },
  { from: 'cond', to: 'send' },
  { from: 'send', to: 'post' },
  { from: 'cond', to: 'backup' },
  { from: 'backup', to: 'rest' },
];

test('workflowLayout places the steps as Figma draws them', () => {
  assert.deepEqual(workflowLayout(IDS, LINKS, { top: 117 }), {
    trig: { x: 16, y: 117 },
    ai: { x: 160, y: 117 },
    cond: { x: 304, y: 117 },
    send: { x: 496, y: 30 },
    post: { x: 640, y: 30 },
    backup: { x: 496, y: 204 },
    rest: { x: 640, y: 204 },
  });
});

test('workflowLayout survives a cycle and an unlinked step', () => {
  const out = workflowLayout(['a', 'b', 'c'], [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }]);
  assert.equal(Object.keys(out).length, 3);
  assert.equal(out.c.x, 16);
});

test('workflowRoute is straight between level steps and bends 16 px out otherwise', () => {
  assert.deepEqual(workflowRoute({ x: 16, y: 117 }, { x: 160, y: 117 }), [[136, 158], [160, 158]]);
  const up = workflowRoute({ x: 304, y: 117 }, { x: 496, y: 30 });
  assert.deepEqual(up, [[424, 158], [440, 158], [440, 71], [496, 71]]);
  assert.match(workflowPath(up), /^M424 158L432 158Q440 158 440 150L440 79Q440 71 448 71L496 71$/);
  assert.deepEqual(workflowLabelAt(up), { x: 456, y: 47 });
});

test('workflowLinkState follows the step it leads to', () => {
  const states = { ai: 'running', cond: 'done', send: 'failed', post: 'skipped' } as const;
  assert.equal(workflowLinkState(states, 'ai'), 'active');
  assert.equal(workflowLinkState(states, 'cond'), 'done');
  assert.equal(workflowLinkState(states, 'send'), 'failed');
  assert.equal(workflowLinkState(states, 'post'), 'skipped');
  assert.equal(workflowLinkState(states, 'rest'), 'idle');
});

test('workflowDrag keeps a step inside the canvas; sameLayout compares places', async () => {
  const { workflowDrag, sameLayout } = await import('../src/workflow.ts');
  assert.deepEqual(workflowDrag({ x: 16, y: 117 }, 20.4, -500, { width: 790, height: 300 }), { x: 36, y: 0 });
  assert.deepEqual(workflowDrag({ x: 640, y: 204 }, 100, 100, { width: 790, height: 300 }), { x: 670, y: 218 });
  assert.equal(sameLayout({ a: { x: 1, y: 2 } }, { a: { x: 1, y: 2 } }), true);
  assert.equal(sameLayout({ a: { x: 1, y: 2 } }, { a: { x: 1, y: 3 } }), false);
});
