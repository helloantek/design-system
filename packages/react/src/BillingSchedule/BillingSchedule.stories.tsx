import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { BillingSchedule } from './BillingSchedule';
import { DISCOUNTED, DURATIONS, MINIMUM, MISSING, ONE_OFF, START } from './BillingSchedule.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6463-7672';

const meta = {
  title: 'Patterns/Billing Schedule',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Billing Schedule** ([open in Figma](${FIGMA_URL})): one billing \`phase\` put together in a card. When it \`start\`s and how long it runs (\`durations\`); the \`lines\`: products with how often they repeat, their price and when they are billed, then an optional discount (a share of one product for its first months) and a minimum. The first invoice and the phase total update live; a metered product makes the total a floor (≥). A missing price is flagged on its row, with a field to type it in, and keeps the totals empty. Add product, Add discount and Add minimum append a line.

**When to use:** building or reviewing one billing phase: start and length, products, how often they repeat, price and discounts.
**When not to use:** showing usage within a plan (use Usage Meter), or a simple one-price subscription.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 600 }}>{node}</div>;
const base = { phase: 'Year one', defaultStart: START, durations: DURATIONS, defaultDuration: '12' };

/** Change the length, the repeats and the timing; add lines; type the missing price. */
export const Playground: StoryObj = {
  render: () => box(<BillingSchedule {...base} defaultLines={MISSING} />),
};

/** Figma's One-off set-up. */
export const OneOffSetUp: StoryObj = {
  render: () => box(<BillingSchedule {...base} phase="Build-out phase" defaultDuration="milestone" defaultLines={ONE_OFF} />),
};

/** Figma's Monthly with a discount. */
export const MonthlyWithADiscount: StoryObj = {
  render: () => box(<BillingSchedule {...base} defaultLines={DISCOUNTED} />),
};

/** Figma's With a minimum. */
export const WithAMinimum: StoryObj = {
  render: () => box(<BillingSchedule {...base} defaultLines={MINIMUM} />),
};

/** Figma's A price is missing. */
export const APriceIsMissing: StoryObj = {
  render: () => box(<BillingSchedule {...base} defaultLines={MISSING} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 40, alignItems: 'start' }}>
          <BillingSchedule {...base} phase={`Year one (${scheme})`} defaultLines={DISCOUNTED} />
          <BillingSchedule {...base} phase={`Year one (${scheme}, missing)`} defaultLines={MISSING} />
        </div>
      ))}
    </div>
  ),
};
