import assert from 'node:assert/strict';
import { test } from 'node:test';
import { artifactBlocks, artifactChanges, artifactLines, citedPage, editPin, sourceRows, togglePin, unpin } from '../src/index.ts';

const V1 = '# Notes\n\nSeven patterns.\n\n## New\n- One\n- Two\n';
const V2 = '# Notes\n\nAgents work in your tools.\n\n## New\n- One\n- Two, and three\n\nReleased 1 January\n';

test('artifactLines: a document loses its marks and empty lines, code keeps every line', () => {
  assert.deepEqual(
    artifactLines(V1, 'document').map((l) => [l.type, l.text]),
    [
      ['title', 'Notes'],
      ['text', 'Seven patterns.'],
      ['heading', 'New'],
      ['item', 'One'],
      ['item', 'Two'],
    ],
  );
  assert.deepEqual(
    artifactLines('a {\n\n  b\n}\n', 'code').map((l) => [l.number, l.text]),
    [
      [1, 'a {'],
      [2, ''],
      [3, '  b'],
      [4, '}'],
    ],
  );
  assert.deepEqual(artifactLines('', 'code'), []);
  assert.deepEqual(artifactLines('-', 'document')[0], { type: 'item', text: '', number: 1 }, 'a bullet whose text has not come yet');
  assert.equal(artifactLines('#hashtag', 'document')[0].type, 'text');
});

test('artifactBlocks: bullets in a row are one list', () => {
  assert.deepEqual(
    artifactBlocks(artifactLines(V1, 'document')).map((b) => [b.list, b.lines.map((l) => l.index)]),
    [
      [false, [0]],
      [false, [1]],
      [false, [2]],
      [true, [3, 4]],
    ],
  );
});

test('artifactChanges: new and reworded lines are marked, the first version has none', () => {
  const [a, b] = [artifactLines(V1, 'document'), artifactLines(V2, 'document')];
  assert.deepEqual(artifactChanges(b, a), { changed: [false, true, false, false, true, true], count: 3, removed: 0 });
  assert.deepEqual(artifactChanges(a, undefined), { changed: [false, false, false, false, false], count: 0, removed: 0 });
  assert.equal(artifactChanges(a.slice(0, 3), a).removed, 2);
  assert.deepEqual(artifactChanges(a, []), { changed: [true, true, true, true, true], count: 5, removed: 0 });
  assert.equal(artifactChanges([], a).removed, 5);
});

const pages = [
  { page: 1, passages: [{ text: 'cover' }] },
  { page: 9, passages: [{ text: 'd', citation: 'd' }] },
  { page: 3, passages: [{ text: 'x' }, { text: 'a', citation: 'a' }] },
  { page: 4, passages: [{ text: 'b', citation: 'b' }, { text: 'old', citation: 'gone' }] },
  { page: 7, passages: [{ text: 'c is not here any more' }] },
];
const citations = [
  { id: 'a', page: 3 },
  { id: 'b', page: 4 },
  { id: 'c', page: 7 },
  { id: 'd', page: 9 },
];

test('sourceRows: cited pages in order (also one whose passage has gone), the pages between them folded', () => {
  assert.deepEqual(
    sourceRows(pages, citations).map((r) => (r.type === 'page' ? r.page.page : `${r.from}–${r.to}`)),
    [3, 4, '5–6', 7, '8–8', 9],
  );
});

test('citedPage: null once the passage has left the document', () => {
  assert.equal(citedPage(pages, 'd'), 9);
  assert.equal(citedPage(pages, 'c'), null);
  assert.equal(citedPage(pages, undefined), null, 'a plain paragraph is no citation');
});

test('pins: a fact goes on top, comes off, and is edited only to something new', () => {
  const one = togglePin([], { id: 'budget', label: 'Budget €900', text: 'Budget is €900' });
  assert.deepEqual(one, [{ id: 'budget', text: 'Budget is €900', uses: 0 }]);
  const two = togglePin(one, { id: 'two', label: 'For two' });
  assert.deepEqual(two.map((p) => p.text), ['For two', 'Budget is €900']);
  assert.deepEqual(togglePin(two, { id: 'budget', label: '' }).map((p) => p.id), ['two']);
  assert.deepEqual(unpin(two, 'two'), one);
  assert.equal(editPin(two, 'budget', '  '), two);
  assert.equal(editPin(two, 'budget', 'Budget is €900 '), two);
  assert.deepEqual(editPin(one, 'budget', ' Budget is €1,100 '), [{ id: 'budget', text: 'Budget is €1,100', uses: 0 }]);
});
