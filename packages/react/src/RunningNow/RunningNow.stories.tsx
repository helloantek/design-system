import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { RunningNow, type RunningNowTask } from './RunningNow';
import { FINISHED_TASKS, PAUSED_TASKS, REFUND_ANA, REFUND_QUEUE, REPORT, STALE, TASKS, TRANSLATE } from './RunningNow.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3741';

const meta = {
  title: 'Patterns/Running Now',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Running Now** ([open in Figma](${FIGMA_URL})): the work agents do in the background, from the app header. A pill says what runs and what waits for you ("3 running · 2 need you"; "5 paused" once only paused tasks are left; "No tasks running"); it opens the **Background tasks** panel. Each task (\`tasks\`) has a progress icon in eighths of \`done\`/\`total\`, what it is, the step it is on and its count; a running one can be paused (\`onPause\`), a paused one resumed (\`onResume\`), a failed one retried (\`onRetry\`), and one that needs you or is done opened (\`onOpen\`). Open Tasks (\`onOpenAll\`) goes to the page with all of them.

**When to use:** agents work on several tasks while people do something else, and should see at a glance what runs and what waits for them.
**When not to use:** one task people watch while it runs (use Agent Monitor or Agent Plan).`,
      },
    },
  },
} satisfies Meta;

export default meta;

/** Room for the panel under a pill at the end of a header. */
const Header = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', width: 'min(400px, calc(100vw - 32px))', minHeight: 420, ...style }}>{children}</div>
);

/** Pause, resume, retry and open the tasks; Open resolves a task that needs you. */
export const Playground: StoryObj = {
  render: function Run() {
    const [tasks, setTasks] = useState<RunningNowTask[]>(TASKS);
    const set = (id: string, change: Partial<RunningNowTask>) => setTasks((all) => all.map((task) => (task.id === id ? { ...task, ...change } : task)));
    return (
      <Header>
        <RunningNow
          tasks={tasks}
          onPause={(id) => set(id, { status: 'paused', detail: 'Paused' })}
          onResume={(id) => set(id, { status: 'running', detail: 'Resuming' })}
          onRetry={(id) => set(id, { status: 'running', detail: 'Retrying' })}
          onOpen={(id) => set(id, { status: 'running', detail: 'Going on with your answer' })}
          onOpenAll={() => {}}
        />
      </Header>
    );
  },
};

/** Figma's Open frame: three running, two need you. */
export const Open: StoryObj = {
  render: () => (
    <Header>
      <RunningNow tasks={TASKS} defaultOpen />
    </Header>
  ),
};

/** Figma's Done and failed frame. */
export const DoneAndFailed: StoryObj = {
  name: 'Done and failed',
  render: () => (
    <Header>
      <RunningNow tasks={FINISHED_TASKS} defaultOpen />
    </Header>
  ),
};

/** Figma's Only paused frame. */
export const OnlyPaused: StoryObj = {
  name: 'Only paused',
  render: () => (
    <Header>
      <RunningNow tasks={PAUSED_TASKS} defaultOpen />
    </Header>
  ),
};

/** Figma's Empty frame. */
export const Empty: StoryObj = {
  render: () => (
    <Header>
      <RunningNow tasks={[]} defaultOpen />
    </Header>
  ),
};

/** Figma's Closed frame: the pill for each mix of tasks. */
export const Triggers: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
      <RunningNow tasks={TASKS} />
      <RunningNow tasks={[REFUND_QUEUE, REPORT, REFUND_ANA]} />
      <RunningNow tasks={[REFUND_QUEUE, REPORT]} />
      <RunningNow tasks={[TRANSLATE, { ...STALE, status: 'paused' }]} />
      <RunningNow tasks={[]} />
    </div>
  ),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24 }}>
          <Header>
            <RunningNow tasks={TASKS} defaultOpen labels={{ tasks: `Background tasks (${scheme})` }} />
          </Header>
        </div>
      ))}
    </div>
  ),
};
