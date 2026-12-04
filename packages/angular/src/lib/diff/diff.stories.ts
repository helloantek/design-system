import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { diffLines, type DiffRow } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsIcon } from '../slots/slots';
import { remix } from '../fixtures';
import { DsDiff, DsDiffActions, DsDiffFold, DsDiffLine, DsDiffSide, DsDiffSplit, DsDiffToken, DsDiffWord, type DiffLineType } from './diff';
import { Code, codeWithWords, highlight, lineAttrs, renderRows, wordRanges } from './diff.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=1699-2';

const meta = {
  title: 'Components/Diff',
  decorators: [moduleMetadata({ imports: [DsDiff, DsDiffLine, DsDiffFold, DsDiffActions, DsDiffSplit, DsDiffSide, DsDiffToken, DsDiffWord, DsIcon, DsButton] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Diff Line** and **Diff** ([open in Figma](${FIGMA_URL})) for Angular, with the same markup and \`ds-diff\` classes as the React components. \`<figure dsDiff>\` is the card (\`title\`, an icon marked \`dsIcon\`, \`added\` and \`removed\` counts, \`numbers\` \`both\` · \`single\`); \`<div dsDiffLine>\` is a line (\`type\` \`context\` · \`added\` · \`removed\` · \`empty\` · \`hunk\`, \`oldNumber\`/\`newNumber\` or \`number\`, the code as \`code\` or as content, indent guides from its leading spaces or \`indent\`); \`<button dsDiffFold>\` (Type=Folded) shows unchanged lines; \`<div dsDiffActions>\` (Type=Actions) holds buttons under a change; \`<div dsDiffSplit>\` with two \`<div dsDiffSide>\` shows old and new side by side. \`<span dsDiffToken="keyword">\` colours syntax and \`<mark dsDiffWord>\` marks a changed word. ds-core's \`diffLines(before, after)\` and \`diffWords(line, other)\` compute the lines and changed words from two versions. The highlighter in the stories is a small demo, not part of the library.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(520px, calc(100vw - 32px)), as the CSSOM serialises React's inline style.
const width = (w = 520) => `width: min(${w}px, -32px + 100vw);`;
const codeIcon = remix('codeSSlash', 'dsIcon');

/** dsDiffLines from compact rows: [type, number, code]. */
function lines(c: Code, rows: [DiffRow['type'], number, string][]) {
  return renderRows(
    c,
    rows.map(([type, n, text]) => ({ type, oldNumber: n, newNumber: n, text })),
  );
}

type PlaygroundArgs = { type: DiffLineType; numbers: 'both' | 'single'; code: string; guides: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { type: 'added', numbers: 'both', code: '  const saved = await api.save(note)', guides: true },
  argTypes: {
    type: { name: 'Type', control: 'inline-radio', options: ['context', 'added', 'removed', 'empty', 'hunk'] },
    numbers: { name: 'Numbers', control: 'inline-radio', options: ['both', 'single'] },
    code: { name: 'Code' },
    guides: { name: 'Indent guides' },
  },
  render: ({ type, numbers, code, guides }) => {
    const c = new Code();
    const first = lineAttrs({ oldNumber: 17, newNumber: 17, number: 17, indent: guides ? undefined : 0 });
    const second = lineAttrs({ type, oldNumber: type === 'added' ? undefined : 18, newNumber: type === 'removed' ? undefined : 18, number: 18, indent: guides ? code.length - code.trimStart().length : 0 });
    return {
      props: { t: c.t, numbers },
      template: `<figure dsDiff style="${width()}" title="src/notes/sync.ts" [added]="1" [removed]="0" [numbers]="numbers">${codeIcon}
        <div dsDiffLine ${first}>${c.text('for (const note of queue) {')}</div>
        <div dsDiffLine ${second}>${type === 'hunk' ? c.text(code) : highlight(c, code).join('')}</div>
      </figure>`,
    };
  },
};

/** Figma demo "Diff": a change that retries a failed save, in one column of numbers. */
export const Demo: StoryObj = {
  render: () => {
    const c = new Code();
    return {
      props: { t: c.t },
      template: `<figure dsDiff style="${width()}" title="src/notes/sync.ts" [added]="5" [removed]="1" numbers="single">${codeIcon}${lines(c, [
        ['context', 18, '  for (const note of queue) {'],
        ['removed', 19, '    await api.save(note)'],
        ['added', 19, '    const saved = await api.save(note).catch(() => null)'],
        ['added', 20, '    if (!saved) {'],
        ['added', 21, '      offline.push(note)'],
        ['added', 22, '      continue'],
        ['added', 23, '    }'],
        ['context', 24, '    synced.add(note.id)'],
        ['context', 25, '  }'],
      ])}</figure>`,
    };
  },
};

/** One side of the split demo: rows with a type, number and code; `empty` and `hunk` rows take no number. */
function side(c: Code, rows: [DiffLineType, number | null, string][]) {
  const asRows: DiffRow[] = rows.map(([type, n, text]) => ({ type: type === 'added' || type === 'removed' ? type : 'context', newNumber: n ?? undefined, oldNumber: n ?? undefined, text }));
  return rows
    .map(([type, n, text], i) => {
      const attrs = lineAttrs({ type, number: type === 'hunk' ? undefined : (n ?? undefined), indent: text.length - text.trimStart().length });
      return `<div dsDiffLine ${attrs}>${type === 'hunk' ? c.text(text) : codeWithWords(c, text, type === 'empty' ? [] : wordRanges(asRows)[i])}</div>`;
    })
    .join('\n');
}

/** Figma demo "Split": the old file on the left, the new one on the right. */
export const Split: StoryObj = {
  render: () => {
    const c = new Code();
    const before = side(c, [
      ['context', 4, 'export function invoiceTotal(items: LineItem[]) {'],
      ['removed', 5, '  let total = 0'],
      ['removed', 6, '  for (const item of items) total += item.price'],
      ['removed', 7, '  return total'],
      ['empty', null, ''],
      ['context', 8, '}'],
      ['context', 9, 'export function dueDate(issued: Date) {'],
      ['hunk', null, '@@ -21,3 +22,3 @@'],
      ['context', 21, 'export function invoiceTitle(invoice: Invoice) {'],
      ['removed', 22, '  return "Invoice " + invoice.number'],
      ['context', 23, '}'],
    ]);
    const after = side(c, [
      ['context', 4, 'export function invoiceTotal(items: LineItem[]) {'],
      ['added', 5, '  return items.reduce('],
      ['added', 6, '    (total, item) => total + item.price * item.quantity,'],
      ['added', 7, '    0'],
      ['added', 8, '  )'],
      ['context', 9, '}'],
      ['context', 10, 'export function dueDate(issued: Date) {'],
      ['hunk', null, '@@ -21,3 +22,3 @@'],
      ['context', 22, 'export function invoiceTitle(invoice: Invoice) {'],
      ['added', 23, '  return `Invoice ${invoice.number} · ${invoice.customer}`'],
      ['context', 24, '}'],
    ]);
    return {
      props: { t: c.t },
      template: `<figure dsDiff style="${width(600)}" title="src/billing/invoice.ts" [added]="5" [removed]="4">${codeIcon}<div dsDiffSplit><div dsDiffSide>${before}</div><div dsDiffSide>${after}</div></div></figure>`,
    };
  },
};

const PACKAGE_BEFORE = `{
  "name": "notes-app",
  "version": "2.3.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build"
  },
  "dependencies": {
    "next": "15.4.0",
    "react": "19.1.0"
  }
}`;

const PACKAGE_AFTER = `{
  "name": "notes-app",
  "version": "2.4.0",
  "private": true,
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "test": "vitest"
  },
  "dependencies": {
    "next": "16.0.0",
    "react": "19.2.0"
  }
}`;

/** Figma demo "From two versions": diffLines and diffWords compute the lines and changed words from two package.json files. */
export const FromTwoVersions: StoryObj = {
  render: () => {
    const c = new Code();
    const rows = diffLines(PACKAGE_BEFORE, PACKAGE_AFTER);
    return {
      props: { t: c.t },
      template: `<figure dsDiff style="${width(440)}" title="package.json" [added]="${rows.filter((r) => r.type === 'added').length}" [removed]="${rows.filter((r) => r.type === 'removed').length}">${remix('fileCode', 'dsIcon')}${renderRows(c, rows)}</figure>`,
    };
  },
};

const NOTES_FILE = [
  'import { slugify } from "./slugify"',
  '',
  'export type Note = {',
  '  id: string',
  '  createdAt: Date',
  '  title: string',
  '  body: string',
  '  updatedAt: Date',
  '}',
  '',
  'export function createNote(): Note {',
  '  return {',
  '    id: crypto.randomUUID(),',
  '    createdAt: new Date(),',
  '    title,',
  '    body: "",',
  '    updatedAt: new Date(),',
  '  }',
  '}',
];

/** Figma demo "Folded context": unchanged lines stay folded until their button shows them. */
export const FoldedContext: StoryObj = {
  render: () => {
    const c = new Code();
    const open = signal<number[]>([]);
    const fold = (id: number, count: number, hidden: [number, string][]) =>
      `@if (open().includes(${id})) {${lines(
        c,
        hidden.map(([n, t]) => ['context', n, t]),
      )}} @else {<button dsDiffFold label="Show ${count} unchanged lines" (click)="show(${id})"></button>}`;
    return {
      props: { t: c.t, open, show: (id: number) => open.update((o) => [...o, id]) },
      template: `<figure dsDiff style="${width()}" title="src/notes/notes.ts" [added]="3" [removed]="1" numbers="single">${codeIcon}
        ${fold(
          1,
          5,
          NOTES_FILE.slice(0, 5).map((t, i) => [i + 1, t]),
        )}
        ${lines(c, [
          ['context', 6, '  title: string'],
          ['context', 7, '  body: string'],
          ['added', 8, '  pinned: boolean'],
          ['context', 9, '  updatedAt: Date'],
          ['context', 10, '}'],
        ])}
        ${fold(
          2,
          4,
          NOTES_FILE.slice(9, 13).map((t, i) => [i + 11, t]),
        )}
        ${lines(c, [
          ['context', 15, '    title,'],
          ['context', 16, '    body: "",'],
          ['added', 17, '    pinned: false,'],
          ['context', 18, '    updatedAt: new Date(),'],
          ['context', 19, '  }'],
        ])}
        ${fold(
          3,
          11,
          Array.from({ length: 11 }, (_, i) => [i + 20, i === 0 ? '}' : '']),
        )}
        ${renderRows(c, [
          { type: 'context', newNumber: 32, text: 'export function noteUrl(note: Note) {' },
          { type: 'removed', oldNumber: 31, text: '  return "/notes/" + note.id' },
          { type: 'added', newNumber: 33, text: '  return `/notes/${slugify(note.title)}-${note.id}`' },
          { type: 'context', newNumber: 34, text: '}' },
        ])}
      </figure>`,
    };
  },
};

type Hunk = { id: string; rows: DiffRow[] };

const REVIEW_HUNKS: Hunk[] = [
  {
    id: 'search',
    rows: [
      { type: 'removed', oldNumber: 2, text: '  const q = query.toLowerCase()' },
      { type: 'removed', oldNumber: 3, text: '  return notes.filter((note) => note.title.toLowerCase().includes(q))' },
      { type: 'added', newNumber: 2, text: '  const q = query.trim().toLowerCase()' },
      { type: 'added', newNumber: 3, text: '  if (!q) return notes' },
      { type: 'added', newNumber: 4, text: '  return notes.filter(' },
      { type: 'added', newNumber: 5, text: '    (note) =>' },
      { type: 'added', newNumber: 6, text: '      note.title.toLowerCase().includes(q) ||' },
      { type: 'added', newNumber: 7, text: '      note.body.toLowerCase().includes(q)' },
      { type: 'added', newNumber: 8, text: '  )' },
    ],
  },
  {
    id: 'sort',
    rows: [
      { type: 'removed', oldNumber: 7, text: '  return [...notes].sort((a, b) => b.updatedAt - a.updatedAt)' },
      { type: 'added', newNumber: 12, text: '  return [...notes].sort(' },
      { type: 'added', newNumber: 13, text: '    (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt' },
      { type: 'added', newNumber: 14, text: '  )' },
    ],
  },
];

/** Figma demo "Review an agent's edit": accept or reject each change; the diff keeps what you chose. */
export const ReviewAnAgentsEdit: StoryObj = {
  render: () => {
    const c = new Code();
    const decisions = signal<Record<string, 'accepted' | 'rejected'>>({});
    const kept = (h: Hunk, type: 'added' | 'removed') =>
      renderRows(
        c,
        h.rows.filter((r) => r.type === type).map((r) => ({ ...r, type: 'context' as const })),
        { words: false },
      );
    const hunk = (h: Hunk) => `@switch (decisions()['${h.id}']) {
      @case ('accepted') {${kept(h, 'added')}}
      @case ('rejected') {${kept(h, 'removed')}}
      @default {${renderRows(c, h.rows)}<div dsDiffActions><button dsButton size="xs" (click)="decide('${h.id}', 'accepted')">Accept</button><button dsButton size="xs" variant="outline" (click)="decide('${h.id}', 'rejected')">Reject</button></div>}
    }`;
    const count = (t: 'added' | 'removed') =>
      REVIEW_HUNKS.filter((h) => !decisions()[h.id])
        .flatMap((h) => h.rows)
        .filter((r) => r.type === t).length;
    return {
      props: { t: c.t, decisions, count, decide: (id: string, d: 'accepted' | 'rejected') => decisions.update((all) => ({ ...all, [id]: d })) },
      template: `<figure dsDiff style="${width(600)}" title="src/notes/search.ts" [added]="count('added')" [removed]="count('removed')" numbers="single">${codeIcon}
        ${renderRows(c, [{ type: 'context', newNumber: 1, text: 'export function searchNotes(notes: Note[], query: string) {' }])}
        ${hunk(REVIEW_HUNKS[0])}
        ${renderRows(c, [
          { type: 'context', newNumber: 9, text: '}' },
          { type: 'context', newNumber: 10, text: '' },
          { type: 'context', newNumber: 11, text: 'export function sortNotes(notes: Note[]) {' },
        ])}
        ${hunk(REVIEW_HUNKS[1])}
        ${renderRows(c, [{ type: 'context', newNumber: 15, text: '}' }])}
      </figure>`,
    };
  },
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const c = new Code();
    const body = lines(c, [
      ['context', 18, '  for (const note of queue) {'],
      ['removed', 19, '    await api.save(note)'],
      ['added', 19, '    const saved = await api.save(note).catch(() => null)'],
      ['added', 20, '    if (!saved) continue'],
    ]);
    return {
      props: { t: c.t, schemes: ['light', 'dark'] },
      template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));">
        @for (scheme of schemes; track scheme) {
          <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="padding: 24px; background: var(--ds-background);">
            <figure dsDiff [title]="'src/notes/sync.ts (' + scheme + ')'" [added]="2" [removed]="1" numbers="single">${codeIcon}${body}
              <div dsDiffLine type="hunk">${c.text('@@ -30,2 +31,2 @@')}</div>
              <div dsDiffLine type="empty"></div>
              <button dsDiffFold label="Show 6 unchanged lines"></button>
            </figure>
          </div>
        }
      </div>`,
    };
  },
};
