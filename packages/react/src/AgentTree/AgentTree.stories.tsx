import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentTree, type AgentTreeAgent } from './AgentTree';
import { DONE, FAILED, FOLDED, RUNNING } from './AgentTree.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6348-4518';

const meta = {
  title: 'Patterns/Agent Tree',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Tree** ([open in Figma](${FIGMA_URL})): who started whom. An orchestrator (\`root\`) and its sub-agents (\`children\`) as a live tree, each card with its status, model, task, the cost of its branch (its own \`cost\` and everything under it) and its time. A branch folds to one line with how many agents it hides and what they cost (\`folded\`). A failed sub-agent opens its branch and offers Retry (\`onRetry\`) when none of its own sub-agents caused the failure; the header counts those failures.

**When to use:** showing who started whom in a run with an orchestrator and nested sub-agents, with costs rolled up per branch.
**When not to use:** agents are peers with no hierarchy (use Agent Fleet), or calls go both ways between agents and tools (use Agent Graph).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

const retry = (agent: AgentTreeAgent, id: string): AgentTreeAgent => ({
  ...agent,
  status: agent.id === id ? 'running' : agent.status === 'failed' && agent.children?.some((child) => child.id === id) ? 'running' : agent.status,
  task: agent.id === id ? 'Run the checkout tests again' : agent.task,
  children: agent.children?.map((child) => retry(child, id)),
});

function Live() {
  const [root, setRoot] = useState(FAILED);
  return <AgentTree root={root} defaultFolded={['researcher']} onRetry={(id) => setRoot((now) => retry(now, id))} />;
}

/** Fold and open branches; Retry the Tester. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Running. */
export const Running: StoryObj = {
  render: () => box(<AgentTree root={RUNNING} defaultFolded={['researcher']} />),
};

/** Figma's A sub-agent failed: the Coder's branch is open and the Tester offers Retry. */
export const SubAgentFailed: StoryObj = {
  render: () => box(<AgentTree root={FAILED} defaultFolded={['researcher', 'coder']} />),
};

/** Figma's Branch folded. */
export const BranchFolded: StoryObj = {
  render: () => box(<AgentTree root={FOLDED} defaultFolded={['researcher', 'coder']} />),
};

/** Figma's Done. */
export const Done: StoryObj = {
  render: () => box(<AgentTree root={DONE} defaultFolded={['researcher', 'coder']} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <AgentTree root={RUNNING} defaultFolded={['researcher']} labels={{ title: `Agents (${scheme})` }} />
          <AgentTree root={FAILED} defaultFolded={['researcher']} labels={{ title: `Agents (${scheme}, failed)` }} />
        </div>
      ))}
    </div>
  ),
};
