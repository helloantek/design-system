import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { AgentInbox, type AgentInboxTask } from './AgentInbox';
import { TASKS } from './AgentInbox.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6318-4181';

const meta = {
  title: 'Patterns/Agent Inbox',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Inbox** ([open in Figma](${FIGMA_URL})): all your background agent tasks (\`tasks\`) in one calm board. Columns for Needs you (a task that waits for you or failed), Running and Done, with their counts; each task shows a two-line summary, how long it waited or ran (\`time\`), and how many sources and tool calls it used. A click opens a task in place (\`opened\`, \`onOpenedChange\`) to its last \`steps\` with one next step: Approve or Reject a waiting task (\`onApprove\`, \`onReject\`), Retry a failed one (\`onRetry\`), Open a running or done one (\`onOpen\`). Board or List (\`view\`, \`onViewChange\`).

**When to use:** a home for all background agent tasks, sorted by what needs you, what runs and what is done.
**When not to use:** a glance from anywhere in the app (use Running Now), or one run in detail (use Agent Trail).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (inbox: ReactNode) => <div style={{ width: 628 }}>{inbox}</div>;

function Live() {
  const [tasks, setTasks] = useState<AgentInboxTask[]>(TASKS);
  const settle = (id: string, status: AgentInboxTask['status'], summary: string) =>
    setTasks((list) => list.map((task) => (task.id === id ? { ...task, status, summary, time: status === 'running' ? '0s' : task.time, steps: undefined } : task)));
  return (
    <AgentInbox
      tasks={tasks}
      onApprove={(id) => settle(id, 'running', 'Sending 48 emails.')}
      onReject={(id) => settle(id, 'done', 'Rejected: no emails sent.')}
      onRetry={(id) => settle(id, 'running', 'Retrying the merge.')}
    />
  );
}

/** Open a task, then Approve, Reject or Retry it; switch to List. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Board. */
export const Board: StoryObj = {
  render: () => box(<AgentInbox tasks={TASKS} />),
};

/** Figma's Waiting task, opened: its last steps, Approve and Reject. */
export const WaitingOpened: StoryObj = {
  render: () => box(<AgentInbox tasks={TASKS} defaultOpened="renewals" />),
};

/** Figma's Failed task, opened: where it stopped, and Retry. */
export const FailedOpened: StoryObj = {
  render: () => box(<AgentInbox tasks={TASKS} defaultOpened="crm" />),
};

/** Figma's List: a group per state, a row per task. */
export const List: StoryObj = {
  render: () => box(<AgentInbox tasks={TASKS} defaultView="list" />),
};

/** Figma's Empty. */
export const Empty: StoryObj = {
  render: () => box(<AgentInbox />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 628px)', gap: 32, alignItems: 'start' }}>
          <AgentInbox tasks={TASKS} defaultOpened="renewals" labels={{ title: `Agent inbox (${scheme})` }} />
          <AgentInbox tasks={TASKS} defaultView="list" defaultOpened="crm" labels={{ title: `Agent inbox (${scheme}, list)` }} />
        </div>
      ))}
    </div>
  ),
};
