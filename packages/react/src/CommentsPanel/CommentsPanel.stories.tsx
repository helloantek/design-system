import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { PricingComments } from './CommentsPanel.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6752-12729';

const meta = {
  title: 'Patterns/Comments Panel',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Comments Panel** ([open in Figma](${FIGMA_URL})): a sidebar of comments next to a document, newest on top. Tabs show all comments, the questions or the /edit comments (\`tab\`, \`onTabChange\`); the Edits count says how many edits wait. An /edit comment (\`edit\`) offers **Run edit** (\`onRun\`); running (\`status: 'running'\`) it says the assistant is editing, applied (\`status: 'applied'\`, \`changes\`) what it changed, with **Undo** (\`onUndo\`). A resolved comment (\`resolvedBy\`) fades back. The composer at the bottom hands a new comment to \`onSend\`; \`parseEditCommand\`, \`commentsInTab\` and \`editsWaiting\` come from \`@helloantek/ds-core\`.

**When to use:** every comment on a page or document in one place, beside it, where some comments ask the assistant for a change.
**When not to use:** the replies to one comment where it is pinned (use Comment Thread), or a chat with the assistant (use the chat patterns).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 380 }}>{node}</div>;

/** Switch tabs, run an edit and undo it, add a comment (start one with /edit). */
export const Playground: StoryObj = {
  render: () => box(<PricingComments />),
};

/** Figma's All: questions and edits, newest on top. */
export const All: StoryObj = {
  render: () => box(<PricingComments start="all" />),
};

/** Figma's Edits: one running, one applied with Undo. */
export const Edits: StoryObj = {
  render: () => box(<PricingComments start="edits" />),
};

/** Figma's Empty tab: says what will land here. */
export const EmptyTab: StoryObj = {
  render: () => box(<PricingComments start="empty" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 380px)', gap: 40, alignItems: 'start' }}>
          <PricingComments start="all" />
          <PricingComments start="edits" />
        </div>
      ))}
    </div>
  ),
};
