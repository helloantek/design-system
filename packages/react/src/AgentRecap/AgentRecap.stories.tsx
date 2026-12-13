import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentRecap } from './AgentRecap';
import { ACTED, AXIS, NIGHT, QUIET, QUIET_NIGHT, SINCE, SPAN } from './AgentRecap.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6402-6436';

const meta = {
  title: 'Patterns/Agent Recap',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Recap** ([open in Figma](${FIGMA_URL})): what the agents did while you were away (\`since\`, \`span\` minutes). The night is a small activity chart with a peak per event (\`at\`, \`size\`), its dot coloured by how it ended; under it a board of what needs you, what failed and what's done, each acted on right on the card (\`actions\`, \`onAction\`; \`acted\` once done). Pointing at a peak shows that moment (\`summary\`); a \`quiet\` night says so instead of a board.

**When to use:** people come back to agents that worked unattended (overnight, over a weekend) and need to catch up and act.
**When not to use:** they watch the agents live (use Agent Monitor or Running Now), or there is a single run to report (use Agent Trail).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

function Live() {
  const [items, setItems] = useState(NIGHT);
  return (
    <AgentRecap
      since={SINCE}
      span={SPAN}
      axis={AXIS}
      items={items}
      onAction={(id, action) => {
        if (action === 'Approve' || action === 'Merge' || action === 'Retry')
          setItems((now) => [...now.filter((i) => i.id !== id && i.status !== 'done'), ...now.filter((i) => i.id === id).map((i) => ({ ...i, status: 'done' as const, acted: action === 'Retry' ? 'Ran again' : action === 'Merge' ? 'Merged' : 'Approved', actions: ['Undo'] })), ...now.filter((i) => i.id !== id && i.status === 'done')]);
      }}
    />
  );
}

/** Approve, merge or retry a card and it moves to done; point at a peak to see that moment. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Recap. */
export const Recap: StoryObj = {
  render: () => box(<AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={NIGHT} />),
};

/** Figma's Hovering a peak. */
export const HoveringAPeak: StoryObj = {
  render: () => box(<AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={NIGHT} defaultPeak="sync" />),
};

/** Figma's Acted on a card. */
export const ActedOnACard: StoryObj = {
  render: () => box(<AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={ACTED} />),
};

/** Figma's Quiet night. */
export const QuietNight: StoryObj = {
  render: () => box(<AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={QUIET_NIGHT} quiet={QUIET} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={NIGHT} defaultPeak="sync" labels={{ title: `While you were away (${scheme})` }} />
          <AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={QUIET_NIGHT} quiet={QUIET} labels={{ title: `While you were away (${scheme}, quiet)` }} />
        </div>
      ))}
    </div>
  ),
};
