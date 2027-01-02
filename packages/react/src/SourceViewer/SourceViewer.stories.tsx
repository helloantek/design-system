import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveSource, Source } from './SourceViewer.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8476-20205';

const meta = {
  title: 'Patterns/Source Viewer',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Source Viewer** ([open in Figma](${FIGMA_URL})): opens the document behind a citation on the cited passage.

Pass the \`pages\` as text, each passage an answer cites with its \`citation\` id, and the \`citations\` in their order. The viewer scrolls to the open one (\`citation\`, \`onCitationChange\`) and marks it, the others stay lighter. The numbers and the arrows jump between them, the header says which page is in view, and pages without a citation fold into a gap. A citation whose passage is no longer on any page says so and offers the file (\`onOpenFile\`). While the document opens set \`loading\`. Narrower than 440 px the arrows go, the numbers stay.

**When to use:** checking an answer against its sources: a cited PDF, a contract, a policy, a long report.
**When not to use:** just listing the sources of an answer (Cited Answer shows them), or reading a document with no citations.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, width = 500) => <div style={{ width: `min(${width}px, calc(100vw - 32px))` }}>{node}</div>;

/** The document opens, then the numbers and the arrows jump between the passages; citation 3 has left the file. */
export const Playground: StoryObj = { render: () => box(<LiveSource />) };

/** Figma's Open on citation 2: the passage is marked, others on the page are lighter. */
export const Open: StoryObj = { render: () => box(<Source moment="open" />) };
/** Figma's Citation 4: pages without citations fold into a gap. */
export const Gap: StoryObj = { render: () => box(<Source moment="gap" />) };
/** Figma's Opening: the pane waits for the document. */
export const Opening: StoryObj = { render: () => box(<Source moment="opening" />) };
/** Figma's Narrow: the numbers step, the arrows go. */
export const Narrow: StoryObj = { render: () => box(<Source moment="narrow" />, 380) };
/** Figma's Missing: the passage is no longer in the source. */
export const Missing: StoryObj = { render: () => box(<Source moment="missing" />) };

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '500px 500px', gap: 40, alignItems: 'start' }}>
          <Source moment="open" />
          <Source moment="missing" />
        </div>
      ))}
    </div>
  ),
};
