import { giveHandoff } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AgentHandoff, type Handoff } from './AgentHandoff';
import { AGENTS, HANDOFFS, NARROW_AGENTS, NARROW_HANDOFFS } from './AgentHandoff.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6157-3856';

const meta = {
  title: 'Patterns/Agent Handoff',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Handoff** ([open in Figma](${FIGMA_URL})): agents that hand work on to each other, in relay order (\`agents\`). Each agent is a card with its model, what it costs, whether it works and what it does next. Between two agents a column lists what was handed on (\`handoffs\`, each with the agent it goes \`to\`), latest on top; one passed on further (\`past\`) is faded. Opening a handoff (\`opened\`, \`onOpenedChange\`) shows the items that went along; a lost one says why and can be added back (\`onAddBack\`). A handoff can be dragged, or moved with Alt+→, only further down the relay, onto the agent that takes it (\`onGive\`; ds-core's \`giveHandoff\` gives the new list). \`narrow\` puts an agent, its handoffs and the next agent one under the other.

**When to use:** several agents pass work along a fixed chain, and people need to see what went along, what got lost and who has what.
**When not to use:** one agent's steps (use Agent Trail or Agent Plan), or agents that work side by side on the same task (use Parallel Attempts).`,
      },
    },
  },
} satisfies Meta;

export default meta;

function Live({ narrow = false }: { narrow?: boolean }) {
  const [handoffs, setHandoffs] = useState<Handoff[]>(narrow ? NARROW_HANDOFFS : HANDOFFS);
  return (
    <AgentHandoff
      agents={narrow ? NARROW_AGENTS : AGENTS}
      handoffs={handoffs}
      narrow={narrow}
      onGive={(id, agent) => setHandoffs((list) => giveHandoff(list, id, agent))}
      onAddBack={(id, item) =>
        setHandoffs((list) => list.map((h) => (h.id !== id ? h : { ...h, status: 'good', note: 'Looks good', items: h.items?.map((i) => (i.id === item ? { ...i, lost: undefined } : i)) })))
      }
    />
  );
}

/** Open a handoff, add a lost item back, drag a handoff onto an agent further down the relay (or Alt+→). */
export const Playground: StoryObj = {
  render: () => <Live />,
};

/** Figma's Overview: what each handoff carried, latest on top. */
export const Overview: StoryObj = {
  render: () => <AgentHandoff agents={AGENTS} handoffs={HANDOFFS} onGive={() => {}} onAddBack={() => {}} />,
};

/** Figma's Opened: the items that went along; a lost one says why and can be added back. */
export const Opened: StoryObj = {
  render: () => <AgentHandoff agents={AGENTS} handoffs={HANDOFFS} defaultOpened="refund" onGive={() => {}} onAddBack={() => {}} />,
};

/** Figma's Narrow: an agent, its handoff, the next agent. */
export const Narrow: StoryObj = {
  render: () => <Live narrow />,
};

// Each copy names its regions apart.
const named = (copy: string) => ({ title: `Agent handoff (${copy})`, route: (from: string, to: string) => `${from} to ${to} (${copy})` });

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'flex', flexWrap: 'wrap', gap: 32, alignItems: 'start' }}>
          <AgentHandoff agents={AGENTS} handoffs={HANDOFFS} defaultOpened="refund" onGive={() => {}} onAddBack={() => {}} labels={named(scheme)} />
          <AgentHandoff agents={NARROW_AGENTS} handoffs={NARROW_HANDOFFS} narrow labels={named(`${scheme}, narrow`)} />
        </div>
      ))}
    </div>
  ),
};
