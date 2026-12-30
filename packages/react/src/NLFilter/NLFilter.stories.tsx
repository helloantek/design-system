import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Deals, LiveNLFilter } from './NLFilter.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8379-18943';

const meta = {
  title: 'Patterns/NL Filter',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **NL Filter** ([open in Figma](${FIGMA_URL})): a sentence becomes filter chips.

People type what they want and press Enter (\`onSubmit\`). While \`reading\`, the field shows a spinner and the chip row placeholders. Then pass the \`conditions\` you read, each with the words it came \`from\` in the \`read\` sentence: they drop in as Filter Chips, those words are underlined, and the header rolls from the count before to \`count\`. What you could not read goes in \`unread\`: an amber note with a suggestion and Add. With \`fields\`, a chip opens to change its field, operator or value (\`onChange\`); × and Remove call \`onRemove\`, Clear \`onClear\`. \`NLFilterList\` shows the matching rows. Reading the sentence is yours; \`sentenceSegments\` and \`findPhrase\` (ds-core) help with the words.

**When to use:** filtering a table where people know what they want and say it faster than they click it ("deals over $10k closing this month").
**When not to use:** filters built by hand from known fields (use Filter Bar), or searching text (use a search field).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640, minHeight: 420 }}>{node}</div>;

/** Press Enter: it reads, the chips drop in and the count rolls; Add takes the suggestion; open a chip to change it. */
export const Playground: StoryObj = {
  render: () => box(<LiveNLFilter />),
};

/** Figma's Empty: a sentence box over the table. */
export const Empty: StoryObj = {
  render: () => box(<Deals moment="empty" />),
};

/** Figma's Reading: a loader, the chip row is busy. */
export const Reading: StoryObj = {
  render: () => box(<Deals moment="reading" />),
};

/** Figma's Read: chips drop in, words underlined, the rest is said. */
export const Read: StoryObj = {
  render: () => box(<Deals moment="read" />),
};

/** Figma's Edit: a chip opens to change field, operator or value. */
export const Edit: StoryObj = {
  render: () => box(<Deals moment="edit" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <Deals moment="reading" />
          <Deals moment="read" />
        </div>
      ))}
    </div>
  ),
};
