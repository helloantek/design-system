import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evalCompareCounts, evalCompareShows, evalVerdict } from '../src/index.ts';

const item = (before: boolean, after: boolean) => ({ before: { pass: before }, after: { pass: after } });

test('evalVerdict: a case that moved was fixed or regressed, the others keep passing or failing', () => {
  assert.deepEqual([item(false, true), item(true, false), item(true, true), item(false, false)].map(evalVerdict), ['fixed', 'regressed', 'pass', 'fail']);
});

test('evalCompareCounts and evalCompareShows agree: Changed moved, Failing fails in the candidate', () => {
  const cases = [item(false, true), item(true, false), item(true, true), item(false, false), item(true, false)];
  const counts = evalCompareCounts(cases);
  assert.deepEqual(counts, { all: 5, changed: 3, failing: 3, fixed: 1, regressed: 2 });
  for (const filter of ['all', 'changed', 'failing'] as const) assert.equal(cases.filter((c) => evalCompareShows(c, filter)).length, counts[filter]);
});
