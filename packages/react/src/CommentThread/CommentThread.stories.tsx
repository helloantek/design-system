import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { PricingThread } from './CommentThread.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6749-12545';

const meta = {
  title: 'Patterns/Comment Thread',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Comment Thread** ([open in Figma](${FIGMA_URL})): one comment with its replies, pinned to a selection. \`people\` are everyone in the thread (an \`assistant\` gets its tile and an Assistant badge), \`messages\` what they wrote, oldest first. A message can carry a command (\`badge\`: /edit), show an assistant at work (\`working\`) or what it did (\`result\`): one line that folds open to the changes (\`open\`, \`onOpenChange\`), with **Undo edit** (\`onUndo\`). Typing **@** in the reply suggests who to ask (arrows, Enter or Tab picks, Escape closes); \`onSend\` gets the reply. **Resolve** (\`resolved\`, \`onResolvedChange\`) fades the thread back. \`mentionQuery\`, \`mentionOptions\` and \`insertMention\` come from \`@helloantek/ds-core\`.

**When to use:** a discussion tied to one place in a document or design, where an assistant can be asked to make the change and says what it did.
**When not to use:** a chat with an assistant that is not about one place (use the chat patterns), or every comment of a page at once (use Comments Panel).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 400 }}>{node}</div>;

/** Reply, ask @Atlas, open the result and undo it, resolve the thread. */
export const Playground: StoryObj = {
  render: () => box(<PricingThread />),
};

/** Figma's Asked: the assistant is at work. */
export const Working: StoryObj = {
  render: () => box(<PricingThread start="working" />),
};

/** Figma's Done: one line that opens. */
export const Done: StoryObj = {
  render: () => box(<PricingThread start="done" />),
};

/** Figma's Opened: what changed, and Undo. */
export const Opened: StoryObj = {
  render: () => box(<PricingThread start="opened" />),
};

/** Figma's Typing @: who can answer. */
export const Mention: StoryObj = {
  render: () => box(<PricingThread start="mention" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 400px)', gap: 40, alignItems: 'start' }}>
          <PricingThread start="working" />
          <PricingThread start="opened" />
        </div>
      ))}
    </div>
  ),
};
