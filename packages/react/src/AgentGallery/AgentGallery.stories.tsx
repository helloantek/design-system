import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { AgentGalleryStates, LiveAgentGallery } from './AgentGallery.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8296-16887';

const meta = {
  title: 'Patterns/Agent Gallery',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Gallery** ([open in Figma](${FIGMA_URL})): ready-made agents to add to a workspace. Categories on top filter the cards; each card says what the agent does, the apps it touches and how often it has run, and shows two rows at a time (the rest scroll). A card opens a sheet over the gallery with the agent's steps, the tools it uses and what each may do, and a sample run that plays step by step. Add to workspace calls \`onAdd\`; the agents in \`added\` say Added on the card and on the sheet.

The sheet is a dialog: focus moves to its close button, Escape or the scrim closes it and focus goes back to the card; the gallery behind it is inert. Adding is read out.

**When to use:** letting people pick a ready-made agent and see what it does and which apps it touches before they add it.
**When not to use:** introducing one agent (use Agent Card), or making a new agent from scratch (use Agent Builder).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Filter by category, open an agent to watch its sample run, then add it. */
export const Playground: StoryObj = {
  render: () => box(<LiveAgentGallery />),
};

/** Figma's All agents: one is already added. */
export const AllAgents: StoryObj = {
  render: () => box(<AgentGalleryStates state="all" />),
};

/** Figma's A category: only the cards that fit. */
export const Category: StoryObj = {
  render: () => box(<AgentGalleryStates state="category" />),
};

/** Figma's Preview: steps, tools, and a sample run playing. */
export const Preview: StoryObj = {
  render: () => box(<AgentGalleryStates state="preview" />),
};

/** Figma's Added: the sheet and the card say so. */
export const Added: StoryObj = {
  render: () => box(<AgentGalleryStates state="added" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <AgentGalleryStates state="all" />
          <AgentGalleryStates state="added" />
        </div>
      ))}
    </div>
  ),
};
