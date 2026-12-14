import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { CompactBreakdown } from './CompactBreakdown';
import { LAST_30, LAST_90, money, NOTHING, PERIODS } from './CompactBreakdown.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6457-7087';

const meta = {
  title: 'Patterns/Compact Breakdown',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Compact Breakdown** ([open in Figma](${FIGMA_URL})): one total split into its \`parts\` in a small card. The total (\`value\`, \`caption\`) and its \`change\`, a Usage Bar cut into segments, and a row per part with its value and share (worked out by \`breakdownShares\` in ds-core); the footer names the largest part. A period switch (\`periods\`, \`period\`) sits in the header. Pointing at a part lights it in the bar and dims the rest (\`active\`); \`falling\` turns the change red; with nothing to show it says \`empty\`.

**When to use:** one total split into a few parts in a small card, with each part's value and share.
**When not to use:** two dimensions at once (use Breakdown Chart), or there are more than about six parts: group the rest.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 380 }}>{node}</div>;
const base = { title: 'Revenue by channel', caption: 'Total revenue', periods: PERIODS, format: money };

function Live() {
  const [period, setPeriod] = useState('30d');
  return period === '90d' ? (
    <CompactBreakdown {...base} period={period} onPeriodChange={setPeriod} value="$161,200" change="−3.4%" falling parts={LAST_90} />
  ) : period === '7d' ? (
    <CompactBreakdown {...base} period={period} onPeriodChange={setPeriod} value="$0" parts={NOTHING} empty="No revenue in this period" footer="Waiting for the first sale" />
  ) : (
    <CompactBreakdown {...base} period={period} onPeriodChange={setPeriod} value="$57,600" change="+8.1%" parts={LAST_30} />
  );
}

/** Point at a part; switch the period. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Last 30 days. */
export const Last30Days: StoryObj = {
  render: () => box(<CompactBreakdown {...base} defaultPeriod="30d" value="$57,600" change="+8.1%" parts={LAST_30} />),
};

/** Figma's Hovering a part. */
export const HoveringAPart: StoryObj = {
  render: () => box(<CompactBreakdown {...base} defaultPeriod="30d" value="$57,600" change="+8.1%" parts={LAST_30} defaultActive="social" />),
};

/** Figma's Last 90 days, falling. */
export const Last90DaysFalling: StoryObj = {
  render: () => box(<CompactBreakdown {...base} defaultPeriod="90d" value="$161,200" change="−3.4%" falling parts={LAST_90} />),
};

/** Figma's Nothing yet. */
export const NothingYet: StoryObj = {
  render: () => box(<CompactBreakdown {...base} defaultPeriod="7d" value="$0" parts={NOTHING} empty="No revenue in this period" footer="Waiting for the first sale" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 380px)', gap: 40, alignItems: 'start' }}>
          <CompactBreakdown {...base} title={`Revenue by channel (${scheme})`} defaultPeriod="30d" value="$57,600" change="+8.1%" parts={LAST_30} defaultActive="social" />
          <CompactBreakdown {...base} title={`Revenue by channel (${scheme}, 90 days)`} defaultPeriod="90d" value="$161,200" change="−3.4%" falling parts={LAST_90} />
        </div>
      ))}
    </div>
  ),
};
