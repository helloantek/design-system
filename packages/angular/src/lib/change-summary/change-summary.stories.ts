import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsChangeSummary, type ChangeItem } from './change-summary';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6457-7402';

const meta = {
  title: 'Patterns/Change Summary',
  decorators: [moduleMetadata({ imports: [DsChangeSummary] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Change Summary** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsChangeSummary>\` with the same markup and \`ds-change-summary\` classes as the React ChangeSummary. Give it the \`period\` and the \`[changes]\` (a row with \`why\` opens), and \`[empty]\` for too little data. \`[(open)]\` is the row opened; its button emits \`(action)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The weeks drawn in Figma (Change Summary, 6457:7402); the React stories' fixtures.
const WEEK: ChangeItem[] = [
  { id: 'active', metric: 'Active users', text: 'Up 6.1% to 18.2K', direction: 'up', tone: 'good', why: ['Most of the new users came from the March newsletter (640 of 1,050).'] },
  { id: 'activation', metric: 'Activation', text: 'Climbed to 41%, up 3 pts', direction: 'up', tone: 'good', why: ['The shorter onboarding went live on Tuesday.'] },
  { id: 'churn', metric: 'Churn', text: 'Down to 2.1% from 2.6%', direction: 'down', tone: 'good', why: ['Fewer annual plans came up for renewal this week.'] },
  {
    id: 'tickets',
    metric: 'Support tickets',
    text: 'Up 14% to 312',
    direction: 'up',
    tone: 'bad',
    why: ['Most of the new tickets ask about the price change on the Pro plan (128 of 312).', 'Replies take 2h 10m on average, up from 1h 25m.'],
    action: 'Open the tickets',
  },
  { id: 'revenue', metric: 'Revenue', text: 'About the same at $57.6K', direction: 'flat', tone: 'same', why: ['New plans made up for the downgrades.'] },
];
const QUIET: ChangeItem[] = [
  { id: 'active', metric: 'Active users', text: 'About the same at 17.9K', direction: 'flat', tone: 'same' },
  { id: 'churn', metric: 'Churn', text: 'Holding at 2.3%', direction: 'flat', tone: 'same' },
  { id: 'tickets', metric: 'Support tickets', text: 'Down 3% to 268', direction: 'down', tone: 'good' },
];
const NOT_ENOUGH = { title: 'Not enough data yet', text: 'The first summary comes after a full week.' };

const base = { WEEK, QUIET, NOT_ENOUGH };
const story = (attrs: string): StoryObj => ({
  render: () => ({ props: base, template: `<div style="width: 500px;"><section dsChangeSummary ${attrs}></section></div>` }),
});

/** Open a row to see why it changed. */
export const Playground = story(`period="This week" [changes]="WEEK"`);

/** Figma's This week. */
export const ThisWeek = story(`period="This week" [changes]="WEEK"`);

/** Figma's A row opened. */
export const ARowOpened = story(`period="This week" [changes]="WEEK" open="tickets"`);

/** Figma's A quiet week. */
export const AQuietWeek = story(`period="Last week" [changes]="QUIET"`);

/** Figma's Not enough data. */
export const NotEnoughData = story(`period="This week" [changes]="[]" [empty]="NOT_ENOUGH"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      ...base,
      TITLES: Object.fromEntries(['light', 'dark'].map((scheme) => [scheme, [{ title: `What's changed (${scheme})` }, { title: `What's changed (${scheme}, quiet)` }]])),
    },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">
          <section dsChangeSummary period="This week" [changes]="WEEK" open="tickets" [labels]="TITLES[scheme][0]"></section>
          <section dsChangeSummary period="Last week" [changes]="QUIET" [labels]="TITLES[scheme][1]"></section>
        </div>
      }
    </div>`,
  }),
};
