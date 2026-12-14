import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsKpiChart, type KpiSeries } from './kpi-chart';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6453-7014';

const meta = {
  title: 'Patterns/KPI Chart',
  decorators: [moduleMetadata({ imports: [DsKpiChart] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **KPI Chart** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsKpiChart>\` with the same markup and \`ds-kpi-chart\` classes as the React KpiChart. Give it a \`title\`, the \`value\` and its \`change\` (\`[falling]\` turns it red), the \`[days]\`, the \`[series]\` and the axis \`[max]\`, with \`[format]\` / \`[formatTick]\` to write values, a \`footer\` and an \`empty\` text. \`[(day)]\` is the day pointed at.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The week drawn in Figma (KPI Chart, 6453:7014); the React stories' fixtures.
const DAYS = ['Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9'];
const MAX = 6000;
const money = (v: number) => (v === 0 ? '$0' : `$${(v / 1000).toFixed(1)}k`);
const moneyTick = (v: number) => (v === 0 ? '$0' : `$${Math.round(v / 1000)}k`);
const CHANNELS: KpiSeries[] = [
  { id: 'organic', label: 'Organic search', color: 'var(--ds-palette-violet-solid)', values: [4200, 4700, 3900, 4600, 5400, 5100, 5900] },
  { id: 'paid', label: 'Paid social', color: 'var(--ds-palette-pink-solid)', values: [3600, 3300, 4400, 4800, 4000, 4500, 4200] },
  { id: 'email', label: 'Email', color: 'var(--ds-palette-teal-solid)', values: [1800, 2300, 2000, 1500, 2400, 2200, 2700] },
  { id: 'referrals', label: 'Referrals', color: 'var(--ds-palette-cyan-solid)', values: [1200, 1100, 1700, 2100, 1600, 1300, 1500] },
  { id: 'direct', label: 'Direct', color: 'var(--ds-muted-foreground)', values: [600, 900, 700, 800, 1000, 1400, 1100] },
];
const PAID: KpiSeries[] = [{ id: 'paid', label: 'Paid social', color: 'var(--ds-palette-pink-solid)', values: [4900, 4700, 4400, 4300, 4000, 3800, 3600] }];

const BASE = `[days]="DAYS" [max]="MAX" [format]="money" [formatTick]="moneyTick"`;
const base = { DAYS, MAX, money, moneyTick, CHANNELS, PAID };
const story = (attrs: string): StoryObj => ({
  render: () => ({ props: base, template: `<div style="width: 440px;"><section dsKpiChart ${BASE} ${attrs}></section></div>` }),
});
const ALL = `title="Revenue" value="$96.4k" change="+$7.9k" [series]="CHANNELS" footer="Top 5 channels"`;

/** Point at a day, or focus the plot and use the arrow keys. */
export const Playground = story(ALL);

/** Figma's Several series. */
export const SeveralSeries = story(ALL);

/** Figma's Hovering a day. */
export const HoveringADay = story(`${ALL} [day]="4"`);

/** Figma's One series, falling. */
export const OneSeriesFalling = story(`title="Revenue · Paid social" value="$28.8k" change="−$2.1k" [falling]="true" [series]="PAID" footer="Paid social only"`);

/** Figma's No data. */
export const NoData = story(`title="Revenue" value="—" [series]="[]" empty="No revenue in this period" footer="Top 5 channels"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: base,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 440px); gap: 40px; align-items: start;">
          <section dsKpiChart ${BASE} [title]="'Revenue (' + scheme + ')'" value="$96.4k" change="+$7.9k" [series]="CHANNELS" footer="Top 5 channels" [day]="4"></section>
          <section dsKpiChart ${BASE} [title]="'Revenue · Paid social (' + scheme + ')'" value="$28.8k" change="−$2.1k" [falling]="true" [series]="PAID" footer="Paid social only"></section>
        </div>
      }
    </div>`,
  }),
};
