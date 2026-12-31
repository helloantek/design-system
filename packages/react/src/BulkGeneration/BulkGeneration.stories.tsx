import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bulk, LiveBulkGeneration } from './BulkGeneration.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8378-18846';

const meta = {
  title: 'Patterns/Bulk Generation',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Bulk Generation** ([open in Figma](${FIGMA_URL})): AI writes one field for many rows at once, and people check it before anything is saved.

**BulkGeneration** takes a \`status\` (\`setup\`, \`running\`, \`paused\`, \`review\` or \`applied\`) and every row of the run in \`rows\` (\`id\`, \`name\`, \`meta\`, the current text in \`before\`, the new text in \`after\`, \`status\`: \`queued\`, \`running\`, \`done\` or \`failed\`, with an \`error\`); \`visible\` picks the rows listed. Set up picks the rows (\`rowSets\`), the field it writes into (\`targets\`; a field AI can't write is disabled) and the \`instruction\`, whose {Column} marks show in violet; Insert a column (\`columns\`) puts a mark at the caret. The listed rows preview the new text, the footer shows the \`estimate\`, Try again (\`onTryAgain\`) and Generate (\`onGenerate\`).

While it runs, the counts, the cost (\`costPerRow\`), the share done and the \`eta\` sit over a map with a tile per row; Pause (\`onPause\`) lets the rows that write finish and starts no new ones, Resume (\`onResume\`) goes on, Cancel (\`onCancel\`) skips the rest, Retry (\`onRetry\`) runs a failed row again. A polite status reads the progress; the map is decorative. In review every done row starts kept: its checkbox (\`dropped\`, \`defaultDropped\`, \`onDroppedChange\`) drops it, Keep all is mixed in between; Apply (\`onApply\`) gets the kept ids, Discard all (\`onDiscard\`) and Retry N failed (\`onRetryFailed\`) are there too. Applied counts what was saved (\`appliedMeta\`), says what kept its old text and offers Undo (\`onUndo\`).

**When to use:** filling or rewriting one field for tens or hundreds of rows (descriptions, titles, tags), where people need to see the instruction work before it runs and keep or drop what it wrote.
**When not to use:** one row at a time (use AI Column or Writing Assistant), or edits that can't be checked before they are saved.`,
      },
    },
  },
} satisfies Meta;

export default meta;

/** Generate writes three rows at a time; Pause, Resume, Cancel, Retry, Keep all, Apply and Undo work; Insert a column adds a mark. */
export const Playground: StoryObj = {
  render: () => <LiveBulkGeneration />,
};

/** Figma's Set up: rows, the field, the instruction with {Column} marks, a preview on 3 rows and Generate 40. */
export const SetUp: StoryObj = {
  name: 'Set up',
  render: () => <Bulk moment="setup" />,
};

/** Figma's Write into: the fields it can write into; Price is disabled. */
export const WriteInto: StoryObj = {
  render: () => (
    <div style={{ minHeight: 740 }}>
      <Bulk moment="write-into" />
    </div>
  ),
};

/** Figma's Running: counts, the row map, a row that writes and one that failed. */
export const Running: StoryObj = {
  render: () => <Bulk moment="running" />,
};

/** Figma's Paused: the rows that were writing finished; nothing new starts. */
export const Paused: StoryObj = {
  render: () => <Bulk moment="paused" />,
};

/** Figma's Review: every done row kept but one; Apply 38. */
export const Review: StoryObj = {
  render: () => <Bulk moment="review" />,
};

/** Figma's Applied: what was saved, what kept its old text, Undo. */
export const Applied: StoryObj = {
  render: () => <Bulk moment="applied" />,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: '560px 560px', gap: 40, alignItems: 'start' }}>
          <Bulk moment="running" />
          <Bulk moment="review" />
        </div>
      ))}
    </div>
  ),
};
