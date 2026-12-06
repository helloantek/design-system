import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { DelegateBoard } from './DelegateBoard';
import type { DelegateAgent, DelegateTask } from './DelegateBoard';
import { AUTO_AGENTS, BLOCKED_TASKS, MANUAL_AGENTS, MANUAL_TASKS } from './DelegateBoard.fixtures';
import { delegateBusyUntil } from '@helloantek/ds-core';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6358-4818';

const meta = {
  title: 'Patterns/Delegate Board',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Delegate Board** ([open in Figma](${FIGMA_URL})): hand work to your agents by dragging it onto them. The unassigned \`tasks\` wait on the left; each of the \`agents\` shows its model, rate, its \`queue\` (the running task first) and when it will be free (\`busyUntil\`). While a task is over an agent, that agent previews its new "busy until" (the task's \`minutes\` later). With the keyboard, Enter picks a task up, the arrow keys choose an agent, Enter hands it over and Escape puts it back. A drop calls \`onAssign(task, agent)\`. Auto (\`auto\`) says new tasks go to whoever is free first; a task no agent can take says why (\`blocked\`).

**When to use:** people hand out work to a few agents themselves and want to see who is free and what it costs.
**When not to use:** a queue of like jobs that workers take on their own (use Agent Queue).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (board: ReactNode) => <div style={{ width: 640 }}>{board}</div>;

function Live() {
  const [tasks, setTasks] = useState<DelegateTask[]>(MANUAL_TASKS);
  const [agents, setAgents] = useState<DelegateAgent[]>(MANUAL_AGENTS);
  return (
    <DelegateBoard
      tasks={tasks}
      agents={agents}
      queuedCost="$4.80"
      onAssign={(taskId, agentId) => {
        const task = tasks.find((t) => t.id === taskId);
        if (!task) return;
        setTasks((all) => all.filter((t) => t.id !== taskId));
        setAgents((all) =>
          all.map((a) => (a.id === agentId ? { ...a, busyUntil: a.busyUntil && delegateBusyUntil(a.busyUntil, task.minutes ?? 0), queue: [...(a.queue ?? []), task] } : a)),
        );
      }}
    />
  );
}

/** Drag a task onto an agent, or pick it up with Enter, choose an agent with the arrow keys and press Enter. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Manual. */
export const Manual: StoryObj = {
  render: () => box(<DelegateBoard tasks={MANUAL_TASKS} agents={MANUAL_AGENTS} queuedCost="$4.80" />),
};

/** Figma's Dragging onto Writer: Writer previews its new "busy until". */
export const DraggingOntoWriter: StoryObj = {
  render: () => box(<DelegateBoard tasks={MANUAL_TASKS} agents={MANUAL_AGENTS} queuedCost="$4.80" defaultPicked={{ task: 'tickets', agent: 'writer' }} />),
};

/** Figma's Auto on: everything is handed out. */
export const AutoOn: StoryObj = {
  render: () => box(<DelegateBoard tasks={[]} agents={AUTO_AGENTS} queuedCost="$5.30" defaultAuto />),
};

/** Figma's A task no agent can take: it says why. */
export const TaskNoAgentCanTake: StoryObj = {
  render: () => box(<DelegateBoard tasks={BLOCKED_TASKS} agents={AUTO_AGENTS} queuedCost="$5.30" defaultAuto />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 32, alignItems: 'start' }}>
          <DelegateBoard tasks={MANUAL_TASKS} agents={MANUAL_AGENTS} queuedCost="$4.80" defaultPicked={{ task: 'tickets', agent: 'writer' }} labels={{ title: `Delegate (${scheme})` }} />
          <DelegateBoard tasks={BLOCKED_TASKS} agents={AUTO_AGENTS} queuedCost="$5.30" defaultAuto labels={{ title: `Delegate (${scheme}, auto)` }} />
        </div>
      ))}
    </div>
  ),
};
