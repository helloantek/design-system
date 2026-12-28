import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { LiveAnswer, SupportAnswer } from './PromptPlayground.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8138-17337';

const meta = {
  title: 'Patterns/Prompt Playground',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Prompt Playground** ([open in Figma](${FIGMA_URL})): one try of a prompt before it is saved. Every \`{variable}\` of the \`template\` becomes a field, and its chip in the template shows the value as you type. While a field is empty Run waits and the footer names that variable. Run, or ⌘ ↵ (Ctrl Enter) from anywhere in the card, calls \`onRun\` with the prompt filled in; pass the answer back in \`run\` as it streams: \`thinking\`, \`streaming\`, then \`done\` with its tokens, time and cost.

The fields fold away while it runs; pressing a chip opens them again at that variable. Focus moves from Run to Stop and back to Run again. With reduced motion the caret does not blink.

**When to use:** while writing or fixing a prompt, to see what it does with real values before it goes to an eval or to production.
**When not to use:** running a saved prompt on many cases (use Eval Scorecard) or a conversation with an agent (use AI Chat Composer).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;

/** Fill in the message, run it, stop it or let it finish, then press a chip to change a value and run again. */
export const Playground: StoryObj = {
  render: () => box(<LiveAnswer />),
};

/** Figma's Ready: every {variable} is a field, its chip shows the value. */
export const Ready: StoryObj = {
  render: () => box(<SupportAnswer state="ready" />),
};

/** Figma's Thinking: waiting for the first token. */
export const Thinking: StoryObj = {
  render: () => box(<SupportAnswer state="thinking" />),
};

/** Figma's Streaming: the answer comes in with a caret, Stop ends it. */
export const Streaming: StoryObj = {
  render: () => box(<SupportAnswer state="streaming" />),
};

/** Figma's Done: tokens, time and cost. */
export const Done: StoryObj = {
  render: () => box(<SupportAnswer state="done" />),
};

/** Figma's Missing value: Run waits, the footer names the variable. */
export const MissingValue: StoryObj = {
  render: () => box(<SupportAnswer state="missing" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <SupportAnswer state="missing" />
          <SupportAnswer state="done" />
        </div>
      ))}
    </div>
  ),
};
