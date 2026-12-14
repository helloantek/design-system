import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsCompactBreakdown, type CompactPart, type CompactPeriod } from './compact-breakdown';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6457-7087';

const meta = {
  title: 'Patterns/Compact Breakdown',
  decorators: [moduleMetadata({ imports: [DsCompactBreakdown] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Compact Breakdown** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsCompactBreakdown>\` with the same markup and \`ds-compact-breakdown\` classes as the React CompactBreakdown. Give it a \`title\`, the \`value\` and \`caption\`, its \`change\` (\`[falling]\` turns it red), the \`[parts]\` with \`[format]\`, the \`[periods]\` (\`[(period)]\`), and an \`empty\` text and \`footer\` for an empty period. \`[(active)]\` is the part pointed at.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The revenue drawn in Figma (Compact Breakdown, 6457:7087); the React stories' fixtures.
const PERIODS: CompactPeriod[] = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
];
const money = (v: number) => `$${v.toLocaleString('en-US')}`;
const COLORS = ['var(--ds-palette-violet-solid)', 'var(--ds-palette-pink-solid)', 'var(--ds-palette-teal-solid)', 'var(--ds-palette-cyan-solid)', 'var(--ds-border)'];
const channels = (...values: number[]): CompactPart[] =>
  ['Organic search', 'Direct', 'Social', 'Referrals', 'Email'].map((label, i) => ({ id: label.toLowerCase().replace(' ', '-'), label, value: values[i], color: COLORS[i] }));
const LAST_30 = channels(18400, 16900, 9800, 7300, 5200);
const LAST_90 = channels(52100, 49800, 26300, 19900, 13100);
const NOTHING = channels(0, 0, 0, 0, 0);

const BASE = `title="Revenue by channel" caption="Total revenue" [periods]="PERIODS" [format]="money"`;
const base = { PERIODS, money, LAST_30, LAST_90, NOTHING };
const story = (attrs: string): StoryObj => ({
  render: () => ({ props: base, template: `<div style="width: 380px;"><section dsCompactBreakdown ${BASE} ${attrs}></section></div>` }),
});
const L30 = `period="30d" value="$57,600" change="+8.1%" [parts]="LAST_30"`;
const L90 = `period="90d" value="$161,200" change="−3.4%" [falling]="true" [parts]="LAST_90"`;
const NONE = `period="7d" value="$0" [parts]="NOTHING" empty="No revenue in this period" footer="Waiting for the first sale"`;

/** Point at a part; switch the period. */
export const Playground: StoryObj = {
  render: () => ({
    props: { ...base, period: '30d' },
    template: `<div style="width: 380px;">
      @if (period === '90d') {
        <section dsCompactBreakdown ${BASE} [(period)]="period" value="$161,200" change="−3.4%" [falling]="true" [parts]="LAST_90"></section>
      } @else if (period === '7d') {
        <section dsCompactBreakdown ${BASE} [(period)]="period" value="$0" [parts]="NOTHING" empty="No revenue in this period" footer="Waiting for the first sale"></section>
      } @else {
        <section dsCompactBreakdown ${BASE} [(period)]="period" value="$57,600" change="+8.1%" [parts]="LAST_30"></section>
      }
    </div>`,
  }),
};

/** Figma's Last 30 days. */
export const Last30Days = story(L30);

/** Figma's Hovering a part. */
export const HoveringAPart = story(`${L30} active="social"`);

/** Figma's Last 90 days, falling. */
export const Last90DaysFalling = story(L90);

/** Figma's Nothing yet. */
export const NothingYet = story(NONE);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: base,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 380px); gap: 40px; align-items: start;">
          <section dsCompactBreakdown caption="Total revenue" [periods]="PERIODS" [format]="money" [title]="'Revenue by channel (' + scheme + ')'" ${L30} active="social"></section>
          <section dsCompactBreakdown caption="Total revenue" [periods]="PERIODS" [format]="money" [title]="'Revenue by channel (' + scheme + ', 90 days)'" ${L90}></section>
        </div>
      }
    </div>`,
  }),
};
