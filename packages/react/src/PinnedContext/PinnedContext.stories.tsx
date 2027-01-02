import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LivePinned, Pinned } from './PinnedContext.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8480-20677';

const meta = {
  title: 'Patterns/Pinned Context',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Pinned Context** ([open in Figma](${FIGMA_URL})): key facts kept above the conversation (a budget, a tone, a date) so every reply takes them into account.

Pass the \`message\` with the \`facts\` it offers and the \`answer\`. Pressing a fact's chip pins it: it flies up and is lit for a moment; pressing it again, or Unpin, gives it back to the message. Each pin shows how many replies used it and can be edited in place (Enter saves, Esc cancels). The answer lists the pins it \`used\`. The pins are \`pins\` and \`onPinsChange\`, newest first; finding the facts and counting the \`uses\` is yours.

**When to use:** long chats where a few facts must hold for every answer: a trip plan, a brief, a budget, a style.
**When not to use:** memory that lasts across chats (use Memory Panel), or files the chat reads (attach them).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 'min(500px, calc(100vw - 32px))' }}>{node}</div>;

/** Pin facts from the message, edit or unpin them, then ask again: the reply lists the pins it used. */
export const Playground: StoryObj = { render: () => box(<LivePinned />) };

/** Figma's Nothing pinned: the message offers its facts as chips. */
export const NothingPinned: StoryObj = { render: () => box(<Pinned moment="empty" />) };
/** Figma's Just pinned: the new pin is lit. */
export const JustPinned: StoryObj = { render: () => box(<Pinned moment="pinned" />) };
/** Figma's In use: each pin counts the replies that used it, replies list them. */
export const InUse: StoryObj = { render: () => box(<Pinned moment="used" />) };
/** Figma's Editing: the pin becomes a field, Enter saves, Esc cancels. */
export const Editing: StoryObj = { render: () => box(<Pinned moment="editing" />) };
/** Figma's Unpinned: the fact goes back to its message as a chip. */
export const Unpinned: StoryObj = { render: () => box(<Pinned moment="unpinned" />) };

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '500px 500px', gap: 40, alignItems: 'start' }}>
          <Pinned moment="used" />
          <Pinned moment="pinned" />
        </div>
      ))}
    </div>
  ),
};
