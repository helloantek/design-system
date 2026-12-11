import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { TraceWaterfall } from './TraceWaterfall';
import { DONE, FOLDED, LIVE, LIVE_NOW, TASK } from './TraceWaterfall.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6387-5645';

const meta = {
  title: 'Patterns/Trace Waterfall',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Trace Waterfall** ([open in Figma](${FIGMA_URL})): where the time and money of an agent run go. Every LLM call, tool call and sub-agent (\`root\` and its \`children\`) is a bar on a timeline, nested under the agent that made it, with its time and cost beside it; the header adds up the run. A live run grows into \`now\`; once it is done the slowest call is marked; a failed call turns red. Clicking a span (or Enter on its name) opens its details: time, start, cost, error and input (\`selected\`). An agent folds into one row of segments with a count (\`folded\`); ↑ ↓ move between spans, → and ← open and fold, Escape closes the details.

**When to use:** debugging where the time and money of a run go, call by call, nested under the agent that made each one.
**When not to use:** only the total cost matters (use Cost Waterfall), or people follow the run as steps rather than timings (use Agent Trail).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Fold and open agents; click a span for its details. */
export const Playground: StoryObj = {
  render: () => box(<TraceWaterfall task={TASK} root={LIVE} now={LIVE_NOW} defaultFolded={FOLDED} />),
};

/** Figma's Live. */
export const Live: StoryObj = {
  render: () => box(<TraceWaterfall task={TASK} root={LIVE} now={LIVE_NOW} defaultFolded={FOLDED} />),
};

/** Figma's Failed call opened: the failed test run's details. */
export const FailedCallOpened: StoryObj = {
  render: () => box(<TraceWaterfall task={TASK} root={LIVE} now={LIVE_NOW} defaultFolded={FOLDED} defaultSelected="tests" />),
};

/** Figma's Done, slowest call marked. */
export const Done: StoryObj = {
  render: () => box(<TraceWaterfall task={TASK} root={DONE} defaultFolded={FOLDED} />),
};

/** Figma's Branch folded: the Coder folds into one row. */
export const BranchFolded: StoryObj = {
  render: () => box(<TraceWaterfall task={TASK} root={DONE} defaultFolded={[...FOLDED, 'coder']} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <TraceWaterfall task={`${TASK} (${scheme})`} root={LIVE} now={LIVE_NOW} defaultFolded={FOLDED} defaultSelected="tests" labels={{ title: `Trace (${scheme})` }} />
          <TraceWaterfall task={`${TASK} (${scheme})`} root={DONE} defaultFolded={FOLDED} labels={{ title: `Trace (${scheme}, done)` }} />
        </div>
      ))}
    </div>
  ),
};
