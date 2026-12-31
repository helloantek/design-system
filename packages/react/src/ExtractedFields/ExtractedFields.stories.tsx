import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Invoice, LiveExtractedFields } from './ExtractedFields.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8372-17909';

const meta = {
  title: 'Patterns/Extracted Fields',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Extracted Fields** ([open in Figma](${FIGMA_URL})): a form filled from a document as it is read. Each field shows its value and how sure the reading is (amber below 90%).

Pass the \`fields\` as they come in: one without a \`value\` is still being read (a placeholder bar), one with two \`readings\` asks for a pick (\`onPick\`), and \`reading\` ("Reading page 1 of 2") shows while the document is read. P (or hover) on a field shows the line of the document its value came from (\`source\`); Enter edits it (\`onEdit\`), and an edited or picked value keeps a mark. The main button waits until every field is read and every conflict has a pick. Reading the document is yours.

**When to use:** checking values read from an invoice, receipt or contract before they are saved, and settling the ones the reading is unsure about.
**When not to use:** filling a form on the page from a chat or a document the user already sees (use the form itself with suggestions), or reading many documents at once (use Bulk Generation).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 440 }}>{node}</div>;

/** Values stream in, the total waits for a pick; press P on a field to peek at its line, Enter to edit it. */
export const Playground: StoryObj = {
  render: () => box(<LiveExtractedFields />),
};

/** Figma's Reading: values stream in page by page. */
export const Reading: StoryObj = {
  render: () => box(<Invoice moment="reading" />),
};

/** Figma's Needs a check: a value read two ways. */
export const NeedsACheck: StoryObj = {
  name: 'Needs a check',
  render: () => box(<Invoice moment="check" />),
};

/** Figma's Peek: P shows the line the value came from. */
export const Peek: StoryObj = {
  render: () => box(<Invoice moment="peek" />),
};

/** Figma's Edit: Enter edits a value, an edit keeps a mark. */
export const Edit: StoryObj = {
  render: () => box(<Invoice moment="edit" />),
};

/** Figma's Ready: every field checked, Create bill. */
export const Ready: StoryObj = {
  render: () => box(<Invoice moment="ready" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 440px)', gap: 40, alignItems: 'start' }}>
          <Invoice moment="check" />
          <Invoice moment="peek" />
        </div>
      ))}
    </div>
  ),
};
