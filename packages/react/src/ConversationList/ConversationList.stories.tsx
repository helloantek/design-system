import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Chats, LiveConversationList } from './ConversationList.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8469-19213';

const meta = {
  title: 'Patterns/Conversation List',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Conversation List** ([open in Figma](${FIGMA_URL})): the chat history beside a conversation.

Pass the \`chats\`, each with its \`title\`, the \`model\` that answered and its \`icon\`, whether it is \`pinned\`, and its \`group\` (the day: Today, Yesterday, Previous 7 days). Pinned chats come first; the open chat (\`activeId\`) is raised, and a row opens its chat (\`onSelect\`). On hover or focus a row offers Pin (\`onPinChange\`), Rename (the row becomes a field: Enter saves with \`onRename\`, Esc cancels) and Delete: the row offers Undo for \`undoSeconds\` (5) and only then asks \`onDelete\`. A chat with \`naming\` shows a spinner until its title arrives. The search filters as you type, marks the matched words and offers Clear search when nothing matches. \`conversationGroups\`, \`conversationMatches\` and \`titlePieces\` (ds-core) do the grouping and the search.

**When to use:** a chat product where people come back to earlier conversations and need to find, pin or tidy them.
**When not to use:** page navigation, or stepping between versions of one answer (use Branch Switcher).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 300 }}>{node}</div>;

/** Open, pin, rename and delete chats (Undo for 5 s); New chat names itself; search filters. */
export const Playground: StoryObj = {
  render: () => box(<LiveConversationList />),
};

/** Figma's At rest: pinned first, then by day; the open chat is raised. */
export const AtRest: StoryObj = {
  render: () => box(<Chats moment="rest" />),
};

/** Figma's Hover: Pin, Rename and Delete take the place of the model. */
export const Hover: StoryObj = {
  render: () => box(<Chats moment="hover" />),
};

/** Figma's Rename: the row becomes a field, Enter saves, Esc cancels. */
export const Rename: StoryObj = {
  render: () => box(<Chats moment="rename" />),
};

/** Figma's Deleted: the row offers Undo for 5 seconds. */
export const Deleted: StoryObj = {
  render: () => box(<Chats moment="deleted" />),
};

/** Figma's New chat: a loader, then the title types in. */
export const NewChat: StoryObj = {
  render: () => box(<Chats moment="naming" />),
};

/** Figma's Search: rows filter as you type, the match is bold. */
export const Search: StoryObj = {
  render: () => box(<Chats moment="search" />),
};

/** Figma's No match: say so and offer to clear the search. */
export const NoMatch: StoryObj = {
  render: () => box(<Chats moment="empty" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 300px)', gap: 40, alignItems: 'start' }}>
          <Chats moment="hover" />
          <Chats moment="deleted" />
        </div>
      ))}
    </div>
  ),
};
