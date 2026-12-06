import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsFanoutGrid, type FanoutTask, type FanoutTaskStatus } from './fanout-grid';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6355-4789';

const meta = {
  title: 'Patterns/Fan-out Grid',
  decorators: [moduleMetadata({ imports: [DsFanoutGrid] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Fan-out Grid** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsFanoutGrid>\` with the same markup and \`ds-fanout-grid\` classes as the React FanoutGrid. Give it the \`job\`, its \`[tasks]\` (a cell each, \`columns\` to a row), \`cost\` and the time \`left\` (or \`duration\` once all are done). Hovering a cell, or moving to it with the arrow keys, opens its card (\`[(opened)]\`; Escape closes it); Retry failed emits \`(retry)\` with the failed ids, Open results \`(openResults)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The grids drawn in Figma (Fan-out Grid, 6355:4789); the React stories' fixtures.
const COMPANIES = ['Acme', 'Globex', 'Hooli', 'Umbrella', 'Stark', 'Wayne', 'Wonka', 'Tyrell', 'Initech', 'Soylent'];
const DETAIL: Record<FanoutTaskStatus, string> = {
  done: 'Website, size and industry found.',
  running: 'Reading the company website.',
  retrying: 'The website timed out; trying again.',
  failed: 'No company website found after 2 tries.',
  waiting: 'Waiting for a worker.',
};

function fanoutTasks(runs: [FanoutTaskStatus, number][]): FanoutTask[] {
  const tasks: FanoutTask[] = [];
  for (const [status, count] of runs) {
    for (let i = 0; i < count; i++) {
      const n = tasks.length + 1;
      tasks.push({
        id: `lead-${n}`,
        status,
        label: `Lead #${n} · ${COMPANIES[n % COMPANIES.length]}`,
        detail: DETAIL[status],
        meta: status === 'waiting' ? undefined : ['Haiku 5.5', '$0.01', status === 'failed' ? '4.2s' : '3.1s'],
      });
    }
  }
  return tasks;
}

const RUNNING = fanoutTasks([
  ['done', 57],
  ['failed', 1],
  ['done', 47],
  ['retrying', 1],
  ['done', 2],
  ['retrying', 1],
  ['done', 25],
  ['running', 14],
  ['waiting', 92],
]);
const FINISHED_WITH_FAILURES = fanoutTasks([
  ['done', 57],
  ['failed', 1],
  ['done', 72],
  ['failed', 1],
  ['done', 40],
  ['failed', 1],
  ['done', 50],
  ['failed', 1],
  ['done', 17],
]);
const ALL_DONE = fanoutTasks([['done', 240]]);

const retrying = (tasks: FanoutTask[], ids: string[]): FanoutTask[] => tasks.map((task) => (ids.includes(task.id) ? { ...task, status: 'retrying' } : task));

const box = (content: string) => `<div style="width: 600px;">${content}</div>`;

/** Hover a cell or move through the grid with the arrow keys; Retry failed. */
export const Playground: StoryObj = {
  render: () => ({
    props: { tasks: RUNNING, retrying },
    template: box(`<section dsFanoutGrid job="Enrich 240 leads" [tasks]="tasks" cost="$1.77" left="~8.6s left" duration="2m 14s" (retry)="tasks = retrying(tasks, $event)"></section>`),
  }),
};

/** Figma's Running. */
export const Running: StoryObj = {
  render: () => ({ props: { tasks: RUNNING }, template: box(`<section dsFanoutGrid job="Enrich 240 leads" [tasks]="tasks" cost="$1.77" left="~8.6s left"></section>`) }),
};

/** Figma's Hovering a failed task: its card. */
export const HoveringFailed: StoryObj = {
  render: () => ({
    props: { tasks: RUNNING },
    template: `<div style="width: 600px; padding-bottom: 24px;"><section dsFanoutGrid job="Enrich 240 leads" [tasks]="tasks" cost="$1.77" left="~8.6s left" opened="lead-58"></section></div>`,
  }),
};

/** Figma's Finished with failures: Retry 4 failed. */
export const FinishedWithFailures: StoryObj = {
  render: () => ({ props: { tasks: FINISHED_WITH_FAILURES }, template: box(`<section dsFanoutGrid job="Enrich 240 leads" [tasks]="tasks" cost="$3.08"></section>`) }),
};

/** Figma's All done: Open results. */
export const AllDone: StoryObj = {
  render: () => ({ props: { tasks: ALL_DONE }, template: box(`<section dsFanoutGrid job="Enrich 240 leads" [tasks]="tasks" cost="$3.11" duration="2m 14s"></section>`) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], running: RUNNING, failures: FINISHED_WITH_FAILURES },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 32px; align-items: start;">
          <section dsFanoutGrid job="Enrich 240 leads" [tasks]="running" cost="$1.77" left="~8.6s left" [labels]="{ title: 'Fan-out (' + scheme + ')' }"></section>
          <section dsFanoutGrid job="Enrich 240 leads" [tasks]="failures" cost="$3.08" [labels]="{ title: 'Fan-out (' + scheme + ', finished)' }"></section>
        </div>
      }
    </div>`,
  }),
};
