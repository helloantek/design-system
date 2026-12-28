import assert from 'node:assert/strict';
import { test } from 'node:test';
import { promptDiff, promptPicks, promptScoreBars, promptScoreChange } from '../src/index.ts';

test('promptDiff: whole changes, the words out before the words in, with counts', () => {
  const { parts, added, removed } = promptDiff('Answer in a friendly tone and list every option. Check the order.', 'Answer in a short, friendly tone and ask one question at a time. Check the order in the panel.');
  assert.deepEqual(parts, [
    { type: 'same', text: 'Answer in a ' },
    { type: 'added', text: 'short,' },
    { type: 'same', text: ' friendly tone and ' },
    { type: 'removed', text: 'list every option' },
    { type: 'same', text: ' ' },
    { type: 'added', text: 'ask one question at a time' },
    { type: 'same', text: '. Check the order ' },
    { type: 'added', text: 'in the panel' },
    { type: 'same', text: '.' },
  ]);
  assert.deepEqual([added, removed], [10, 3]);
});

test('promptDiff: equal, empty and wholly different texts', () => {
  assert.deepEqual(promptDiff('Be kind.\nBe brief.', 'Be kind.\nBe brief.'), { parts: [{ type: 'same', text: 'Be kind.\nBe brief.' }], added: 0, removed: 0 });
  assert.deepEqual(promptDiff('', 'Be kind'), { parts: [{ type: 'added', text: 'Be kind' }], added: 2, removed: 0 });
  assert.deepEqual(promptDiff('One', 'Two'), { parts: [{ type: 'removed', text: 'One' }, { type: 'same', text: ' ' }, { type: 'added', text: 'Two' }], added: 1, removed: 1 });
});

test('promptPicks: two at most, a third drops the oldest pick, ticking again lets go', () => {
  assert.deepEqual(promptPicks(['v14'], 'v12'), ['v14', 'v12']);
  assert.deepEqual(promptPicks(['v14', 'v12'], 'v11'), ['v12', 'v11']);
  assert.deepEqual(promptPicks(['v14', 'v12'], 'v14'), ['v12']);
});

test('promptScoreChange and promptScoreBars: against the version before, and bars that all show', () => {
  const versions = [{ score: 91 }, { score: 85 }, {}, { score: 83 }];
  assert.deepEqual([0, 1, 2, 3].map((i) => promptScoreChange(versions, i)), [6, undefined, undefined, undefined]);
  assert.deepEqual(promptScoreBars([78, 91]), [1 / 3, 1]);
  assert.deepEqual(promptScoreBars([80, 80]), [1, 1]);
});
