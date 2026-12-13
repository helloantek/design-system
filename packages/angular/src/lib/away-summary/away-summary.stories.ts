import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAwaySummary, type AwayItem } from './away-summary';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6402-7109';

const meta = {
  title: 'Patterns/Away Summary',
  decorators: [moduleMetadata({ imports: [DsAwaySummary] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Away Summary** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAwaySummary>\` with the same markup and \`ds-away-summary\` classes as the React AwaySummary. Give it how long you were \`[away]\`, the \`[items]\` and the \`[moreText]\` for folded done items; \`[(folded)]\` folds it into the divider. Row buttons emit \`(action)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The thread drawn in Figma (Away Summary, 6402:7109); the React stories' fixtures.
const AWAY = '2h 14m';
const ITEMS: AwayItem[] = [
  { id: 'drop', title: 'Drop the old events table', detail: '2.3 GB, last read 41 days ago', status: 'needs', action: 'Approve' },
  { id: 'rotate', title: 'Rotate the staging key', detail: 'Expires tomorrow at 9:00', status: 'needs', action: 'Rotate' },
  { id: 'schema', title: 'Schema check on orders', detail: '2 columns differ from prod', status: 'failed', action: 'Retry' },
  { id: 'ingest', title: 'Ingest is on staging', detail: '12 tables, 4.1M rows', status: 'done' },
  { id: 'backfill', title: 'Backfill finished', detail: '2 days of events, 38 min', status: 'done' },
  { id: 'tests', title: 'Tests pass on staging', detail: '214 of 214', status: 'done' },
  { id: 'docs', title: 'Updated the ingest docs', detail: 'README and the runbook', status: 'done' },
  { id: 'cleanup', title: 'Cleaned up temp tables', detail: '6 tables, 410 MB', status: 'done' },
];
const MORE = 'Tests, docs and a cleanup';
const ACTED: AwayItem[] = ITEMS.map((item) => (item.id === 'drop' ? { ...item, acted: 'Dropped by you · 2.3 GB freed' } : item));

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props: { AWAY, MORE, ...props },
    template: `<div style="width: 568px;"><section dsAwaySummary [away]="away ?? AWAY" [items]="items" [moreText]="MORE" ${attrs}></section></div>`,
  }),
});

/** Act on a row, Got it to fold the card and the divider to open it again. */
export const Playground: StoryObj = {
  render: () => ({
    props: {
      AWAY,
      MORE,
      items: ITEMS,
      act(this: { items: AwayItem[] }, event: { item: string; action: string }) {
        this.items = this.items.map((item) =>
          item.id !== event.item ? item : event.action === 'Undo' ? { ...item, acted: undefined } : { ...item, acted: `${event.action === 'Approve' ? 'Approved' : 'Done'} by you` },
        );
      },
    },
    template: `<div style="width: 568px;"><section dsAwaySummary [away]="AWAY" [items]="items" [moreText]="MORE" (action)="act($event)"></section></div>`,
  }),
};

/** Figma's Card in the thread. */
export const CardInTheThread = story({ items: ITEMS });

/** Figma's Acted on a row. */
export const ActedOnARow = story({ items: ACTED });

/** Figma's Folded after Got it. */
export const FoldedAfterGotIt = story({ items: ITEMS }, '[folded]="true"');

/** Figma's Nothing new. */
export const NothingNew: StoryObj = {
  render: () => ({
    props: { items: [] },
    template: `<div style="width: 568px;"><section dsAwaySummary away="40m" [items]="items" [folded]="true"></section></div>`,
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      AWAY,
      MORE,
      ITEMS,
      ACTED,
      TITLES: Object.fromEntries(['light', 'dark'].map((scheme) => [scheme, [{ title: `While you were away (${scheme})` }, { title: `While you were away (${scheme}, acted)` }]])),
    },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 568px); gap: 40px; align-items: start;">
          <section dsAwaySummary [away]="AWAY" [items]="ITEMS" [moreText]="MORE" [labels]="TITLES[scheme][0]"></section>
          <section dsAwaySummary [away]="AWAY" [items]="ACTED" [moreText]="MORE" [labels]="TITLES[scheme][1]"></section>
        </div>
      }
    </div>`,
  }),
};
