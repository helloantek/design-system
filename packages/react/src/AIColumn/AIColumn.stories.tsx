import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { Leads, LiveAIColumn } from './AIColumn.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8374-18006';

const meta = {
  title: 'Patterns/AI Column',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **AI Column** ([open in Figma](${FIGMA_URL})): a table column the AI fills row by row from one \`prompt\`.

Pass the other \`columns\` and the \`rows\`, each with its AI \`cell\`: \`empty\` (not run), \`queued\`, \`filling\` (placeholder bars), \`done\` with its \`value\` (and a \`detail\` shown on hover: its source and how sure it is), or \`failed\` with its \`error\` and Retry (\`onRetry\`). The head shows how far the column got, with a line under it while it fills, and its button turns Run (\`onRun\`) into Stop (\`onStop\`) and then Run again; hovering or focusing the head shows the prompt. Running the prompt is yours; \`aiColumnStart\`, \`aiColumnAdvance\`, \`aiColumnStop\` and \`aiColumnRetry\` (ds-core) move the cells along.

**When to use:** adding the same researched or generated fact to every row of a table (what a company does, a category, a summary), where people watch it fill and fix the rows that fail.
**When not to use:** writing long text per row for people to review before it is saved (use Bulk Generation), or a single answer (use a chat).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Run fills the column from the top; Wingtip fails the first time, Retry it; Stop clears the queue. */
export const Playground: StoryObj = {
  render: () => box(<LiveAIColumn />),
};

/** Figma's Ready: the column has a prompt, Run fills it. */
export const Ready: StoryObj = {
  render: () => box(<Leads moment="ready" />),
};

/** Figma's Filling: row by row from the top, Stop cancels the rest. */
export const Filling: StoryObj = {
  render: () => box(<Leads moment="filling" />),
};

/** Figma's Done: a failed cell says why, Retry; hover shows the source. */
export const Done: StoryObj = {
  render: () => box(<Leads moment="done" />),
};

/** Figma's Prompt: hovering the head shows what the column asks. */
export const Prompt: StoryObj = {
  render: () => box(<Leads moment="prompt" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <Leads moment="filling" />
          <Leads moment="done" />
        </div>
      ))}
    </div>
  ),
};
