import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { ParallelAttempts } from './ParallelAttempts';
import { FINISHED, MIXED, RACING, SUMMARY, TASK } from './ParallelAttempts.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6157-3552';

const meta = {
  title: 'Patterns/Parallel Attempts',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Parallel Attempts** ([open in Figma](${FIGMA_URL})): an agent tries the same task several ways at once and the best one wins. Every attempt (\`attempts\`) is a row with its letter, model and approach, the step it is on (\`detail\`) and a live bar (\`progress\`); when it finishes it gets a \`score\`, which the bar then shows. A failed one says why. Once all have finished they are ranked: the best is marked **Best** and picked; **Use this one** picks another (\`picked\`, \`onPickedChange\`), which then leads as **Your pick** while the best keeps **Best score**, with **Undo** back to it. **Open the change** (\`onOpen\`) opens the picked one.

**When to use:** an agent tries the same task several ways at once and the best attempt wins, with progress per attempt.
**When not to use:** attempts are judged head to head by a model (use Judge Bracket), or the attempts are different tasks (use Fan-out Grid).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(640px, calc(100vw - 32px))' };

/** Pick another attempt, undo, open the change. */
export const Playground: StoryObj = {
  render: () => <ParallelAttempts style={WIDTH} task={TASK} attempts={FINISHED} cost="$0.54" summary={SUMMARY} onOpen={() => {}} />,
};

/** Figma's Racing frame: every attempt with its step and a live bar. */
export const Racing: StoryObj = {
  render: () => <ParallelAttempts style={WIDTH} task={TASK} attempts={RACING} cost="$0.29" />,
};

/** Figma's Mixed frame: one done with a score, one failed, one still running. */
export const Mixed: StoryObj = {
  render: () => <ParallelAttempts style={WIDTH} task={TASK} attempts={MIXED} cost="$0.53" />,
};

/** Figma's Finished frame: ranked by score, the best is picked. */
export const Finished: StoryObj = {
  render: () => <ParallelAttempts style={WIDTH} task={TASK} attempts={FINISHED} cost="$0.54" summary={SUMMARY} onOpen={() => {}} />,
};

/** Figma's Switched frame: your pick leads, the best score stays marked. */
export const Switched: StoryObj = {
  render: () => <ParallelAttempts style={WIDTH} task={TASK} attempts={FINISHED} cost="$0.54" summary={SUMMARY} defaultPicked="c" onOpen={() => {}} />,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(680px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 16, justifyItems: 'start' }}>
          <ParallelAttempts style={WIDTH} task={`${TASK} (${scheme})`} attempts={MIXED} cost="$0.53" />
          <ParallelAttempts style={WIDTH} task={`${TASK} (${scheme}, finished)`} attempts={FINISHED} cost="$0.54" summary={SUMMARY} onOpen={() => {}} />
          <ParallelAttempts style={WIDTH} task={`${TASK} (${scheme}, switched)`} attempts={FINISHED} cost="$0.54" summary={SUMMARY} defaultPicked="c" onOpen={() => {}} />
        </div>
      ))}
    </div>
  ),
};
