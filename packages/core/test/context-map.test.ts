import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contextLayout, contextLevel, squarify } from '../src/context-map.ts';

test('squarify keeps tiles close to square and fills the box', () => {
  const rects = squarify([6, 6, 4, 3, 2, 2, 1], { x: 0, y: 0, w: 6, h: 4 });
  const area = rects.reduce((sum, r) => sum + r.w * r.h, 0);
  assert.ok(Math.abs(area - 24) < 1e-9);
  assert.deepEqual(rects[0], { x: 0, y: 0, w: 3, h: 2 });
  assert.deepEqual(rects[1], { x: 0, y: 2, w: 3, h: 2 });
});

const P = (id: string, tokens: number, group: string) => ({ id, tokens, group });
const filling = [
  P('receipt', 23800, 'file'),
  P('payment', 17600, 'file'),
  P('stripe', 11800, 'file'),
  P('checkout', 8200, 'file'),
  P('run', 22400, 'result'),
  P('run-20', 21200, 'result'),
  P('search', 15600, 'result'),
  P('chat', 36500, 'context'),
  P('tools', 14800, 'context'),
  P('system', 6200, 'context'),
  P('memory', 4000, 'context'),
];

test('contextLayout: columns by group as wide as their share, squarified inside, free space last', () => {
  const { tiles, free, used } = contextLayout(filling, 200000, 608, 232);
  assert.equal(used, 182100);
  // As drawn in Figma (Context Map, Filling): two files side by side over two more, the chat over the tools.
  assert.deepEqual(tiles.receipt, { x: 2, y: 2, w: 103.3, h: 152.4 });
  assert.deepEqual(tiles.stripe, { x: 2, y: 158.4, w: 106.1, h: 71.6 });
  assert.equal(tiles.run.x, 188.7);
  assert.ok(tiles.system.y < tiles.memory.y && tiles.system.x === tiles.memory.x, 'the system prompt sits over the memory');
  assert.deepEqual(free, { x: 555.6, y: 2, w: 50.4, h: 228 });
});

test('contextLayout keeps room for the free space label; contextLevel warns from 80% and compacts at the limit', () => {
  const full = contextLayout([...filling, P('more', 12000, 'result')], 200000, 608, 232);
  assert.equal(full.free?.w, 44);
  assert.equal(contextLevel(150000, 200000), 'ok');
  assert.equal(contextLevel(182000, 200000), 'warn');
  assert.equal(contextLevel(194000, 200000), 'full');
});
