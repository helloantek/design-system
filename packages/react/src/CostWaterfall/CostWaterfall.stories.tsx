import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { CostWaterfall } from './CostWaterfall';
import { DONE, FOLDED, RUNNING, RUNNING_SCALE, TASK } from './CostWaterfall.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6389-5776';

const meta = {
  title: 'Patterns/Cost Waterfall',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Cost Waterfall** ([open in Figma](${FIGMA_URL})): where the money and tokens of an agent run go. Every LLM call, tool call and sub-agent (\`steps\`, with \`children\`) is a step in a waterfall: each bar starts where the one before it ended, so the run adds up to its total, with tokens in and out, cost and time in columns; an agent's row adds up its steps and folds them (\`folded\`). The step that weighs most is marked Top; a step with a \`prompt\` and \`response\` opens to them (\`opened\`). The switch shows the same run in tokens (\`view\`). While the run goes on, pass the estimate as \`scale\` so the bars keep their places.

**When to use:** explaining what makes up the cost or tokens of one run, step by step, up to the total.
**When not to use:** timing matters more than cost (use Trace Waterfall), or costs span many runs over time (use Usage Meter or KPI Chart).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Switch between cost and tokens; open a step; fold the Reviewer. */
export const Playground: StoryObj = {
  render: () => box(<CostWaterfall task={TASK} steps={DONE} defaultFolded={FOLDED} />),
};

/** Figma's Cost. */
export const Cost: StoryObj = {
  render: () => box(<CostWaterfall task={TASK} steps={DONE} defaultFolded={FOLDED} />),
};

/** Figma's Top step opened: its prompt and response. */
export const TopStepOpened: StoryObj = {
  render: () => box(<CostWaterfall task={TASK} steps={DONE} defaultFolded={FOLDED} defaultOpened="write" />),
};

/** Figma's Tokens. */
export const Tokens: StoryObj = {
  render: () => box(<CostWaterfall task={TASK} steps={DONE} defaultFolded={FOLDED} defaultView="tokens" />),
};

/** Figma's Running: on the estimate's axis. */
export const Running: StoryObj = {
  render: () => box(<CostWaterfall task={TASK} steps={RUNNING} defaultFolded={FOLDED} scale={RUNNING_SCALE} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <CostWaterfall task={`${TASK} (${scheme})`} steps={DONE} defaultFolded={FOLDED} defaultOpened="write" labels={{ title: `Run cost (${scheme})` }} />
          <CostWaterfall task={`${TASK} (${scheme})`} steps={RUNNING} defaultFolded={FOLDED} scale={RUNNING_SCALE} labels={{ title: `Run cost (${scheme}, running)` }} />
        </div>
      ))}
    </div>
  ),
};
