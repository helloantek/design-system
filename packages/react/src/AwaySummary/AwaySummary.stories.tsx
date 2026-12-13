import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AwaySummary } from './AwaySummary';
import { ACTED, AWAY, ITEMS, MORE } from './AwaySummary.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6402-7109';

const meta = {
  title: 'Patterns/Away Summary',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Away Summary** ([open in Figma](${FIGMA_URL})): the "While you were away" card in a chat thread, right where you left off. It says how long you were \`away\` and lists what needs you, what failed and what's done (\`items\`), one short row each with one \`action\` (\`onAction\`); done items past \`doneLimit\` fold behind a count (\`moreText\`). Got it folds the card into a one-line divider in the thread (\`folded\`), which opens it again.

**When to use:** in a chat or thread with an agent that keeps working while the person is gone.
**When not to use:** outside a thread, or for a long night of many agents (use Agent Recap).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 568 }}>{node}</div>;

function Live() {
  const [items, setItems] = useState(ITEMS);
  return (
    <AwaySummary
      away={AWAY}
      items={items}
      moreText={MORE}
      onAction={(id, action) =>
        setItems((now) => now.map((item) => (item.id !== id ? item : action === 'Undo' ? { ...item, acted: undefined } : { ...item, acted: `${action === 'Approve' ? 'Approved' : 'Done'} by you` })))
      }
    />
  );
}

/** Act on a row, Got it to fold the card and the divider to open it again. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Card in the thread. */
export const CardInTheThread: StoryObj = {
  render: () => box(<AwaySummary away={AWAY} items={ITEMS} moreText={MORE} />),
};

/** Figma's Acted on a row. */
export const ActedOnARow: StoryObj = {
  render: () => box(<AwaySummary away={AWAY} items={ACTED} moreText={MORE} />),
};

/** Figma's Folded after Got it. */
export const FoldedAfterGotIt: StoryObj = {
  render: () => box(<AwaySummary away={AWAY} items={ITEMS} moreText={MORE} defaultFolded />),
};

/** Figma's Nothing new. */
export const NothingNew: StoryObj = {
  render: () => box(<AwaySummary away="40m" items={[]} defaultFolded />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 568px)', gap: 40, alignItems: 'start' }}>
          <AwaySummary away={AWAY} items={ITEMS} moreText={MORE} labels={{ title: `While you were away (${scheme})` }} />
          <AwaySummary away={AWAY} items={ACTED} moreText={MORE} labels={{ title: `While you were away (${scheme}, acted)` }} />
        </div>
      ))}
    </div>
  ),
};
