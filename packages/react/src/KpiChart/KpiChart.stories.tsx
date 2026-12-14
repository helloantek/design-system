import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { KpiChart } from './KpiChart';
import { CHANNELS, DAYS, MAX, money, moneyTick, PAID } from './KpiChart.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6453-7014';

const meta = {
  title: 'Patterns/KPI Chart',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **KPI Chart** ([open in Figma](${FIGMA_URL})): one number that matters (\`value\`), its \`change\` against the previous period, and how it got there. A line per \`series\` in category colours over a light grid with three values (\`max\`, half of it and 0), the first, middle and last of the \`days\` under it, and a \`footer\` that names what is shown. Pointing at a day, or the arrow keys on the plot, shows a line through it with every series' value (\`day\`); \`falling\` turns the change red; a single series is filled under its line; with no series the plot says \`empty\`.

**When to use:** one key number with its change and its trend over time, split into a few series.
**When not to use:** comparing parts of a total at one moment (use Breakdown Chart or Compact Breakdown), or there is no time dimension.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 440 }}>{node}</div>;
const base = { days: DAYS, max: MAX, format: money, formatTick: moneyTick };

/** Point at a day, or focus the plot and use the arrow keys. */
export const Playground: StoryObj = {
  render: () => box(<KpiChart {...base} title="Revenue" value="$96.4k" change="+$7.9k" series={CHANNELS} footer="Top 5 channels" />),
};

/** Figma's Several series. */
export const SeveralSeries: StoryObj = {
  render: () => box(<KpiChart {...base} title="Revenue" value="$96.4k" change="+$7.9k" series={CHANNELS} footer="Top 5 channels" />),
};

/** Figma's Hovering a day. */
export const HoveringADay: StoryObj = {
  render: () => box(<KpiChart {...base} title="Revenue" value="$96.4k" change="+$7.9k" series={CHANNELS} footer="Top 5 channels" defaultDay={4} />),
};

/** Figma's One series, falling. */
export const OneSeriesFalling: StoryObj = {
  render: () => box(<KpiChart {...base} title="Revenue · Paid social" value="$28.8k" change="−$2.1k" falling series={PAID} footer="Paid social only" />),
};

/** Figma's No data. */
export const NoData: StoryObj = {
  render: () => box(<KpiChart {...base} title="Revenue" value="—" series={[]} empty="No revenue in this period" footer="Top 5 channels" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 440px)', gap: 40, alignItems: 'start' }}>
          <KpiChart {...base} title={`Revenue (${scheme})`} value="$96.4k" change="+$7.9k" series={CHANNELS} footer="Top 5 channels" defaultDay={4} />
          <KpiChart {...base} title={`Revenue · Paid social (${scheme})`} value="$28.8k" change="−$2.1k" falling series={PAID} footer="Paid social only" />
        </div>
      ))}
    </div>
  ),
};
