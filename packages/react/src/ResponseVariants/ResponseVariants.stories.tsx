import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveResponseVariants, Variants } from './ResponseVariants.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8477-20305';

const meta = {
  title: 'Patterns/Response Variants',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Response Variants** ([open in Figma](${FIGMA_URL})): two answers to the same message side by side, and a pick between them.

Pass the \`message\` and the \`variants\`, each with its \`state\` (\`thinking\`, \`writing\` or \`done\`) and its \`text\` so far. "I prefer this" stays off until every answer is written; picking one keeps it in the chat under the \`assistant\`'s name and folds the other away, Undo brings both back (\`picked\`, \`onPickedChange\`). In a container narrower than 480 px the answers stack. Writing the answers is yours.

**When to use:** asking people to compare two answers to one message, to keep the better one or to learn which they prefer.
**When not to use:** versions of one message after an edit or retry (use Branch Switcher), or rating a single answer (use Answer Feedback Form).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, width = 640) => <div style={{ width }}>{node}</div>;

/** Both answers think and write; pick one, then Undo. */
export const Playground: StoryObj = {
  render: () => box(<LiveResponseVariants />),
};

/** Figma's Writing: one answer writes, the other thinks; the pick waits. */
export const Writing: StoryObj = {
  render: () => box(<Variants moment="writing" />),
};

/** Figma's Undecided: both written, either can be kept. */
export const Undecided: StoryObj = {
  render: () => box(<Variants moment="undecided" />),
};

/** Figma's Picked: Response 2 kept, Response 1 folded away with Undo. */
export const Picked: StoryObj = {
  render: () => box(<Variants moment="picked" />),
};

/** Figma's Narrow: in 380 px the answers stack. */
export const Narrow: StoryObj = {
  render: () => box(<Variants moment="undecided" />, 380),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '640px 380px', gap: 40, alignItems: 'start' }}>
          <Variants moment="undecided" />
          <Variants moment="picked" />
        </div>
      ))}
    </div>
  ),
};
