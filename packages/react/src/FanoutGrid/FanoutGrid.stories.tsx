import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { FanoutGrid } from './FanoutGrid';
import { ALL_DONE, FINISHED_WITH_FAILURES, RUNNING } from './FanoutGrid.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6355-4789';

const meta = {
  title: 'Patterns/Fan-out Grid',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Fan-out Grid** ([open in Figma](${FIGMA_URL})): one agent hands a big \`job\` to many workers. Every one of the \`tasks\` is a cell on a live grid (\`columns\` to a row) that fills in as the workers get through it: waiting, running, retrying, done or failed. The header sums up progress, \`cost\` and the time \`left\` (or how long it took, \`duration\`); the legend counts each status; Retry failed (\`onRetry\`, with the failed ids) sends the failed ones again, and once all are done Open results (\`onOpenResults\`). Hovering a cell, or moving to it with the arrow keys, opens its card (\`opened\`; Escape closes it).

**When to use:** one job split into tens or hundreds of like tasks (enrich leads, label images, check pages) whose progress people watch.
**When not to use:** a few tasks that each matter on their own (use Agent Inbox), or a stream of jobs that never ends (use Agent Queue).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (grid: ReactNode) => <div style={{ width: 600 }}>{grid}</div>;

function Live() {
  const [tasks, setTasks] = useState(RUNNING);
  return (
    <FanoutGrid
      job="Enrich 240 leads"
      tasks={tasks}
      cost="$1.77"
      left="~8.6s left"
      duration="2m 14s"
      onRetry={(ids) => setTasks((all) => all.map((task) => (ids.includes(task.id) ? { ...task, status: 'retrying' } : task)))}
    />
  );
}

/** Hover a cell or move through the grid with the arrow keys; Retry failed. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Running. */
export const Running: StoryObj = {
  render: () => box(<FanoutGrid job="Enrich 240 leads" tasks={RUNNING} cost="$1.77" left="~8.6s left" />),
};

/** Figma's Hovering a failed task: its card. */
export const HoveringFailed: StoryObj = {
  render: () => <div style={{ width: 600, paddingBottom: 24 }}>{<FanoutGrid job="Enrich 240 leads" tasks={RUNNING} cost="$1.77" left="~8.6s left" defaultOpened="lead-58" />}</div>,
};

/** Figma's Finished with failures: Retry 4 failed. */
export const FinishedWithFailures: StoryObj = {
  render: () => box(<FanoutGrid job="Enrich 240 leads" tasks={FINISHED_WITH_FAILURES} cost="$3.08" />),
};

/** Figma's All done: Open results. */
export const AllDone: StoryObj = {
  render: () => box(<FanoutGrid job="Enrich 240 leads" tasks={ALL_DONE} cost="$3.11" duration="2m 14s" />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 32, alignItems: 'start' }}>
          <FanoutGrid job="Enrich 240 leads" tasks={RUNNING} cost="$1.77" left="~8.6s left" labels={{ title: `Fan-out (${scheme})` }} />
          <FanoutGrid job="Enrich 240 leads" tasks={FINISHED_WITH_FAILURES} cost="$3.08" labels={{ title: `Fan-out (${scheme}, finished)` }} />
        </div>
      ))}
    </div>
  ),
};
