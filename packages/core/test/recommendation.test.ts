import assert from 'node:assert/strict';
import { test } from 'node:test';
import { markTerm, signalBars } from '../src/recommendation.ts';

test('signalBars: strong 3, fair 2, weak 1', () => {
  assert.equal(signalBars('strong'), 3);
  assert.equal(signalBars('fair'), 2);
  assert.equal(signalBars('weak'), 1);
});

test('markTerm splits around the first mention', () => {
  assert.deepEqual(markTerm('moving to Team plan saves about €96 a year.', 'Team plan'), ['moving to ', 'Team plan', ' saves about €96 a year.']);
  assert.deepEqual(markTerm('Team plan, Team plan', 'Team plan'), ['', 'Team plan', ', Team plan']);
  assert.deepEqual(markTerm('No mention here', 'Team plan'), ['No mention here', '', '']);
  assert.deepEqual(markTerm('Anything', ''), ['Anything', '', '']);
});
