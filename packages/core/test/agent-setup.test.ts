import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agentTakesWork, automationLinkState, automationStepStates, galleryShows, runStepStates, sameToolSettings, textCount, toolChangesData, toolMatches } from '../src/index.ts';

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

test('toolChangesData: an on tool that writes, or reads and writes', () => {
  const settings = { on: ['read', 'upload', 'delete', 'inbox'], access: { inbox: 'read' as const } };
  assert.equal(toolChangesData({ id: 'read', scope: 'read' }, settings), false);
  assert.equal(toolChangesData({ id: 'upload', scope: 'both' }, settings), true, 'both defaults to read and write');
  assert.equal(toolChangesData({ id: 'inbox', scope: 'both' }, settings), false, 'Read only');
  assert.equal(toolChangesData({ id: 'delete', scope: 'write' }, settings), true);
  assert.equal(toolChangesData({ id: 'send', scope: 'write' }, settings), false, 'off');
});

test('sameToolSettings: the same tools on, with the same access where it matters', () => {
  const tools = [{ id: 'a', scope: 'both' as const }, { id: 'b', scope: 'write' as const }];
  assert.equal(sameToolSettings({ on: ['a'], access: {} }, { on: ['a'], access: { a: 'write' } }, tools), true);
  assert.equal(sameToolSettings({ on: ['a'], access: {} }, { on: ['a'], access: { a: 'read' } }, tools), false);
  assert.equal(sameToolSettings({ on: [], access: { a: 'read' } }, { on: [], access: {} }, tools), true, 'access of an off tool does not count');
  assert.equal(sameToolSettings({ on: ['b'], access: {} }, { on: [], access: {} }, tools), false);
});

test('toolMatches: every word in the name or the description', () => {
  const tool = { name: 'Send replies', description: 'Answer customers by email' };
  assert.equal(toolMatches(tool, 'send'), true);
  assert.equal(toolMatches(tool, 'EMAIL send'), true);
  assert.equal(toolMatches(tool, 'files'), false);
  assert.equal(toolMatches(tool, '  '), true);
});

test('automationStepStates and automationLinkState: a run lights the way to its step, a break turns red', () => {
  const running = automationStepStates(3, { running: 1 });
  assert.deepEqual(running, ['done', 'running', 'waiting']);
  assert.deepEqual([0, 1].map((i) => automationLinkState(running, i)), ['active', 'idle']);
  const failed = automationStepStates(3, { failed: 2 });
  assert.deepEqual(failed, ['idle', 'idle', 'failed']);
  assert.deepEqual([0, 1].map((i) => automationLinkState(failed, i)), ['idle', 'failed']);
  assert.deepEqual(automationStepStates(2), ['idle', 'idle']);
});
