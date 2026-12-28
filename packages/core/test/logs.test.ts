import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterLogs, logCounts, logKeyTarget, logLinesSince, logMatches, logText, type LogLineLike } from '../src/logs.ts';

const lines: LogLineLike[] = [
  { id: 'a', time: '12:04:31.220', level: 'info', source: 'fetch', message: 'GET /contacts?page=41' },
  { id: 'b', time: '12:04:31.602', level: 'warn', source: 'rate', message: '429, retry in 2 s' },
  { id: 'c', time: '12:04:34.020', level: 'error', source: 'write', message: 'Duplicate key', details: ['at batch 42'] },
];

test('filterLogs keeps a level and the words, whatever their case', () => {
  assert.deepEqual(logCounts(lines), { all: 3, debug: 0, info: 1, warn: 1, error: 1 });
  assert.deepEqual(filterLogs(lines, 'error', '').map((l) => l.id), ['c']);
  assert.deepEqual(filterLogs(lines, 'all', ' duplicate ').map((l) => l.id), ['c']);
  assert.deepEqual(filterLogs(lines, 'info', 'duplicate'), []);
});

test('logMatches cuts a message at every match and keeps its own case', () => {
  assert.deepEqual(logMatches('Page=4 page=4', 'page'), [
    { text: 'Page', match: true },
    { text: '=4 ', match: false },
    { text: 'page', match: true },
    { text: '=4', match: false },
  ]);
  assert.deepEqual(logMatches('abc', ' '), [{ text: 'abc', match: false }]);
});

test('logLinesSince counts what came after a line; logText writes details under it', () => {
  assert.equal(logLinesSince(lines, 'a'), 2);
  assert.equal(logLinesSince(lines, 'gone'), 0);
  assert.equal(logText([lines[2]]), '12:04:34.020 ERROR write Duplicate key\n  at batch 42');
});

test('logKeyTarget stays inside the list', () => {
  assert.equal(logKeyTarget('ArrowDown', 2, 3), 2);
  assert.equal(logKeyTarget('PageUp', 15, 30), 5);
  assert.equal(logKeyTarget('End', 0, 30), 29);
  assert.equal(logKeyTarget('x', 0, 30), undefined);
  assert.equal(logKeyTarget('Home', 0, 0), undefined);
});
