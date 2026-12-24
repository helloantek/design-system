import { decideHunk, rejectUndecidedHunks } from '@helloantek/ds-core';
import { useState } from 'react';
import { ChangesetReview, type ChangesetFile, type ChangesetReviewStatus } from './ChangesetReview';

// Figma's Changeset Review sample (8098:15449): the agent's fix for VAT rounding, in four files. One component drives
// every state, so the stories, the visual check and the Angular build show the same card.

const FILES: ChangesetFile[] = [
  {
    id: 'vat',
    path: 'src/invoice/vat.ts',
    added: 12,
    removed: 4,
    hunks: [
      {
        id: 'vat-1',
        range: '@@ -12,6 +12,7 @@ export function lineVat',
        lines: [
          { type: 'context', text: '  const net = line.price * line.qty;' },
          { type: 'removed', text: '  return Math.round(net * rate * 100) / 100;' },
          { type: 'added', text: '  const vat = net * rate;' },
          { type: 'added', text: '  return roundHalfEven(vat, 2);' },
        ],
      },
      {
        id: 'vat-2',
        range: '@@ -40,3 +41,8 @@',
        lines: [
          { type: 'context', text: '}' },
          { type: 'added', text: '' },
          { type: 'added', text: 'export function roundHalfEven(value: number, digits: number) {' },
          { type: 'added', text: '  const f = 10 ** digits;' },
          { type: 'added', text: '  return Math.round(value * f) / f;' },
          { type: 'added', text: '}' },
        ],
      },
    ],
  },
  {
    id: 'credit-note',
    path: 'src/invoice/credit-note.ts',
    added: 8,
    removed: 3,
    hunks: [
      {
        id: 'credit-1',
        range: '@@ -21,5 +21,6 @@ export function creditVat',
        lines: [
          { type: 'context', text: '  const net = -line.price * line.qty;' },
          { type: 'removed', text: '  return Math.round(net * rate * 100) / 100;' },
          { type: 'added', text: '  return roundHalfEven(net * rate, 2);' },
        ],
      },
    ],
  },
  {
    id: 'test',
    path: 'test/invoice.test.ts',
    added: 22,
    removed: 0,
    hunks: [
      {
        id: 'test-1',
        range: '@@ -88,0 +88,22 @@',
        lines: [
          { type: 'added', text: "test('rounds half to even', () => {" },
          { type: 'added', text: '  assert.equal(roundHalfEven(0.125, 2), 0.12);' },
          { type: 'added', text: '});' },
        ],
      },
    ],
  },
  {
    id: 'changelog',
    path: 'CHANGELOG.md',
    added: 2,
    removed: 0,
    hunks: [
      {
        id: 'changelog-1',
        range: '@@ -1,2 +1,4 @@',
        lines: [
          { type: 'context', text: '# Changelog' },
          { type: 'added', text: '' },
          { type: 'added', text: '- VAT is rounded half to even on every line.' },
        ],
      },
    ],
  },
];

export type VatRoundingStart = 'reviewing' | 'rejected' | 'decided' | 'applied';

const starting = (start: VatRoundingStart) => {
  let files = decideHunk(FILES, 'vat-1', 'accepted');
  if (start === 'reviewing') return files;
  files = decideHunk(files, 'vat-2', 'rejected').map((f) => ({ ...f, hunks: f.hunks.map((h) => (h.id === 'vat-2' ? { ...h, reason: 'Keep Math.round here – finance rounds half up.' } : h)) }));
  if (start === 'rejected') return files;
  return ['credit-1', 'test-1', 'changelog-1'].reduce((all, id) => decideHunk(all, id, 'accepted'), files);
};

export interface VatRoundingReviewProps {
  /** Figma's state: a file open with one hunk decided, a hunk rejected, all decided, or applied. */
  start?: VatRoundingStart;
}

/** The VAT rounding fix in every state: Accept, Reject and Undo per hunk, Reject the rest, Apply, Undo. */
export function VatRoundingReview({ start = 'reviewing' }: VatRoundingReviewProps) {
  const [files, setFiles] = useState(() => starting(start));
  const [status, setStatus] = useState<ChangesetReviewStatus>(start === 'applied' ? 'applied' : 'reviewing');
  return (
    <ChangesetReview
      branch="fix/vat-rounding"
      files={files}
      status={status}
      commit="a1b2c3d"
      defaultOpenFile={start === 'decided' || start === 'applied' ? null : 'vat'}
      onDecide={(hunk, verdict) => setFiles(decideHunk(files, hunk, verdict))}
      onReasonChange={(hunk, reason) => setFiles(files.map((f) => ({ ...f, hunks: f.hunks.map((h) => (h.id === hunk ? { ...h, reason } : h)) })))}
      onRejectRest={() => setFiles(rejectUndecidedHunks(files))}
      onApply={() => setStatus('applied')}
      onUndo={() => setStatus('reviewing')}
    />
  );
}
