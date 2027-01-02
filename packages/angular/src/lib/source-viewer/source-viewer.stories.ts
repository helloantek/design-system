import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsSourceViewer, type SourceCitation, type SourcePage } from './source-viewer';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8476-20205';

const meta = {
  title: 'Patterns/Source Viewer',
  decorators: [moduleMetadata({ imports: [DsSourceViewer] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Source Viewer** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsSourceViewer>\` with the same markup and \`ds-source-viewer\` classes as the React SourceViewer. The \`pages\` as text with the cited passages marked, and the \`citations\` in their order; the viewer scrolls to the open one (\`[(citation)]\`) and marks it. The numbers and the arrows jump between them, pages without a citation fold into a gap, and a passage that has left the document says so and offers the file (\`openable\`, \`(openFile)\`). \`loading\` waits for the document. Another file icon is marked \`dsSourceViewerIcon\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's SourceViewer.fixtures has it.
const CITATIONS: SourceCitation[] = [
  { id: 'weekly', page: 3 },
  { id: 'habits', page: 3 },
  { id: 'models', page: 7 },
  { id: 'cost', page: 9 },
];

const P3 = [
  { text: 'Teams that reviewed their own agent runs every week cut failed runs by a third in the first quarter.' },
  { text: 'Most of the gain came from two habits: naming a fallback model up front, and stopping a run once its cost passes the estimate by half.', citation: 'habits' },
  { text: 'Teams that skipped the weekly review saw no change.', citation: 'weekly' },
  { text: 'The effect held across team sizes, from four people to forty.' },
];
const P9 = [{ text: 'Cost per finished task fell from $0.42 to $0.27 once budgets were set per agent.', citation: 'cost' }, { text: 'Budgets set per team did not move it.' }];

/** The whole report, as far as it is cited: what the Playground scrolls through. */
const PAGES: SourcePage[] = [
  { page: 3, passages: P3 },
  { page: 9, passages: P9 },
];

// What Figma draws of each page: page 3 alone, and its last lines over page 9.
const DRAWN: Record<string, SourcePage[]> = {
  habits: [{ page: 3, passages: P3 }],
  gap: [
    { page: 3, passages: P3.slice(3) },
    { page: 9, passages: P9 },
  ],
  narrow: [{ page: 3, passages: P3.slice(0, 3) }],
};


const box = (node: string, width = 500) => `<div style="width: min(${width}px, -32px + 100vw);">${node}</div>`;
const viewer = (attrs: string) => `<section dsSourceViewer name="Q1-research.pdf" meta="Market research agent · 12 pages" pageCount="12" [citations]="citations" openable ${attrs}></section>`;
const OPEN = viewer('closable [pages]="habits" citation="habits"');
const MISSING = viewer('closable [pages]="pages" citation="models"');
const props = { citations: CITATIONS, pages: PAGES, none: [], ...DRAWN };
const still = (template: string, width?: number): StoryObj => ({ render: () => ({ props, template: box(template, width) }) });

/** The document opens, then the numbers and the arrows jump between the passages; citation 3 has left the file. */
export const Playground: StoryObj = {
  render: () => {
    const loading = signal(true);
    const note = signal('');
    setTimeout(() => loading.set(false), 900);
    return {
      props: { ...props, loading, note },
      template: box(`
        <div style="display: grid; gap: 8px;">
          ${viewer('[pages]="loading() ? none : pages" [loading]="loading()" (openFile)="note.set(\'The file would open here.\')"')}
          <span role="status" style="font: 13px/20px var(--ds-font-sans); color: var(--ds-muted-foreground);">{{ note() }}</span>
        </div>`),
    };
  },
};

/** Figma's Open on citation 2: the passage is marked, others on the page are lighter. */
export const Open: StoryObj = still(OPEN);
/** Figma's Citation 4: pages without citations fold into a gap. */
export const Gap: StoryObj = still(viewer('closable [pages]="gap" citation="cost"'));
/** Figma's Opening: the pane waits for the document. */
export const Opening: StoryObj = still(viewer('closable [pages]="none" loading'));
/** Figma's Narrow: the numbers step, the arrows go. */
export const Narrow: StoryObj = still(viewer('closable [pages]="narrow" citation="habits"'), 380);
/** Figma's Missing: the passage is no longer in the source. */
export const Missing: StoryObj = still(MISSING);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 500px 500px; gap: 40px; align-items: start;">
        ${OPEN}
        ${MISSING}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
