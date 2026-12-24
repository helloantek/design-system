import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { VatRoundingReview } from './ChangesetReview.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8098-15449';

const meta = {
  title: 'Patterns/Changeset Review',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Changeset Review** ([open in Figma](${FIGMA_URL})): every file an agent changed, with a decision per hunk. Give it the \`branch\` and the \`files\`, each with its \`added\` and \`removed\` lines and its \`hunks\`. The header sums them; each file row shows how many of its hunks are decided. An open file (\`openFile\`, \`defaultOpenFile\`, \`onOpenFileChange\`) lists its hunks as a diff with Reject and Accept (\`onDecide\`); a decided hunk keeps its verdict with Undo, a rejected one dims and takes a reason (\`onReasonChange\`). Apply (\`onApply\`) takes only the accepted hunks; while some wait the footer offers Reject the rest (\`onRejectRest\`), once all are decided with some rejected, Send back to the agent (\`onSendBack\`). \`status="applied"\` folds it to one line with the \`commit\` and Undo (\`onUndo\`). \`changesetCount\`, \`decideHunk\` and \`rejectUndecidedHunks\` from \`@helloantek/ds-core\`. Focus follows each decision.

**When to use:** an agent changed code or config in several files and a person keeps some of the changes and sends the rest back.
**When not to use:** edits to prose (use Inline Diff), changes to records or settings (use Change Preview), or a single command to approve (use Agent Terminal).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Accept, reject and undo hunks; reject the rest; apply. */
export const Playground: StoryObj = {
  render: () => box(<VatRoundingReview />),
};

/** Figma's Reviewing: a file open, one hunk decided, the next waits. */
export const Reviewing: StoryObj = {
  render: () => box(<VatRoundingReview start="reviewing" />),
};

/** Figma's Rejected: the hunk steps back, and the agent can be told why. */
export const Rejected: StoryObj = {
  render: () => box(<VatRoundingReview start="rejected" />),
};

/** Figma's All decided: each file sums up its verdicts. */
export const AllDecided: StoryObj = {
  render: () => box(<VatRoundingReview start="decided" />),
};

/** Figma's Applied: one line with the commit. */
export const Applied: StoryObj = {
  render: () => box(<VatRoundingReview start="applied" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <VatRoundingReview start="rejected" />
          <VatRoundingReview start="decided" />
        </div>
      ))}
    </div>
  ),
};
