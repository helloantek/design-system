import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agentTakesWork, galleryShows, runStepStates, textCount } from '../src/index.ts';

test('agentTakesWork: a paused or offline agent waits', () => {
  assert.deepEqual((['ready', 'working', 'paused', 'offline'] as const).map(agentTakesWork), [true, true, false, false]);
});

test('galleryShows: all shows every agent, a category only its own', () => {
  const agent = { category: 'support' };
  assert.equal(galleryShows(agent, 'all'), true);
  assert.equal(galleryShows(agent, 'support'), true);
  assert.equal(galleryShows(agent, 'sales'), false);
});

test('runStepStates: done before the current step, waiting after it', () => {
  assert.deepEqual(runStepStates(3, -1), ['waiting', 'waiting', 'waiting']);
  assert.deepEqual(runStepStates(3, 1), ['done', 'running', 'waiting']);
  assert.deepEqual(runStepStates(3, 3), ['done', 'done', 'done']);
  assert.deepEqual(runStepStates(3, 7), ['done', 'done', 'done']);
});

test('textCount: groups thousands and says when the text is over', () => {
  assert.deepEqual(textCount(127, 1000), { text: '127 / 1,000', over: false });
  assert.deepEqual(textCount(1200, 1000), { text: '1,200 / 1,000', over: true });
});
