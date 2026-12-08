import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { AgentGraph } from './AgentGraph';
import { LIVE, NEEDS_YOU, QUIET } from './AgentGraph.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6501-7853';

const meta = {
  title: 'Patterns/Agent Graph',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Graph** ([open in Figma](${FIGMA_URL})): agents and the tools they call as a living network, routed like a circuit with rounded corners. Place the \`nodes\` (people, agents, tools) by their tile's centre in a graph of \`width\` × \`height\`; the \`links\` route themselves. A link's \`activity\` runs along it as a short blue stroke (a call) or comes back green (its answer); an agent at work (\`status: 'running'\`) has a soft pulse around it, one that needs you is ringed amber, and a link's \`alert\` turns it amber or red. Clicking an agent (\`selected\`) shows its \`detail\`: its calls in the last minute and its cost. Arrow keys move between agents, Escape closes the detail.

**When to use:** agents and the tools they call form a network rather than a tree, and people need to see live calls and failures.
**When not to use:** there is a clear hierarchy (use Agent Tree), or only one agent and its tools (use Tool Access Map).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 672 }}>{node}</div>;

/** Click an agent; arrow keys move between agents, Escape closes. */
export const Playground: StoryObj = {
  render: () => box(<AgentGraph {...LIVE} />),
};

/** Figma's Live. */
export const Live: StoryObj = {
  render: () => box(<AgentGraph {...LIVE} />),
};

/** Figma's Agent selected: what the Coder did in the last minute. */
export const AgentSelected: StoryObj = {
  render: () => box(<AgentGraph {...LIVE} defaultSelected="coder" />),
};

/** Figma's Needs you and a failed call. */
export const NeedsYou: StoryObj = {
  render: () => box(<AgentGraph {...NEEDS_YOU} />),
};

/** Figma's Quiet. */
export const Quiet: StoryObj = {
  render: () => box(<AgentGraph {...QUIET} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 672px)', gap: 40, alignItems: 'start' }}>
          <AgentGraph {...LIVE} defaultSelected="coder" labels={{ title: `Agent graph (${scheme})` }} />
          <AgentGraph {...NEEDS_YOU} labels={{ title: `Agent graph (${scheme}, needs you)` }} />
        </div>
      ))}
    </div>
  ),
};
