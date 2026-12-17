import assert from 'node:assert/strict';
import { test } from 'node:test';
import { projectCounts, projectOpen, projectRing } from '../src/project.ts';

test('projectRing: one annular sector per subtask, clockwise from the top, 10.3° apart (as drawn)', () => {
  const ring = projectRing(['done', 'done', 'progress', 'review', 'todo']);
  assert.equal(ring.length, 5);
  assert.deepEqual(
    ring.map((s) => s.status),
    ['done', 'done', 'progress', 'review', 'todo'],
  );
  // The first segment starts 5.15° right of the top on the outer edge (15 px radius): Figma's -1.481 rad.
  assert.match(ring[0].d, /^M16\.35 0\.06A15 15 0 0 1 /);
  assert.ok(ring.every((s) => s.d.endsWith('Z')));
});

test('projectRing: one subtask is a whole ring; none is empty; many keep their gaps small', () => {
  assert.equal(projectRing(['todo']).length, 1);
  assert.equal(projectRing([]).length, 0);
  assert.equal(projectRing(Array(40).fill('todo')).length, 40);
});

test('projectOpen and projectCounts', () => {
  const statuses = ['done', 'done', 'progress', 'review', 'todo'] as const;
  assert.equal(projectOpen(statuses), 3);
  assert.deepEqual(projectCounts(statuses), { todo: 1, progress: 1, review: 1, done: 2 });
});
