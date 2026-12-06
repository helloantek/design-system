import type { Meta, StoryObj } from '@storybook/react-vite';
import { RiClaudeFill } from '@remixicon/react';
import { useState, type ReactNode } from 'react';
import { AgentQueue, type AgentQueueProps } from './AgentQueue';
import { DRAINED, FAILED, LIVE, PAUSED } from './AgentQueue.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6379-5635';

const meta = {
  title: 'Patterns/Agent Queue',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Queue** ([open in Figma](${FIGMA_URL})): a job queue that feeds a fixed number of agent \`workers\`. The header pauses or resumes it (\`paused\`, \`onPausedChange\`) and adds or removes a worker (\`onWorkersChange\`); the stats say how many jobs are \`waiting\`, how many workers run, the \`throughput\` and the 95th percentile wait (\`waitP95\`). Below: the \`next\` jobs in line, what each worker runs and how far it got, how many jobs are \`done\` and \`failed\`, the latest \`failure\` with Retry (\`onRetry\`), and the queue \`depth\` over the last 2 minutes. Paused, a \`notice\` says why, and the chart turns amber from \`pausedFrom\`.

**When to use:** work waits for a limited number of agent slots and people watch the queue, throughput and wait times.
**When not to use:** every task starts at once (use Fan-out Grid), or people assign work themselves (use Delegate Board).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (queue: ReactNode) => <div style={{ width: 640 }}>{queue}</div>;

function Live() {
  const [props, setProps] = useState<AgentQueueProps>(FAILED);
  return (
    <AgentQueue
      {...props}
      onRetry={() => setProps((p) => ({ ...p, failure: undefined, waiting: (p.waiting ?? 0) + 1 }))}
      onWorkersChange={(count) =>
        setProps((p) => {
          const workers = p.workers ?? [];
          return { ...p, workers: count > workers.length ? [...workers, { id: `worker-${count}`, name: 'Sonnet 5.5', icon: <RiClaudeFill /> }] : workers.slice(0, count) };
        })
      }
    />
  );
}

/** Pause and resume, add or remove a worker, Retry the failed job. */
export const Playground: StoryObj = {
  render: () => box(<Live />),
};

/** Figma's Live. */
export const Running: StoryObj = {
  render: () => box(<AgentQueue {...LIVE} />),
};

/** Figma's Paused by a rate limit: why, the waiting numbers in amber and the paused stretch of the chart. */
export const Paused: StoryObj = {
  render: () => box(<AgentQueue {...PAUSED} />),
};

/** Figma's A job failed: the latest failure and Retry. */
export const JobFailed: StoryObj = {
  render: () => box(<AgentQueue {...FAILED} />),
};

/** Figma's Drained: nothing waiting, every worker idle. */
export const Drained: StoryObj = {
  render: () => box(<AgentQueue {...DRAINED} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 640px)', gap: 32, alignItems: 'start' }}>
          <AgentQueue {...PAUSED} labels={{ title: `Queue (${scheme})` }} />
          <AgentQueue {...FAILED} labels={{ title: `Queue (${scheme}, failed)` }} />
        </div>
      ))}
    </div>
  ),
};
