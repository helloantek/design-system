import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { PostReactions, ReactionPost } from './ReactionBar.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6757-12888';

const meta = {
  title: 'Patterns/Reaction Bar',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Reaction Bar** ([open in Figma](${FIGMA_URL})): the reactions under a post or message. Each reaction is a small Toggle with its icon and count (\`reactions\`), pressed when you gave it; pressing it again takes it back (\`onToggle\`; \`toggleReaction\` from \`@helloantek/ds-core\` flips it). Share sits at the end (\`onShare\`). Counts are shortened, 1200 → 1.2k. \`compact\` drops the borders for a dense feed.

**When to use:** quick, countable responses to a post, comment or message.
**When not to use:** a single on/off setting (use Switch or Toggle), or actions that change the post itself (use Message Actions).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, width = 360) => <div style={{ width }}>{node}</div>;

/** Press a reaction to give it, again to take it back. */
export const Playground: StoryObj = {
  render: () => box(<PostReactions />),
};

/** Figma's Default: nothing chosen yet. */
export const Default: StoryObj = {
  render: () => box(<PostReactions start="default" />),
};

/** Figma's Liked: your like is in, the heart filled. */
export const Liked: StoryObj = {
  render: () => box(<PostReactions start="liked" />),
};

/** Figma's In a post: at the bottom of the card. */
export const InAPost: StoryObj = {
  render: () => box(<ReactionPost />),
};

/** Figma's Compact: borderless, for a dense feed; large counts shortened. */
export const Compact: StoryObj = {
  render: () => box(<PostReactions start="compact" />, 280),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 360px)', gap: 40, alignItems: 'start' }}>
          <ReactionPost />
          <PostReactions start="compact" />
        </div>
      ))}
    </div>
  ),
};
