import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileIconFor } from '../src/file-icon.ts';

test('fileIconFor: the variant for an extension, case-insensitive', () => {
  assert.equal(fileIconFor('acme-audit.pdf'), 'pdf');
  assert.equal(fileIconFor('Signups.CSV'), 'spreadsheet');
  assert.equal(fileIconFor('launch.key'), 'presentation');
  assert.equal(fileIconFor('notes.md'), 'document');
  assert.equal(fileIconFor('site-visit.mov'), 'video');
  assert.equal(fileIconFor('interview.m4a'), 'music');
  assert.equal(fileIconFor('whiteboard.png'), 'image');
  assert.equal(fileIconFor('backup.tar.gz'), 'archive');
  assert.equal(fileIconFor('zip'), 'archive');
});

test('fileIconFor: file when the extension is unknown or missing', () => {
  assert.equal(fileIconFor('LICENSE'), 'file');
  assert.equal(fileIconFor('data.bin'), 'file');
  assert.equal(fileIconFor(''), 'file');
});
