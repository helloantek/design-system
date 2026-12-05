import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsRunningNow, type RunningNowTask } from './running-now';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3741';

const meta = {
  title: 'Patterns/Running Now',
  decorators: [moduleMetadata({ imports: [DsRunningNow] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Running Now** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsRunningNow>\` with the same markup and \`ds-running-now\` classes as the React RunningNow. A pill says what runs and what waits for you; it opens (\`[(open)]\`) the Background tasks panel with the \`tasks\`. Each task emits \`(pause)\`, \`(resume)\`, \`(retry)\` or \`(openTask)\` with its id; Open Tasks emits \`(openAll)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The React stories' wrapper, written as the CSSOM serialises React's inline style.
const HEADER = 'style="display: flex; align-items: flex-start; justify-content: flex-end; width: min(400px, -32px + 100vw); min-height: 420px;"';

// The support team's background tasks drawn in Figma (Running Now, 6155:3741); the React stories' fixtures.
const REFUND_QUEUE: RunningNowTask = { id: 'refunds', title: 'Refund queue', detail: 'Refunding 18 of 24 orders', status: 'running', done: 3, total: 4 };
const REFUND_ANA: RunningNowTask = { id: 'ana', title: 'Refund for Ana Silva', detail: 'Approve a $240 refund to her card', status: 'needs-you', done: 3, total: 8 };
const REPORT: RunningNowTask = { id: 'report', title: 'Weekly support report', detail: 'Building 4 charts', status: 'running', done: 3, total: 5 };
const TRANSLATE: RunningNowTask = { id: 'translate', title: 'Translate the help center', detail: 'Paused · 41 of 160 articles', status: 'paused', done: 1, total: 4 };
const STALE: RunningNowTask = { id: 'stale', title: 'Close stale tickets', detail: 'Close 31 tickets older than 90 days?', status: 'needs-you', done: 1, total: 8 };
const MERGE: RunningNowTask = { id: 'merge', title: 'Merge duplicate contacts', detail: 'Paused · 212 of 900 checked', status: 'paused', done: 2, total: 5 };
const TAGGED: RunningNowTask = { id: 'tag', title: 'Tag new tickets', detail: 'Done · 420 tickets tagged', status: 'done', done: 3, total: 3 };
const REPORT_FAILED: RunningNowTask = { ...REPORT, detail: 'Failed · the analytics export timed out', status: 'failed', done: 2, total: 5 };
const TASKS = [REFUND_QUEUE, REFUND_ANA, REPORT, TRANSLATE, STALE];

const panel = (tasks: RunningNowTask[]) => ({
  props: { tasks },
  template: `<div ${HEADER}><div dsRunningNow [tasks]="tasks" [open]="true"></div></div>`,
});

/** Pause, resume, retry and open the tasks; Open resolves a task that needs you. */
export const Playground: StoryObj = {
  render: () => {
    const tasks = signal<RunningNowTask[]>(TASKS);
    const set = (id: string, change: Partial<RunningNowTask>) => tasks.update((all) => all.map((task) => (task.id === id ? { ...task, ...change } : task)));
    return {
      props: {
        tasks,
        pause: (id: string) => set(id, { status: 'paused', detail: 'Paused' }),
        resume: (id: string) => set(id, { status: 'running', detail: 'Resuming' }),
        retry: (id: string) => set(id, { status: 'running', detail: 'Retrying' }),
        openTask: (id: string) => set(id, { status: 'running', detail: 'Going on with your answer' }),
      },
      template: `<div ${HEADER}><div dsRunningNow [tasks]="tasks()" (pause)="pause($event)" (resume)="resume($event)" (retry)="retry($event)" (openTask)="openTask($event)"></div></div>`,
    };
  },
};

/** Figma's Open frame: three running, two need you. */
export const Open: StoryObj = { render: () => panel(TASKS) };

/** Figma's Done and failed frame. */
export const DoneAndFailed: StoryObj = { name: 'Done and failed', render: () => panel([TAGGED, REPORT_FAILED, REFUND_QUEUE]) };

/** Figma's Only paused frame. */
export const OnlyPaused: StoryObj = { name: 'Only paused', render: () => panel([TRANSLATE, MERGE]) };

/** Figma's Empty frame. */
export const Empty: StoryObj = { render: () => panel([]) };

/** Figma's Closed frame: the pill for each mix of tasks. */
export const Triggers: StoryObj = {
  render: () => ({
    props: {
      mixes: [TASKS, [REFUND_QUEUE, REPORT, REFUND_ANA], [REFUND_QUEUE, REPORT], [TRANSLATE, { ...STALE, status: 'paused' }], []],
    },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center;">
      @for (tasks of mixes; track $index) {
        <div dsRunningNow [tasks]="tasks"></div>
      }
    </div>`,
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], tasks: TASKS },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px;">
          <div ${HEADER}><div dsRunningNow [tasks]="tasks" [open]="true" [labels]="{ tasks: 'Background tasks (' + scheme + ')' }"></div></div>
        </div>
      }
    </div>`,
  }),
};
