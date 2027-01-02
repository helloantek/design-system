import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Exchange, LiveBranchSwitcher } from './BranchSwitcher.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8470-19357';

const meta = {
  title: 'Patterns/Branch Switcher',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Branch Switcher** ([open in Figma](${FIGMA_URL})), with **Message Edit**: every edit or retry of a message keeps its own answer.

Pass the \`versions\` of the exchange, oldest first, each with its \`message\`, \`time\` (\`edited\` reads "Edited · 2:14 PM"), \`answer\` (and \`answerText\` for Copy), or \`writing\` while its answer comes. ‹ 2 / 3 › steps between them (\`current\`), the message and its answer change together; a new version is shown as it arrives. Edit turns the message into a field: Send or Enter asks \`onSend\` with the new text (it stays off until the text changes), Esc cancels, and the answer dims meanwhile. Retry asks \`onRetry\`; thumbs up and down call \`onRate\`. Adding the version and answering it is yours.

**When to use:** a chat where people reword a question or retry an answer and want to compare what each version got back.
**When not to use:** two answers to the same message shown at once for a pick (use Response Variants), or the list of chats (use Conversation List).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 500 }}>{node}</div>;

/** ‹ › between three versions; Edit and Send makes version 4, Retry asks again. */
export const Playground: StoryObj = {
  render: () => box(<LiveBranchSwitcher />),
};

/** Figma's Latest: version 3 of 3, Next is off. */
export const Latest: StoryObj = {
  render: () => box(<Exchange moment="latest" />),
};

/** Figma's Earlier: version 1 of 3, message and answer change together. */
export const Earlier: StoryObj = {
  render: () => box(<Exchange moment="earlier" />),
};

/** Figma's Writing: a new version waits for its answer. */
export const Writing: StoryObj = {
  render: () => box(<Exchange moment="writing" />),
};

/** Figma's Message Edit: the message becomes a field, Send makes version 4. */
export const MessageEdit: StoryObj = {
  render: () => box(<Exchange moment="edit" />),
};

/** Figma's Message Edit, unchanged: Send stays off until the text changes. */
export const MessageEditUnchanged: StoryObj = {
  render: () => box(<Exchange moment="unchanged" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 500px)', gap: 40, alignItems: 'start' }}>
          <Exchange moment="latest" />
          <Exchange moment="edit" />
        </div>
      ))}
    </div>
  ),
};
