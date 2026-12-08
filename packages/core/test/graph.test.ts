import assert from 'node:assert/strict';
import { test } from 'node:test';
import { busPaths, graphKeyTarget, graphRoutes, pulseDash, roundedPath, routeLength, samePoints, simplifyRoute, type Point } from '../src/graph.ts';

test('simplifyRoute: drops repeated points and points on a straight run', () => {
  assert.deepEqual(simplifyRoute([[0, 0], [0, 0], [5, 0], [10, 0], [10, 10]]), [[0, 0], [10, 0], [10, 10]]);
  assert.deepEqual(simplifyRoute([[3, 3]]), [[3, 3]]);
});

test('roundedPath: straight lines stay straight, corners get a quadratic curve of the radius', () => {
  assert.equal(roundedPath([[0, 0], [40, 0]]), 'M0 0L40 0');
  assert.equal(roundedPath([[0, 0], [40, 0], [40, 40]]), 'M0 0L32 0Q40 0 40 8L40 40');
  assert.equal(roundedPath([[0, 0]]), '');
});

test('roundedPath: a short middle segment shares itself between its two corners', () => {
  // A 6 px jog: each corner takes 3 px of it.
  assert.equal(roundedPath([[0, 0], [20, 0], [20, 6], [40, 6]]), 'M0 0L17 0Q20 0 20 3L20 3Q20 6 23 6L40 6');
});

test('routeLength: sums the segments', () => {
  assert.equal(routeLength([[0, 0], [30, 0], [30, 40]]), 70);
  assert.equal(routeLength([]), 0);
});

test('busPaths: a vertical bus turns its outermost taps into the trunk and gives the others straight stubs', () => {
  // Tool Access Map, left: three tools at x 0, the agent at x 44; trunk at x 22.
  const { trunk, stubs } = busPaths([[0, 10], [0, 70], [0, 130], [44, 70]], { trunk: 22 });
  assert.equal(trunk, 'M0 10L14 10Q22 10 22 18L22 122Q22 130 14 130L0 130');
  assert.deepEqual(stubs, [null, 'M0 70L22 70', null, 'M44 70L22 70']);
});

test('busPaths: a detached tap stretches the trunk but gets a stub of its own', () => {
  // Tool Access Map, right: the agent at x 0, a tool it may use at the top, a denied one at the bottom.
  const { trunk, stubs } = busPaths([{ at: [0, 66] }, { at: [44, 0] }, { at: [44, 133], detached: true }], { trunk: 22 });
  assert.equal(trunk, 'M44 0L30 0Q22 0 22 8L22 133');
  assert.deepEqual(stubs, ['M0 66L22 66', null, 'M44 133L22 133']);
});

test('busPaths: a horizontal bus, the parent above on the trunk axis, children below', () => {
  // Agent Tree: the orchestrator's bottom at (304, 0), its sub-agents' tops at y 24; trunk at y 12.
  const { trunk, stubs } = busPaths([[304, 0], [96, 24], [304, 24], [512, 24]], { trunk: 12, axis: 'x' });
  assert.equal(trunk, 'M96 24L96 20Q96 12 104 12L504 12Q512 12 512 20L512 24');
  assert.deepEqual(stubs, ['M304 0L304 12', null, 'M304 24L304 12', null]);
});

test('busPaths: a tap on the trunk only extends it (a rail down from a card)', () => {
  const { trunk, stubs } = busPaths([[10, 0], [20, 66], [20, 204]], { trunk: 10 });
  assert.equal(trunk, 'M10 0L10 196Q10 204 18 204L20 204');
  assert.deepEqual(stubs, [null, 'M20 66L10 66', null]);
  assert.deepEqual(busPaths([], { trunk: 0 }), { trunk: '', stubs: [] });
});

test('graphRoutes: straight when nodes line up, an elbow halfway across otherwise', () => {
  const nodes = {
    orch: { x: 325, y: 240, half: 22 },
    writer: { x: 230, y: 150, half: 19 },
    slack: { x: 64, y: 150, half: 15 },
    notion: { x: 420, y: 48, half: 15 },
    res: { x: 420, y: 150, half: 19 },
  };
  const [a, b, c] = graphRoutes(nodes, [
    { from: 'slack', to: 'writer' },
    { from: 'orch', to: 'writer' },
    { from: 'notion', to: 'res' },
  ]);
  assert.deepEqual(a, [[79, 150], [211, 150]]);
  assert.deepEqual(b, [[303, 240], [276, 240], [276, 150], [249, 150]]);
  assert.deepEqual(c, [[420, 63], [420, 131]]);
});

test('graphRoutes: a link out of the bottom of a node starts below its labels', () => {
  const nodes = { coder: { x: 230, y: 320, half: 19, below: 50 }, github: { x: 230, y: 420, half: 15, below: 30 } };
  assert.deepEqual(graphRoutes(nodes, [{ from: 'coder', to: 'github' }])[0], [[230, 389], [230, 405]]);
});

test('graphRoutes: links that share a side leave it side by side, ordered so they do not cross', () => {
  const nodes = { orch: { x: 325, y: 240, half: 22 }, writer: { x: 230, y: 150, half: 19 }, coder: { x: 230, y: 320, half: 19 } };
  const [up, down] = graphRoutes(nodes, [
    { from: 'orch', to: 'coder' },
    { from: 'orch', to: 'writer' },
  ]).map((route) => route?.[0]);
  assert.deepEqual(down, [303, 232]);
  assert.deepEqual(up, [303, 248]);
});

test('graphRoutes: a corner route goes across, then into the node from above; unknown nodes get no route', () => {
  const nodes = { you: { x: 230, y: 48, half: 15 }, orch: { x: 325, y: 240, half: 22 } };
  const [route, missing] = graphRoutes(nodes, [
    { from: 'you', to: 'orch', route: 'corner' },
    { from: 'you', to: 'nobody' },
  ]);
  assert.deepEqual(route, [[245, 48], [325, 48], [325, 218]]);
  assert.equal(missing, null);
});

test('pulseDash: a dash in the middle at rest, an animation from before the start to past the end', () => {
  assert.deepEqual(pulseDash(100), { dasharray: '16 100', rest: '-42', from: '16', to: '-100' });
  assert.equal(pulseDash(10).dasharray, '16 16');
});

test('graphKeyTarget: the nearest node that way, in line first; Home and End', () => {
  const points: Point[] = [
    [100, 100],
    [200, 100],
    [100, 200],
    [160, 60],
    [400, 300],
  ];
  assert.equal(graphKeyTarget(points, 0, 'ArrowRight'), 1);
  assert.equal(graphKeyTarget(points, 0, 'ArrowDown'), 2);
  assert.equal(graphKeyTarget(points, 0, 'ArrowLeft'), null);
  assert.equal(graphKeyTarget(points, 1, 'ArrowLeft'), 0);
  assert.equal(graphKeyTarget(points, 1, 'ArrowUp'), 3);
  assert.equal(graphKeyTarget(points, 2, 'Home'), 0);
  assert.equal(graphKeyTarget(points, 2, 'End'), 4);
  assert.equal(graphKeyTarget(points, 0, 'Enter'), null);
  assert.equal(graphKeyTarget([], 0, 'ArrowRight'), null);
});

test('samePoints: equal drawings', () => {
  assert.equal(samePoints([[1, 2]], [[1, 2]]), true);
  assert.equal(samePoints([[1, 2]], [[1, 3]]), false);
  assert.equal(samePoints(null, [[1, 2]]), false);
  assert.equal(samePoints(null, null), true);
});
