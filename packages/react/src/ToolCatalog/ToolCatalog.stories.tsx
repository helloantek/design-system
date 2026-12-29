import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveToolCatalog, SupportTools } from './ToolCatalog.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8298-17388';

const meta = {
  title: 'Patterns/Tool Catalog',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tool Catalog** ([open in Figma](${FIGMA_URL})): which tools an agent may use before it goes live. A search on top; the tools in \`groups\` that fold, each counting what is on; a switch per tool. A tool that only reads says Read only, one that writes says Writes and, while on, what it risks; one that can do both offers Read or Read and write. The footer counts the tools that can change data.

Changes stay in \`value\` until Save (\`onSave\`), which you pass back as \`saved\`; Discard goes back to \`saved\`. While searching, only the matches show, in their groups.

**When to use:** choosing an agent's tools and how much each may do, in a settings page, before the agent runs on its own.
**When not to use:** asking for one permission when the agent needs it (use Permission Request), or which servers the tools come from (use MCP Servers).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** Switch tools, pick Read or Read and write, search, fold a group, then Save or Discard. */
export const Playground: StoryObj = {
  render: () => box(<LiveToolCatalog />),
};

/** Figma's As saved: groups fold, each counts what is on. */
export const AsSaved: StoryObj = {
  render: () => box(<SupportTools state="default" />),
};

/** Figma's Changed: a tool that writes says what it changes. */
export const Changed: StoryObj = {
  render: () => box(<SupportTools state="changed" />),
};

/** Figma's Searching: only the matches, their groups open. */
export const Searching: StoryObj = {
  render: () => box(<SupportTools state="search" />),
};

/** Figma's Saved: Save confirms, the count stays. */
export const Saved: StoryObj = {
  render: () => box(<SupportTools state="saved" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <SupportTools state="changed" />
          <SupportTools state="search" />
        </div>
      ))}
    </div>
  ),
};
