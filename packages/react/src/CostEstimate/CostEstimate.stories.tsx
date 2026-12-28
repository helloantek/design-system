import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveEstimate, TicketsEstimate } from './CostEstimate.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8136-15990';

const meta = {
  title: 'Patterns/Cost Estimate',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Cost Estimate** ([open in Figma](${FIGMA_URL})): what a run will cost before it starts. Give it an estimate per model (\`tokens\`, \`cost\`, \`seconds\`); picking another counts the three figures to their new values, and Run names its price. With \`credits\` it shows how much of them the run takes: above what is left the meter turns amber, Run waits and Top up is offered. While you work the estimate out, \`estimating\` dims the figures.

Screen readers hear the new estimate once, not the figures as they count. With reduced motion the figures change at once. After Top up clears the warning, focus moves to Run.

**When to use:** before a run whose cost depends on the size of its input, so the person can change the model or the scope first.
**When not to use:** the costs of a run that has finished (use Cost Waterfall), or spending across a team over time (use Token Budget).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** Pick a model to see the figures count, ask for ten times the tickets, then top up; Run takes its price from the credits. */
export const Playground: StoryObj = {
  render: () => box(<LiveEstimate />),
};

/** Figma's Estimating: the figures dim and Run waits. */
export const Estimating: StoryObj = {
  render: () => box(<TicketsEstimate state="estimating" />),
};

/** Figma's Ready: Run names its price. */
export const Ready: StoryObj = {
  render: () => box(<TicketsEstimate state="ready" />),
};

/** Figma's Another model: its own figures and a hint. */
export const AnotherModel: StoryObj = {
  render: () => box(<TicketsEstimate state="another" />),
};

/** Figma's Over the credits left: amber, with Top up. */
export const OverTheCredits: StoryObj = {
  render: () => box(<TicketsEstimate state="over" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <TicketsEstimate state="ready" />
          <TicketsEstimate state="over" />
        </div>
      ))}
    </div>
  ),
};
