import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { December, LiveMonth } from './TokenBudget.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8136-16462';

const meta = {
  title: 'Patterns/Token Budget',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Token Budget** ([open in Figma](${FIGMA_URL})): a month's tokens, shared out among agents. The top bar stacks what each has used, with a line where today's pace ends the month. Below, a block per agent, the fullest first: green under the alert, amber past it, red over its share. Agents and Teams switch between the agents and their sums per team; the switch shows once the \`items\` have a \`team\`.

The Alert at slider (50 to 95%, steps of 5, a mark at the default) moves every tick and recolours the blocks as they pass it; screen readers hear how many are past it. Every bar is a \`meter\` that says its tokens, percent and state in words.

**When to use:** several agents or teams share a monthly allowance, and someone has to see who uses what before it runs out.
**When not to use:** the cost of a single run (use Cost Estimate or Cost Waterfall), or the context of one conversation (use Context Window).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 560 }}>{node}</div>;

/** Move the alert, switch to Teams, or let the days pass: the bars, the pace and the order follow. Edit shares raises the share of an agent that is over. */
export const Playground: StoryObj = {
  render: () => box(<LiveMonth />),
};

/** Figma's Agents: one is past the alert. */
export const Agents: StoryObj = {
  render: () => box(<December state="agents" />),
};

/** Figma's Alert moved to 55%: another agent passes it. */
export const AlertAt55: StoryObj = {
  render: () => box(<December state="alert-55" />),
};

/** Figma's Over: a share is used up and the month overruns. */
export const Over: StoryObj = {
  render: () => box(<December state="over" />),
};

/** Figma's Teams: the same agents summed per team. */
export const Teams: StoryObj = {
  render: () => box(<December state="teams" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 560px)', gap: 40, alignItems: 'start' }}>
          <December state="agents" />
          <December state="over" />
        </div>
      ))}
    </div>
  ),
};
