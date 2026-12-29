import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { FrontDesk, LiveAgentCard, MentionThread } from './AgentCard.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8294-16718';

const meta = {
  title: 'Patterns/Agent Card',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Card** ([open in Figma](${FIGMA_URL})): who an agent is before you give it work. Its tile and name, what it does (\`role\`), its \`status\` (ready, working with a spinner and its \`tasks\`, paused with who paused it, offline), the apps it can use (\`tools\`), three numbers from the last 30 days (\`figures\`) and the one thing it asks a person first (\`asksFirst\`). View activity and Assign task show when you handle them; Assign task waits while the agent is paused or offline, and its tools dim while it is offline.

\`size="sm"\` is the hover card of an @mention: put it in a Hover Card with \`className="ds-agent-card__popover"\`, on a link with \`ds-agent-card__mention\`. The state line is a live region, so a change of state is read out.

**When to use:** introducing an agent where people hand it work: a team page, a directory, or a hover card when someone @mentions it in a thread.
**When not to use:** picking from many ready-made agents (use Agent Gallery), or watching what an agent is doing right now (use Agent Monitor or Running Now).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 380 }}>{node}</div>;

/** Assign task gives it work, which it finishes a few seconds later; pause it or take it offline and Assign task waits. */
export const Playground: StoryObj = {
  render: () => box(<LiveAgentCard />),
};

/** Figma's Ready: what it does, what it can use, how it has done. */
export const Ready: StoryObj = {
  render: () => box(<FrontDesk state="ready" />),
};

/** Figma's Working: a spinner and how many tasks. */
export const Working: StoryObj = {
  render: () => box(<FrontDesk state="working" />),
};

/** Figma's Paused: who paused it; Assign task waits. */
export const Paused: StoryObj = {
  render: () => box(<FrontDesk state="paused" />),
};

/** Figma's Offline: since when; its tools dim. */
export const Offline: StoryObj = {
  render: () => box(<FrontDesk state="offline" />),
};

/** Figma's Hover card: rest the pointer on the @mention, or tab to it, for the small card. */
export const HoverCard: StoryObj = {
  render: () => <div style={{ width: 380, paddingBottom: 160 }}>{<MentionThread />}</div>,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 380px)', gap: 40, alignItems: 'start' }}>
          <FrontDesk state="working" />
          <div style={{ paddingBottom: 160 }}>
            <MentionThread open />
          </div>
        </div>
      ))}
    </div>
  ),
};
