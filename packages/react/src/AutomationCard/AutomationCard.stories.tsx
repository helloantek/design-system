import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { InvoiceCollector, LiveAutomationCard } from './AutomationCard.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8300-17683';

const meta = {
  title: 'Patterns/Automation Card',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Automation Card** ([open in Figma](${FIGMA_URL})): one When / Then automation. Its name and who made it, a switch to pause it, how often it ran, and its \`steps\` with the app of each, linked on a rail.

Pass the \`status\`: \`running\` with the index of the step that runs now (the ones before it are checked off, it pulses and the link to it turns blue), \`error\` with the \`failed\` step (it turns red and says its \`error\`; the footer offers \`reconnectLabel\`), or \`paused\` (the switch is off). Running it is yours.

**When to use:** showing a single automation that connects apps, whether it is running, and what to fix when a step breaks.
**When not to use:** agent jobs on a schedule with a run history (use Scheduled Runs), or an automation with branches (use Workflow Canvas).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 440 }}>{node}</div>;

/** Send an invoice to run it; switch it off to pause it; sign Slack out to break the last step, then Reconnect. */
export const Playground: StoryObj = {
  render: () => box(<LiveAutomationCard />),
};

/** Figma's On: how often it ran, Edit. */
export const On: StoryObj = {
  render: () => box(<InvoiceCollector status="on" />),
};

/** Figma's Running: the current step pulses. */
export const Running: StoryObj = {
  render: () => box(<InvoiceCollector status="running" />),
};

/** Figma's Paused: the switch is off. */
export const Paused: StoryObj = {
  render: () => box(<InvoiceCollector status="paused" />),
};

/** Figma's Error: the broken step says why, Reconnect. */
export const Error: StoryObj = {
  render: () => box(<InvoiceCollector status="error" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 440px)', gap: 40, alignItems: 'start' }}>
          <InvoiceCollector status="running" />
          <InvoiceCollector status="error" />
        </div>
      ))}
    </div>
  ),
};
