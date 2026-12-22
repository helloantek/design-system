import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptsFile, fileProblem, formatFileSize, megabytes, secondsLeft, uploadCounts, uploadPercent } from '../src/uploads.ts';

test('formatFileSize: bytes, whole kilobytes, one decimal under 10 MB', () => {
  assert.equal(formatFileSize(12), '12 B');
  assert.equal(formatFileSize(860 * 1024), '860 KB');
  assert.equal(formatFileSize(megabytes(4.2)), '4.2 MB');
  assert.equal(formatFileSize(megabytes(38.4)), '38 MB');
  assert.equal(formatFileSize(megabytes(1536)), '1.5 GB');
});

test('acceptsFile: by extension, any case, with or without the dot; no list accepts all', () => {
  assert.equal(acceptsFile('Q3-Board-Report.PDF', ['pdf', '.png']), true);
  assert.equal(acceptsFile('notes.txt', ['pdf', 'png']), false);
  assert.equal(acceptsFile('notes.txt'), true);
});

test('fileProblem: the type first, then the size', () => {
  const opts = { accept: ['pdf', 'mp4'], maxBytes: megabytes(25) };
  assert.equal(fileProblem({ name: 'Product-Demo.mp4', size: megabytes(80) }, opts), 'size');
  assert.equal(fileProblem({ name: 'setup.exe', size: 10 }, opts), 'type');
  assert.equal(fileProblem({ name: 'Q3-Board-Report.pdf', size: megabytes(4.2) }, opts), null);
});

test('uploadCounts: done, failed and what still runs', () => {
  assert.deepEqual(uploadCounts([{ status: 'done' }, { status: 'done' }, { status: 'uploading' }, { status: 'waiting' }]), { total: 4, done: 2, failed: 0, running: 2 });
  assert.deepEqual(uploadCounts([{ status: 'done' }, { status: 'failed' }]), { total: 2, done: 1, failed: 1, running: 0 });
});

test('secondsLeft and uploadPercent', () => {
  assert.equal(secondsLeft(62, 100, 10), 4);
  assert.equal(secondsLeft(100, 100, 0), 0);
  assert.equal(secondsLeft(0, 100, 0), null);
  assert.equal(uploadPercent(62, 100), 62);
  assert.equal(uploadPercent(5, 0), 0);
});
