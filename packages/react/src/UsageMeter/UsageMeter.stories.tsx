import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { UsageMeter } from './UsageMeter';
import { LIMITS, MONTH, NEAR, NEW, NEW_LIMITS, OVER, OVER_LIMITS, PERIODS } from './UsageMeter.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6479-7853';

const meta = {
  title: 'Patterns/Usage Meter',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Usage Meter** ([open in Figma](${FIGMA_URL})): what a plan has \`used\` of its \`limit\` this period and what is left. The share used, a Usage Bar split by \`features\` in shades of one colour and a row per feature; a small bar per day (\`days\`, \`null\` for days still to come) with the average; then the other \`limits\` (seats, storage, projects), each with its own bar. Near a limit (80 %) its dot and bar turn amber and the busiest days light up; over it they turn red with a mark where the limit ends; an unlimited limit is hatched. The footer holds a \`note\` and the \`action\` (Upgrade).

**When to use:** showing how much of a plan's limit is used this period, by feature, and when it resets.
**When not to use:** there is no limit (show usage in KPI Chart), or the cost of a single run matters (use Cost Waterfall).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 520 }}>{node}</div>;
const base = { name: 'Acme AI', plan: 'Pro plan', resets: 'Resets in 9 days', periods: PERIODS, limit: 10000, unit: 'credits', action: 'Upgrade' };

/** Switch the period; the numbers are this month's. */
export const Playground: StoryObj = {
  render: () => box(<UsageMeter {...base} {...MONTH} limits={LIMITS} note="2,580 credits left" />),
};

/** Figma's This month. */
export const ThisMonth: StoryObj = {
  render: () => box(<UsageMeter {...base} {...MONTH} limits={LIMITS} note="2,580 credits left" />),
};

/** Figma's Near the limit. */
export const NearTheLimit: StoryObj = {
  render: () => box(<UsageMeter {...base} {...NEAR} limits={LIMITS} note="390 credits left. At this pace you run out tomorrow." />),
};

/** Figma's Over the limit. */
export const OverTheLimit: StoryObj = {
  render: () => box(<UsageMeter {...base} {...OVER} limits={OVER_LIMITS} note="1,240 credits over: billed at $0.002 each." />),
};

/** Figma's New account. */
export const NewAccount: StoryObj = {
  render: () => box(<UsageMeter {...base} {...NEW} plan="Free plan" resets="Resets in 30 days" limit={1000} limits={NEW_LIMITS} none="No use yet this period" note="1,000 credits to start with" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 520px)', gap: 40, alignItems: 'start' }}>
          <UsageMeter {...base} name={`Acme AI (${scheme})`} {...NEAR} limits={LIMITS} note="390 credits left. At this pace you run out tomorrow." />
          <UsageMeter {...base} name={`Acme AI (${scheme}, over)`} {...OVER} limits={OVER_LIMITS} note="1,240 credits over: billed at $0.002 each." />
        </div>
      ))}
    </div>
  ),
};
