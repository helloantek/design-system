import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveVersions, SupportReply } from './PromptVersions.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8138-16814';

const meta = {
  title: 'Patterns/Prompt Versions',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Prompt Versions** ([open in Figma](${FIGMA_URL})): every saved version of one prompt, newest first, with its eval score and the change against the one before. Ticking a row picks it; with two picked, Compare shows their word diff, removed words struck and added words in bold, with counts. A third tick drops the oldest pick.

Restore makes the older of the two live again (\`onLiveChange\`), moves the Live mark to it and offers Undo. The diff uses native \`<del>\` and \`<ins>\`, and focus follows each step: to the diff, to the message after Restore, back to the list.

**When to use:** a prompt that several people change over time and that runs in production, so every change can be traced and undone.
**When not to use:** picking a saved prompt to reuse (use Prompt Library) or trying a prompt once (use Prompt Playground).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 600 }}>{node}</div>;

/** Tick two versions, compare them, restore the older one and undo it. */
export const Playground: StoryObj = {
  render: () => box(<LiveVersions />),
};

/** Figma's List: newest first, Live marked. */
export const List: StoryObj = {
  render: () => box(<SupportReply state="list" />),
};

/** Figma's Two ticked: a third tick drops the oldest pick. */
export const TwoTicked: StoryObj = {
  render: () => box(<SupportReply state="picked" />),
};

/** Figma's Compare: the word diff with counts. */
export const Compare: StoryObj = {
  render: () => box(<SupportReply state="compare" />),
};

/** Figma's Restored: v12 is live again, Undo brings v14 back. */
export const Restored: StoryObj = {
  render: () => box(<SupportReply state="restored" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 40, alignItems: 'start' }}>
          <SupportReply state="picked" />
          <SupportReply state="compare" />
        </div>
      ))}
    </div>
  ),
};
