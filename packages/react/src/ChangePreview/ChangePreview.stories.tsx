import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { CustomerUpdatePreview } from './ChangePreview.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8096-15332';

const meta = {
  title: 'Patterns/Change Preview',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Change Preview** ([open in Figma](${FIGMA_URL})): a dry run of what an agent's action would change, before anything changes. Each of the \`records\` lists its \`fields\` from \`before\` to \`after\` – the old value struck on red, the new one on green – with a checkbox to leave it out (\`onLeave\`; \`leaveChangeRecord\` and \`changePreviewCount\` from \`@helloantek/ds-core\`). Apply names how many changes it makes (\`onApply\`); while the dry run works (\`status="running"\`) the card says so and Apply waits, and once \`applied\` it folds to one line with Undo (\`onUndo\`). Focus follows the card as it folds.

**When to use:** before an agent edits many records, settings or rows at once, so people see the exact before and after and can leave some out.
**When not to use:** one small change that is easy to undo (just do it and offer Undo), edits to prose (use Inline Diff) or to code (use Changeset Review).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 460 }}>{node}</div>;

/** Leave a record out, apply, undo. */
export const Playground: StoryObj = {
  render: () => box(<CustomerUpdatePreview />),
};

/** Figma's Working: the dry run is still counting. */
export const Working: StoryObj = {
  render: () => box(<CustomerUpdatePreview start="running" />),
};

/** Figma's Ready: every change from before to after. */
export const Ready: StoryObj = {
  render: () => box(<CustomerUpdatePreview start="ready" />),
};

/** Figma's One left out: Apply counts only what stays. */
export const OneLeftOut: StoryObj = {
  render: () => box(<CustomerUpdatePreview start="one-left" />),
};

/** Figma's Applied: one line with Undo. */
export const Applied: StoryObj = {
  render: () => box(<CustomerUpdatePreview start="applied" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 460px)', gap: 40, alignItems: 'start' }}>
          <CustomerUpdatePreview start="one-left" />
          <CustomerUpdatePreview start="applied" />
        </div>
      ))}
    </div>
  ),
};
