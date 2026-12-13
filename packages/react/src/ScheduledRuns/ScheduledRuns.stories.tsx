import { autoPlace } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { ScheduledRuns, type ScheduleMode } from './ScheduledRuns';
import { AGENTS, AUTO, AUTO_NOTICE, DAYS, MANUAL, NOW, OVER, OVER_NOTICE, SESSIONS, TIMES } from './ScheduledRuns.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6407-6989';

const meta = {
  title: 'Patterns/Scheduled Runs',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Scheduled Runs** ([open in Figma](${FIGMA_URL})): agent \`tasks\` sorted into a week of usage-limited \`sessions\` (\`days\` × \`times\`). Each task shows its agent, what it touches (\`stats\`) and how much of a session it needs (\`share\`); each session fills up to its limit, and a big task is split across two (\`part\`: 1/2, 2/2). Auto places everything (\`mode\`, \`autoPlace\` in ds-core); in Manual you pick up a task, or drag it, and see the session fill before you drop it (\`moving\`, \`onMove\`). A session over its limit says so, and a \`notice\` says what Auto did or what to fix.

**When to use:** agent work runs against a usage limit per session (a plan's 5-hour windows) and people plan the week ahead.
**When not to use:** runs start on a schedule with no limit to fit (use a calendar), or there is one queue to watch live (use Agent Queue).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 640 }}>{node}</div>;
const base = { days: DAYS, times: TIMES, sessions: SESSIONS, agents: AGENTS, now: NOW };

function Live() {
  const [tasks, setTasks] = useState(MANUAL);
  const [mode, setMode] = useState<ScheduleMode>('manual');
  const [notice, setNotice] = useState<typeof AUTO_NOTICE | undefined>();
  return (
    <ScheduledRuns
      {...base}
      tasks={tasks}
      mode={mode}
      notice={notice}
      onModeChange={(next) => {
        setMode(next);
        if (next !== 'auto') return;
        const placed = autoPlace(tasks, SESSIONS);
        setTasks(placed.tasks);
        setNotice({ ...AUTO_NOTICE, text: `Auto placed ${placed.moved} tasks.` });
      }}
      onNoticeAction={() => {
        setTasks(MANUAL);
        setMode('manual');
        setNotice(undefined);
      }}
      onMove={(task, session) => setTasks((now) => now.map((t) => (t.id === task ? { ...t, session } : t)))}
    />
  );
}

/** Pick up a task (or drag it) and drop it into a session, or let Auto place everything. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Manual, 4 to schedule. */
export const ManualFourToSchedule: StoryObj = {
  render: () => box(<ScheduledRuns {...base} tasks={MANUAL} />),
};

/** Figma's Dragging into a session. */
export const DraggingIntoASession: StoryObj = {
  render: () => box(<ScheduledRuns {...base} tasks={MANUAL} defaultMoving={{ task: 'flaky', over: 'wed-12' }} />),
};

/** Figma's Auto: everything scheduled. */
export const AutoEverythingScheduled: StoryObj = {
  render: () => box(<ScheduledRuns {...base} tasks={AUTO} defaultMode="auto" notice={AUTO_NOTICE} />),
};

/** Figma's A session over its limit. */
export const ASessionOverItsLimit: StoryObj = {
  render: () => box(<ScheduledRuns {...base} tasks={OVER} notice={OVER_NOTICE} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 40, alignItems: 'start' }}>
          <ScheduledRuns {...base} tasks={MANUAL} defaultMoving={{ task: 'flaky', over: 'wed-12' }} labels={{ title: `This week (${scheme})` }} />
          <ScheduledRuns {...base} tasks={OVER} notice={OVER_NOTICE} labels={{ title: `This week (${scheme}, over)` }} />
        </div>
      ))}
    </div>
  ),
};
