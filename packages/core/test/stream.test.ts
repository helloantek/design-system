import assert from 'node:assert/strict';
import { test } from 'node:test';
import { streamShows, streamTarget } from '../src/stream.ts';

test('streamShows: everyone shows all; a filter shows messages from or to it, and no events', () => {
  const coderToWriter = { from: 'coder', to: 'writer' };
  assert.equal(streamShows(coderToWriter, 'everyone'), true);
  assert.equal(streamShows(null, 'everyone'), true);
  assert.equal(streamShows(coderToWriter, 'writer'), true);
  assert.equal(streamShows(coderToWriter, 'coder'), true);
  assert.equal(streamShows(coderToWriter, 'researcher'), false);
  assert.equal(streamShows(null, 'writer'), false);
  assert.equal(streamShows({ from: 'you', to: 'orchestrator' }, 'you'), true);
  assert.equal(streamShows({ from: 'orchestrator', to: 'everyone' }, 'you'), false);
});

test('streamTarget: the agent you answer, else the filtered agent, else everyone', () => {
  assert.equal(streamTarget('everyone'), 'everyone');
  assert.equal(streamTarget('you'), 'everyone');
  assert.equal(streamTarget('writer'), 'writer');
  assert.equal(streamTarget('writer', 'coder'), 'coder');
  assert.equal(streamTarget('everyone', null), 'everyone');
});
