import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentLanes } from './AgentLanes';
import type { AgentLane, AgentLaneBlockStatus } from './AgentLanes';
import { FAILED, IDLE, LIVE } from './AgentLanes.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6377-5631';

const meta = {
  title: 'Patterns/Agent Lanes',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Lanes** ([open in Figma](${FIGMA_URL})): several agents side by side on one time axis. Each of the \`lanes\` is an agent with its \`blocks\` of work over the last \`span\` minutes (times in minutes ago; a block without \`end\` is still going), linked by dashed hand-offs (\`from\`). The header counts what runs, needs you and failed. A block that needs you opens its \`question\` (\`opened\`, \`onOpenedChange\`) with Approve and Reject (\`onApprove\`, \`onReject\`); a failed one offers Retry (\`onRetry\`).

**When to use:** a few agents work on one goal at the same time and people follow who does what, when, and who handed off to whom.
**When not to use:** one agent (use Agent Trail), or many independent agents (use Agent Fleet).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (lanes: ReactNode) => <div style={{ width: 640 }}>{lanes}</div>;

const settle = (lanes: AgentLane[], id: string, status: AgentLaneBlockStatus): AgentLane[] =>
  lanes.map((lane) => ({ ...lane, blocks: lane.blocks.map((block) => (block.id === id ? { ...block, status, question: undefined } : block)) }));

function Live() {
  const [lanes, setLanes] = useState(LIVE);
  return (
    <AgentLanes
      lanes={lanes}
      onApprove={(block) => setLanes((l) => settle(l, block, 'running'))}
      onReject={(block) => setLanes((l) => settle(l, block, 'failed'))}
      onRetry={(block) => setLanes((l) => settle(l, block, 'running'))}
    />
  );
}

/** Open the block that needs you and answer it; Retry a failed block. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Live. */
export const Running: StoryObj = {
  render: () => box(<AgentLanes lanes={LIVE} />),
};

/** Figma's Waiting block opened: the question, with Approve and Reject. */
export const WaitingOpened: StoryObj = {
  render: () => <div style={{ width: 640, paddingBottom: 64 }}>{<AgentLanes lanes={LIVE} defaultOpened="rotate" />}</div>,
};

/** Figma's A block failed: the failed block and Retry. */
export const BlockFailed: StoryObj = {
  render: () => box(<AgentLanes lanes={FAILED} />),
};

/** Figma's All idle. */
export const AllIdle: StoryObj = {
  render: () => box(<AgentLanes lanes={IDLE} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 32, alignItems: 'start' }}>
          <AgentLanes lanes={LIVE} labels={{ title: `Agents (${scheme})` }} />
          <AgentLanes lanes={FAILED} labels={{ title: `Agents (${scheme}, failed)` }} />
        </div>
      ))}
    </div>
  ),
};
