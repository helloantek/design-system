import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riDatabase2Line, riFileTextLine, riGeminiFill, riOpenaiFill, riSearchLine } from '../internal/remix';
import { DsAgentQueue, DsAgentQueueIcon, type AgentQueueFailure, type AgentQueueJob, type AgentQueueWorker } from './agent-queue';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6379-5635';

const meta = {
  title: 'Patterns/Agent Queue',
  decorators: [moduleMetadata({ imports: [DsAgentQueue, DsAgentQueueIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Queue** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentQueue>\` with the same markup and \`ds-agent-queue\` classes as the React AgentQueue. Give it the \`workers\`, the \`next\` jobs, the stats (\`waiting\`, \`throughput\`, \`waitP95\`, \`done\`, \`failed\`), the latest \`failure\` and the queue \`depth\`; icons and logos are named \`<ng-template dsAgentQueueIcon="…">\`s. \`[(paused)]\` pauses or resumes it, with a \`notice\` and \`pausedFrom\`; − and + emit \`(workersChange)\`, Retry \`(retry)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The queue drawn in Figma (Agent Queue, 6379:5635); the React stories' fixtures, with icons by name.
interface Queue {
  name?: string;
  defaultPaused?: boolean;
  notice?: string;
  workers: AgentQueueWorker[];
  waiting: number;
  next: AgentQueueJob[];
  throughput: number;
  waitP95?: string;
  done: number;
  failed: number;
  failure?: AgentQueueFailure;
  depth: number[];
  pausedFrom?: number;
}

const MODELS: Omit<AgentQueueWorker, 'job'>[] = [
  { id: 'sonnet', name: 'Sonnet 5.5', icon: 'claude' },
  { id: 'gpt', name: 'GPT-6 Sol', icon: 'openai' },
  { id: 'gemini', name: 'Gemini 3.8 Flash', icon: 'gemini' },
  { id: 'haiku', name: 'Haiku 5.5', icon: 'claude' },
];

const jobs = (...list: [string, string][]): AgentQueueWorker[] =>
  MODELS.map((model, i) => ({ ...model, job: list[i] && { label: list[i]![0], time: list[i]![1].split(' ')[0], progress: Number(list[i]![1].split(' ')[1]) } }));

const NEXT = (waits: string[]): AgentQueueJob[] =>
  [
    { id: '2215', label: 'Extract invoice fields #2215', icon: 'file' },
    { id: 'refunds', label: 'Search docs: refunds', icon: 'search' },
    { id: 'embed', label: 'Embed 240 docs', icon: 'database' },
  ]
    .slice(0, waits.length)
    .map((job, i) => ({ ...job, wait: waits[i] }));

const RAMP = [6, 6, 7, 8, 8, 9, 10, 9, 9, 8, 8, 9, 10, 11, 12, 12, 13, 14, 15, 15];

const LIVE: Queue = {
  name: 'agent-jobs',
  workers: jobs(['Score lead: Tailspin', '3.1s 0.8'], ['Draft reply: Hooli', '1.4s 0.4'], ['Summarize ticket #4964', '2.2s 0.55'], ['Classify 12 emails', '0.6s 0.15']),
  waiting: 16,
  next: NEXT(['15s', '12s', '9s']),
  throughput: 64,
  waitP95: '15s',
  done: 138,
  failed: 3,
  depth: [...RAMP, 14, 14, 15, 16, 17, 17, 16, 16, 15, 16],
};

const PAUSED: Queue = {
  ...LIVE,
  defaultPaused: true,
  notice: 'Rate limit on the model API. Workers resume in 42s; new jobs keep queueing.',
  waiting: 31,
  next: NEXT(['52s', '49s', '46s']),
  waitP95: '48s',
  done: 142,
  depth: [...RAMP, 16, 17, 19, 21, 22, 24, 26, 27, 29, 31],
  pausedFrom: 20,
};

const FAILED: Queue = {
  name: 'agent-jobs',
  workers: jobs(['Classify 12 emails', '2.4s 0.6'], ['Enrich lead: Umbrella', '0.9s 0.25'], ['Embed 240 docs', '1.8s 0.45'], ['Search docs: SSO', '0.4s 0.1']),
  waiting: 9,
  next: NEXT(['7s', '5s']),
  throughput: 72,
  waitP95: '7s',
  done: 201,
  failed: 4,
  failure: { id: 'initech', job: 'Enrich lead: Initech', detail: ['GPT-6 Sol', 'timed out after 30s', '12s ago'] },
  depth: [16, 15, 15, 14, 13, 13, 12, 12, 11, 11, 10, 10, 10, 9, 9, 10, 10, 9, 9, 8, 8, 9, 9, 10, 9, 9, 8, 9, 9, 9],
};

const DRAINED: Queue = {
  name: 'agent-jobs',
  workers: jobs(),
  waiting: 0,
  next: [],
  throughput: 0,
  done: 240,
  failed: 0,
  depth: [9, 8, 8, 7, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1, 1, ...Array<number>(15).fill(0)],
};

const ICONS = `<ng-template dsAgentQueueIcon="claude">${riClaudeFill}</ng-template><ng-template dsAgentQueueIcon="openai">${riOpenaiFill}</ng-template><ng-template dsAgentQueueIcon="gemini">${riGeminiFill}</ng-template><ng-template dsAgentQueueIcon="file">${riFileTextLine}</ng-template><ng-template dsAgentQueueIcon="search">${riSearchLine}</ng-template><ng-template dsAgentQueueIcon="database">${riDatabase2Line}</ng-template>`;

/** Binds every field of the queue named `q`. */
const BIND = `[name]="q.name" [defaultPaused]="q.defaultPaused" [notice]="q.notice" [workers]="q.workers" [waiting]="q.waiting" [next]="q.next" [throughput]="q.throughput" [waitP95]="q.waitP95" [done]="q.done" [failed]="q.failed" [failure]="q.failure" [depth]="q.depth" [pausedFrom]="q.pausedFrom"`;

const box = (queue: string) => `<div style="width: 640px;">${queue}</div>`;
const story = (q: Queue): StoryObj => ({ render: () => ({ props: { q }, template: box(`<section dsAgentQueue ${BIND}>${ICONS}</section>`) }) });

const resize = (q: Queue, count: number): Queue => ({
  ...q,
  workers: count > q.workers.length ? [...q.workers, { id: `worker-${count}`, name: 'Sonnet 5.5', icon: 'claude' }] : q.workers.slice(0, count),
});

/** Pause and resume, add or remove a worker, Retry the failed job. */
export const Playground: StoryObj = {
  render: () => ({
    props: { q: FAILED, resize },
    template: box(`<section dsAgentQueue ${BIND} (retry)="q = { ...q, failure: undefined, waiting: q.waiting + 1 }" (workersChange)="q = resize(q, $event)">${ICONS}</section>`),
  }),
};

/** Figma's Live. */
export const Running = story(LIVE);

/** Figma's Paused by a rate limit: why, the waiting numbers in amber and the paused stretch of the chart. */
export const Paused = story(PAUSED);

/** Figma's A job failed: the latest failure and Retry. */
export const JobFailed = story(FAILED);

/** Figma's Drained: nothing waiting, every worker idle. */
export const Drained = story(DRAINED);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], paused: PAUSED, failed: FAILED },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 32px; align-items: start;">
          @let q = paused;
          <section dsAgentQueue ${BIND} [labels]="{ title: 'Queue (' + scheme + ')' }">${ICONS}</section>
          <section dsAgentQueue [name]="failed.name" [workers]="failed.workers" [waiting]="failed.waiting" [next]="failed.next" [throughput]="failed.throughput" [waitP95]="failed.waitP95" [done]="failed.done" [failed]="failed.failed" [failure]="failed.failure" [depth]="failed.depth" [labels]="{ title: 'Queue (' + scheme + ', failed)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
