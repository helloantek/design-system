import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { ToolAccessMap } from './ToolAccessMap';
import { FAILED, NOT_STARTED, OPENED, RUNNING } from './ToolAccessMap.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6371-5521';

const meta = {
  title: 'Patterns/Tool Access Map',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tool Access Map** ([open in Figma](${FIGMA_URL})): one agent in the middle with every tool it can reach around it. Tools it was given (\`access: 'granted'\`) sit on the left with their call count and last call; the one it calls right now (\`state: 'calling'\`) pulses, a failed one turns red with its \`error\`. Tools it may use but has not (\`'available'\`) and tools it has no access to (\`'denied'\`, behind dashed links) sit on the right. Opening a tool (\`openTool\`) lists its calls (\`log\`), and the last one can be replayed (\`onReplay\`). Switch agents at the top (\`agent\`).

**When to use:** showing which tools an agent used, can use and cannot use, and replaying its calls.
**When not to use:** setting permissions (use Permission Request or Autonomy Dial), or several agents share tools (use Agent Graph).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Switch agents, open GitHub, replay its last call. */
export const Playground: StoryObj = {
  render: () => box(<ToolAccessMap agents={OPENED} defaultAgent="coder" />),
};

/** Figma's Running. */
export const Running: StoryObj = {
  render: () => box(<ToolAccessMap agents={RUNNING} defaultAgent="coder" />),
};

/** Figma's Tool opened: GitHub's calls and Replay last call. */
export const ToolOpened: StoryObj = {
  render: () => box(<ToolAccessMap agents={OPENED} defaultAgent="coder" defaultOpenTool="github" />),
};

/** Figma's A call failed. */
export const CallFailed: StoryObj = {
  render: () => box(<ToolAccessMap agents={FAILED} defaultAgent="coder" />),
};

/** Figma's Not started. */
export const NotStarted: StoryObj = {
  render: () => box(<ToolAccessMap agents={NOT_STARTED} defaultAgent="coder" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <ToolAccessMap agents={RUNNING} defaultAgent="coder" labels={{ title: `Tool access (${scheme})`, agents: `Agents (${scheme})` }} />
          <ToolAccessMap agents={FAILED} defaultAgent="coder" defaultOpenTool="github" labels={{ title: `Tool access (${scheme}, failed)`, agents: `Agents (${scheme}, failed)` }} />
        </div>
      ))}
    </div>
  ),
};
