import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { ProgressTracker } from './ProgressTracker';
import { ALL_DONE, STEPS, TWO_DONE } from './ProgressTracker.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6703-10216';

const meta = {
  title: 'Patterns/Progress Tracker',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Progress Tracker** ([open in Figma](${FIGMA_URL})): a short onboarding checklist that shows how far you are. A count and a bar (Progress) on top, a row per step (\`steps\`) that ticks and strikes through when done (\`done\` / \`defaultDone\` / \`onDoneChange\`), and **Start** on the next step (\`onStart\`). When every step is done it says so and offers **Dismiss** (\`onDismiss\`). The header folds it into a small bar with a ring (Progress circle) and the count (\`folded\`), which opens it again.

**When to use:** a short onboarding checklist that guides new people through their first steps, where finishing should feel rewarding.
**When not to use:** more than about eight steps, long step labels (each stays on one line), or steps that must happen in a fixed order (use Setup Guide or Stepper Form).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 360 }}>{node}</div>;
const base = { title: 'Getting started', steps: STEPS };

/** Start the next step, fold and open it again. */
export const Playground: StoryObj = {
  render: () => box(<ProgressTracker {...base} defaultDone={TWO_DONE} />),
};

/** Figma's In progress: 2 of 5, the next one offers Start. */
export const InProgress: StoryObj = {
  render: () => box(<ProgressTracker {...base} defaultDone={TWO_DONE} />),
};

/** Figma's Just started: nothing done yet. */
export const JustStarted: StoryObj = {
  render: () => box(<ProgressTracker {...base} />),
};

/** Figma's All done: 5 of 5, then it can go. */
export const AllDone: StoryObj = {
  render: () => box(<ProgressTracker {...base} defaultDone={ALL_DONE} />),
};

/** Figma's Folded: a ring and the count, opens again. */
export const Folded: StoryObj = {
  render: () => box(<ProgressTracker {...base} defaultDone={TWO_DONE} defaultFolded />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 360px)', gap: 40, alignItems: 'start' }}>
          <ProgressTracker {...base} title={`Getting started (${scheme})`} defaultDone={TWO_DONE} />
          <ProgressTracker {...base} title={`Getting started (${scheme}, folded)`} defaultDone={TWO_DONE} defaultFolded />
        </div>
      ))}
    </div>
  ),
};
