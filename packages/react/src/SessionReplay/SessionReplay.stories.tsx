import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { InvoiceReplay } from './SessionReplay.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8135-15837';

const meta = {
  title: 'Patterns/Session Replay',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Session Replay** ([open in Figma](${FIGMA_URL})): a finished run played back step by step; nothing is run again. Give it the \`steps\` (an LLM call or a tool, when it started, what it returned) and the \`duration\`. The output of the step under the playhead stands beside a list that slides along with it. Playing keeps the run's own pace, but no step stays longer than \`maxWait\` seconds; 2× halves the waits. A failed step is red everywhere and leads to its logs (\`onOpenLogs\`).

The timeline has a block per step: LLM calls violet, tools cyan, failures red; played blocks are thick, the ones ahead thin. It is a slider: drag it, or use the arrow keys, Page Up, Page Down, Home and End; Space plays and pauses. The output is read out when you move by hand, not while it plays.

**When to use:** finding out what an agent did and where it went wrong, or showing a run to someone else.
**When not to use:** the run is still going (use Run Logs), or the question is where the time went (use Trace Waterfall).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Play the run, change the speed, drag the playhead or pick a step. */
export const Playground: StoryObj = {
  render: () => box(<InvoiceReplay />),
};

/** Figma's Paused: a tool call under the playhead. */
export const Paused: StoryObj = {
  render: () => box(<InvoiceReplay start={7} />),
};

/** Figma's Playing: at 2×, held on one step here. */
export const Playing: StoryObj = {
  render: () => box(<InvoiceReplay start={13} speed={2} still />),
};

/** Figma's On a failure: the error, with the way to its logs. */
export const OnAFailure: StoryObj = {
  render: () => box(<InvoiceReplay start={18} />),
};

/** Figma's Ended: Replay starts from the first step. */
export const Ended: StoryObj = {
  render: () => box(<InvoiceReplay start={23} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <InvoiceReplay start={18} />
          <InvoiceReplay start={13} />
        </div>
      ))}
    </div>
  ),
};
