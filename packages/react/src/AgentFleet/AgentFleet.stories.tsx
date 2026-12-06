import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentFleet, type AgentFleetAgent, type AgentFleetStatus } from './AgentFleet';
import { AGENTS } from './AgentFleet.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6321-4407';

const meta = {
  title: 'Patterns/Agent Fleet',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Fleet** ([open in Figma](${FIGMA_URL})): several lead agents (\`agents\`) side by side, each with its model, status, tools, task, cost and time, and a footer that sums up its \`subAgents\`: how many need you, else how many failed, else how many run, else all done. The header counts agents, sub-agents, what runs and what needs you, and the fleet's \`cost\`. A click opens an agent (\`opened\`, \`onOpenedChange\`): its sub-agents line up beside it, linked to it, and the other agents step back; a failed sub-agent offers Resolve (\`onResolve\`), one that needs you Review (\`onReview\`). Escape closes it.

**When to use:** several lead agents side by side, each summing up its sub-agents, with a way to open one and see them.
**When not to use:** the structure is deep and who started whom matters (use Agent Tree), or timing matters more than status (use Agent Lanes).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (fleet: ReactNode, width = 600) => <div style={{ width }}>{fleet}</div>;

const settle = (agents: AgentFleetAgent[], id: string, status: AgentFleetStatus, note: string): AgentFleetAgent[] =>
  agents.map((agent) => ({ ...agent, subAgents: agent.subAgents?.map((sub) => (sub.id === id ? { ...sub, status, note } : sub)) }));

function Live() {
  const [agents, setAgents] = useState(AGENTS);
  return <AgentFleet agents={agents} cost="$4.80" onResolve={(id) => setAgents((list) => settle(list, id, 'running', 'Renewing the certificate'))} onReview={(id) => setAgents((list) => settle(list, id, 'running', 'Merging'))} />;
}

/** Open an agent, then Resolve or Review a sub-agent; Escape closes it. */
export const Playground: StoryObj = {
  render: () => box(<Live />, 640),
};

/** Figma's Fleet card. */
export const Fleet: StoryObj = {
  render: () => box(<AgentFleet agents={AGENTS} cost="$4.80" />),
};

/** Figma's Failed sub-agent: Release manager opened, iOS build offers Resolve. */
export const FailedOpened: StoryObj = {
  render: () => box(<AgentFleet agents={AGENTS} cost="$4.80" defaultOpened="release" />, 640),
};

/** Figma's Needs-you sub-agent: Launch lead opened, Coder offers Review. */
export const NeedsYouOpened: StoryObj = {
  render: () => box(<AgentFleet agents={AGENTS} cost="$4.80" defaultOpened="launch" />, 640),
};

/** Figma's Empty. */
export const Empty: StoryObj = {
  render: () => box(<AgentFleet />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '600px 640px', gap: 32, alignItems: 'start' }}>
          <AgentFleet agents={AGENTS} cost="$4.80" labels={{ title: `Fleet (${scheme})` }} />
          <AgentFleet agents={AGENTS} cost="$4.80" defaultOpened="release" labels={{ title: `Fleet (${scheme}, opened)` }} />
        </div>
      ))}
    </div>
  ),
};
