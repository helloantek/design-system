import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Artifact, LiveArtifact } from './ArtifactPanel.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8475-20070';

const meta = {
  title: 'Patterns/Artifact Panel',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Artifact Panel** ([open in Figma](${FIGMA_URL})): a document or a file of code the AI wrote, open beside the chat.

Pass the file's \`name\`, its \`kind\` and all its \`versions\`, oldest first, each with its whole \`text\`, its \`time\` and a \`note\` on why it changed. v1 v2 v3 step through them (the newest by default; \`version\`, \`onVersionChange\`). The lines that changed from the version before are marked, and the footer counts them. Copy and Download take the version in view. To stream a new version, add it, let its \`text\` grow and set \`writing\`: the panel shows it and follows the text until you scroll up. \`ArtifactCard\` is the same file inside an answer, with Open. Give the panel a height and its text scrolls.

**When to use:** an answer that is a thing to keep: a document, a file of code, an email, a plan that will change over a few turns.
**When not to use:** short answers that belong in the message itself, or comparing two answers (use Response Variants).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 'min(500px, calc(100vw - 32px))' }}>{node}</div>;

/** Step through the versions, copy or download one, close and open the panel, and ask for a version that streams in. */
export const Playground: StoryObj = {
  render: () => box(<LiveArtifact />),
};

/** Figma's Latest: v3 in view, the lines changed from v2 are marked. */
export const Latest: StoryObj = { render: () => box(<Artifact moment="latest" />) };
/** Figma's Earlier: v1, the first version has nothing to compare. */
export const Earlier: StoryObj = { render: () => box(<Artifact moment="earlier" />) };
/** Figma's Writing: v4 streams in, the text follows the caret. */
export const Writing: StoryObj = { render: () => box(<Artifact moment="writing" />) };
/** Figma's Code: monospace with line numbers, changed lines marked. */
export const Code: StoryObj = { render: () => box(<Artifact moment="code" />) };
/** Figma's Copied: Copy confirms, then goes back. */
export const Copied: StoryObj = { render: () => box(<Artifact moment="copied" />) };
/** Figma's In the chat: the answer holds a card that opens the panel. */
export const InTheChat: StoryObj = { render: () => box(<Artifact moment="chat" />) };

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '500px 500px', gap: 40, alignItems: 'start' }}>
          <Artifact moment="latest" />
          <Artifact moment="code" />
        </div>
      ))}
    </div>
  ),
};
