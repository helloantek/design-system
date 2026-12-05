import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties } from 'react';
import { AgentCheckpoints, type AgentCheckpoint } from './AgentCheckpoints';
import { FAILED, REWOUND, RUN, RUNNING, STOPPED, TASK } from './AgentCheckpoints.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3908';

const meta = {
  title: 'Patterns/Agent Checkpoints',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Checkpoints** ([open in Figma](${FIGMA_URL})): an agent's run as a line of \`checkpoints\`, like git for agents. Each has the tool's \`icon\`, what it did (\`label\`), the \`files\` it changed and its \`time\`; the way to the \`current\` checkpoint is blue. Pointed at or focused, **Rewind** (\`onRewind\`) takes the place of its files and time; the new attempt branches out from there, and the checkpoints it left (\`abandoned\`) fade back but stay. A failed checkpoint has a badge, never colour alone. The line comes from \`checkpointLines\` in \`@helloantek/ds-core\`.

**When to use:** a run whose steps leave state you can go back to (files, drafts), so rewinding to one is meaningful.
**When not to use:** steps you cannot undo (use Agent Trail), or a plan before the run (use Agent Plan).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const WIDTH: CSSProperties = { width: 'min(480px, calc(100vw - 32px))' };

/** Rewind to any checkpoint: the ones after it are left behind, and a new attempt starts from it. */
export const Playground: StoryObj = {
  render: function Run() {
    const [checkpoints, setCheckpoints] = useState<AgentCheckpoint[]>(FAILED);
    const [attempt, setAttempt] = useState(1);
    const rewind = (id: string) => {
      const at = checkpoints.findIndex((c) => c.id === id);
      setAttempt((a) => a + 1);
      setCheckpoints([
        ...checkpoints.slice(0, at + 1).filter((c) => !c.abandoned),
        ...checkpoints.slice(at + 1).map((c) => ({ ...c, id: `${c.id}-left`, abandoned: true })),
        { id: `retry-${attempt}`, label: 'Trying again from here…', status: 'running', time: '0:00' },
      ]);
    };
    const kept = checkpoints.filter((c) => !c.abandoned).length;
    return <AgentCheckpoints style={WIDTH} task={TASK} meta={attempt > 1 ? `Attempt ${attempt} · ${kept} checkpoints` : `${kept} checkpoints · $0.16`} checkpoints={checkpoints} onRewind={rewind} />;
  },
};

/** The run: the way to the current checkpoint is blue. Point at one for Rewind. */
export const Run: StoryObj = {
  render: () => <AgentCheckpoints style={WIDTH} task={TASK} meta="4 checkpoints · $0.13" checkpoints={RUN} onRewind={() => {}} />,
};

/** Running: the newest checkpoint is still being made. */
export const Running: StoryObj = {
  render: () => <AgentCheckpoints style={WIDTH} task={TASK} meta="4 checkpoints · $0.15" checkpoints={RUNNING} onRewind={() => {}} />,
};

/** Failed: a badge, never colour alone. */
export const Failed: StoryObj = {
  render: () => <AgentCheckpoints style={WIDTH} task={TASK} meta="4 checkpoints · $0.16" checkpoints={FAILED} onRewind={() => {}} />,
};

/** Rewound: a new attempt branches out; the checkpoint it left fades back but stays. */
export const Rewound: StoryObj = {
  render: () => <AgentCheckpoints style={WIDTH} task={TASK} meta="Attempt 2 · $0.22" checkpoints={REWOUND} onRewind={() => {}} />,
};

/** Stopped: you rewound while the agent was still working. */
export const Stopped: StoryObj = {
  render: () => <AgentCheckpoints style={WIDTH} task={TASK} meta="2 checkpoints · $0.04" checkpoints={STOPPED} onRewind={() => {}} />,
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(520px, 1fr))' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gap: 16, justifyItems: 'start' }}>
          <AgentCheckpoints style={WIDTH} task={`${TASK} (${scheme})`} meta="4 checkpoints · $0.15" checkpoints={RUNNING} />
          <AgentCheckpoints style={WIDTH} task={`${TASK} (${scheme}, failed)`} meta="4 checkpoints · $0.16" checkpoints={FAILED} />
          <AgentCheckpoints style={WIDTH} task={`${TASK} (${scheme}, rewound)`} meta="Attempt 2 · $0.22" checkpoints={REWOUND} />
          <AgentCheckpoints style={WIDTH} task={`${TASK} (${scheme}, stopped)`} meta="2 checkpoints · $0.04" checkpoints={STOPPED} />
        </div>
      ))}
    </div>
  ),
};
