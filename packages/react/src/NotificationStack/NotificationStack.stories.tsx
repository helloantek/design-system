import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { InboxNotices } from './NotificationStack.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6754-12802';

const meta = {
  title: 'Patterns/Notification Stack',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Notification Stack** ([open in Figma](${FIGMA_URL})): notices that pile up in a corner. The newest is in front with a counter ("1 of 3", from \`total\` and the notices left), the others peek out below it. Pointed at or focused, the stack fans out to show them all (\`fanned\`, \`onFannedChange\`). Each notice has a kind (a Badge; blue for news), who it is from, a title, a line of text and its buttons (\`onAction\`); × dismisses it (\`onDismiss\`).

**When to use:** several messages for one person that can wait until they look: news, maintenance, invitations.
**When not to use:** the outcome of something the person just did (use Sonner), or a problem on the page (use Alert).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 360 }}>{node}</div>;

/** Point at the stack to fan it out; dismiss notices or press their buttons. */
export const Playground: StoryObj = {
  render: () => box(<InboxNotices />),
};

/** Figma's Three waiting: the newest in front. */
export const ThreeWaiting: StoryObj = {
  render: () => box(<InboxNotices start="three" />),
};

/** Figma's One dismissed: the next in front, one behind. */
export const OneBehind: StoryObj = {
  render: () => box(<InboxNotices start="two" />),
};

/** Figma's Pointed at: the stack fans out. */
export const Fanned: StoryObj = {
  render: () => box(<InboxNotices start="fanned" />),
};

/** Figma's Last one: nothing behind it. */
export const LastOne: StoryObj = {
  render: () => box(<InboxNotices start="last" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 360px)', gap: 40, alignItems: 'start' }}>
          <InboxNotices start="three" />
          <InboxNotices start="fanned" />
        </div>
      ))}
    </div>
  ),
};
