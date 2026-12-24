import { signal } from '@angular/core';
import { decideHunk, rejectUndecidedHunks, type HunkVerdict } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsChangesetReview, type ChangesetFile, type ChangesetReviewStatus } from './changeset-review';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8098-15449';

const meta = {
  title: 'Patterns/Changeset Review',
  decorators: [moduleMetadata({ imports: [DsChangesetReview] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Changeset Review** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsChangesetReview>\` with the same markup and \`ds-changeset\` classes as the React ChangesetReview. Give it the \`branch\` and the \`[files]\` with their hunks; \`[(openFile)]\` opens one, \`(decide)\` reports Accept, Reject and Undo, \`(reasonChange)\` a rejected hunk's reason, \`(rejectRest)\`, \`(sendBack)\` and \`(apply)\` the footer; \`status="applied"\` folds it to a line with the \`commit\` and \`(undo)\`. \`changesetCount\`, \`decideHunk\` and \`rejectUndecidedHunks\` from \`@helloantek/ds-core\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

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

type Start = 'reviewing' | 'rejected' | 'decided' | 'applied';

const starting = (start: Start) => {
  let files = decideHunk(FILES, 'vat-1', 'accepted');
  if (start === 'reviewing') return files;
  files = decideHunk(files, 'vat-2', 'rejected').map((f) => ({ ...f, hunks: f.hunks.map((h) => (h.id === 'vat-2' ? { ...h, reason: 'Keep Math.round here – finance rounds half up.' } : h)) }));
  if (start === 'rejected') return files;
  return ['credit-1', 'test-1', 'changelog-1'].reduce((all, id) => decideHunk(all, id, 'accepted'), files);
};


/** The React stories' VatRoundingReview: Accept, Reject and Undo per hunk, Reject the rest, Apply, Undo. */
class VatRoundingReview {
  readonly files = signal<ChangesetFile[]>([]);
  readonly status = signal<ChangesetReviewStatus>('reviewing');
  readonly open: string | null;
  constructor(start: Start = 'reviewing') {
    this.files.set(starting(start));
    this.status.set(start === 'applied' ? 'applied' : 'reviewing');
    this.open = start === 'decided' || start === 'applied' ? null : 'vat';
  }
  decide(e: { hunkId: string; verdict: HunkVerdict | undefined }) {
    this.files.set(decideHunk(this.files(), e.hunkId, e.verdict));
  }
  reason(e: { hunkId: string; reason: string }) {
    this.files.set(this.files().map((f) => ({ ...f, hunks: f.hunks.map((h) => (h.id === e.hunkId ? { ...h, reason: e.reason } : h)) })));
  }
  rejectRest() {
    this.files.set(rejectUndecidedHunks(this.files()));
  }
}

const card = (s: string) => `
  <section dsChangesetReview branch="fix/vat-rounding" commit="a1b2c3d" [files]="${s}.files()" [status]="${s}.status()" [openFile]="${s}.open"
    (decide)="${s}.decide($event)" (reasonChange)="${s}.reason($event)" (rejectRest)="${s}.rejectRest()"
    (apply)="${s}.status.set('applied')" (undo)="${s}.status.set('reviewing')"></section>`;
const story = (start?: Start): StoryObj => ({
  render: () => ({ props: { s: new VatRoundingReview(start) }, template: `<div style="width: 640px;">${card('s')}</div>` }),
});

/** Accept, reject and undo hunks; reject the rest; apply. */
export const Playground = story();

/** Figma's Reviewing: a file open, one hunk decided, the next waits. */
export const Reviewing = story('reviewing');

/** Figma's Rejected: the hunk steps back, and the agent can be told why. */
export const Rejected = story('rejected');

/** Figma's All decided: each file sums up its verdicts. */
export const AllDecided = story('decided');

/** Figma's Applied: one line with the commit. */
export const Applied = story('applied');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new VatRoundingReview('rejected'), b: new VatRoundingReview('decided'), c: new VatRoundingReview('rejected'), d: new VatRoundingReview('decided') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('c')}${card('d')}</div>
      </div>`,
  }),
};
