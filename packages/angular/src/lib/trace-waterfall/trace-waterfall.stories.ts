import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riBankCardLine, riClaudeFill, riGithubFill, riGlobalLine, riOpenaiFill } from '../internal/remix';
import { DsTraceWaterfall, DsTraceWaterfallIcon, type TraceSpan } from './trace-waterfall';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6387-5645';

const meta = {
  title: 'Patterns/Trace Waterfall',
  decorators: [moduleMetadata({ imports: [DsTraceWaterfall, DsTraceWaterfallIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Trace Waterfall** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsTraceWaterfall>\` with the same markup and \`ds-trace-waterfall\` classes as the React TraceWaterfall. Give it the run as \`[root]\` (spans with \`children\`, times in seconds into the run) and \`[now]\` while it runs; logos are named \`<ng-template dsTraceWaterfallIcon="…">\`s. \`[(folded)]\` lists the folded agents and \`[(selected)]\` the span whose details are open.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The run drawn in Figma (Trace Waterfall, 6387:5645); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsTraceWaterfallIcon="claude">${riClaudeFill}</ng-template><ng-template dsTraceWaterfallIcon="openai">${riOpenaiFill}</ng-template><ng-template dsTraceWaterfallIcon="github">${riGithubFill}</ng-template><ng-template dsTraceWaterfallIcon="stripe">${riBankCardLine}</ng-template><ng-template dsTraceWaterfallIcon="web">${riGlobalLine}</ng-template>`;

/** An agent's own steps, back to back from `start`: [kind, seconds, cost, tokens]. */
const steps = (agent: string, start: number, model: string, list: [TraceSpan['kind'], number, number?, number?][]): TraceSpan[] => {
  let at = start;
  return list.map(([kind, duration, cost, tokens], index) => {
    const span: TraceSpan =
      kind === 'llm'
        ? { id: `${agent}-${index + 1}`, name: index === 0 ? 'Plan the search' : 'Read the results', kind, detail: model, icon: 'claude', start: at, duration, cost, tokens }
        : { id: `${agent}-${index + 1}`, name: 'Web search', kind, detail: 'Exa', icon: 'web', start: at, duration };
    at = Math.round((at + duration) * 10) / 10;
    return span;
  });
};

const researcher: TraceSpan = {
  id: 'researcher',
  name: 'Researcher',
  kind: 'agent',
  detail: 'Sonnet 5.5',
  icon: 'claude',
  start: 8,
  children: steps('researcher', 8, 'Sonnet 5.5', [
    ['llm', 4, 0.03, 9800],
    ['tool', 2.2],
    ['llm', 6, 0.03, 12100],
    ['tool', 1.8],
    ['llm', 4, 0.03, 9600],
  ]),
};

const writer: TraceSpan = {
  id: 'writer',
  name: 'Writer',
  kind: 'agent',
  detail: 'Sonnet 5.5',
  icon: 'claude',
  start: 10,
  children: steps('writer', 10, 'Sonnet 5.5', [
    ['llm', 4.8, 0.02, 7200],
    ['tool', 2.6],
    ['llm', 7.6, 0.03, 10400],
    ['tool', 2.2],
    ['llm', 4.8, 0.02, 7900],
  ]),
};

const runTests = (id: string, start: number, duration?: number): TraceSpan => ({
  id,
  name: 'Run checkout tests',
  kind: 'tool',
  detail: 'GitHub',
  icon: 'github',
  start,
  duration,
  status: duration === undefined ? 'running' : 'done',
  input: 'pnpm test checkout',
});

const coder = (last: TraceSpan): TraceSpan => ({
  id: 'coder',
  name: 'Coder',
  kind: 'agent',
  detail: 'GPT-6 Sol',
  icon: 'openai',
  start: 16,
  cost: 0.03,
  tokens: 4200,
  status: last.status === 'running' ? 'running' : 'done',
  children: [
    { id: 'branch', name: 'Create branch', kind: 'tool', detail: 'GitHub', icon: 'github', start: 16.5, duration: 2.1, input: 'git checkout -b pricing-page' },
    { id: 'page', name: 'Write pricing page', kind: 'llm', detail: 'GPT-6 Sol', icon: 'openai', start: 19, duration: 14, cost: 0.11, tokens: 18400 },
    { id: 'prices', name: 'Create prices', kind: 'tool', detail: 'Stripe', icon: 'stripe', start: 34, duration: 3, input: 'prices.create × 3' },
    {
      ...runTests('tests', 43, 8.4),
      status: 'failed',
      error: '2 of 14 checkout tests fail: coupon codes are not applied to seat prices.',
    },
    { id: 'fix', name: 'Fix coupon handling', kind: 'llm', detail: 'GPT-6 Sol', icon: 'openai', start: 52, duration: 7.8, cost: 0.07, tokens: 11900 },
    last,
  ],
});

const orchestrator = (cost: number, tokens: number, last: TraceSpan): TraceSpan => ({
  id: 'orchestrator',
  name: 'Orchestrator',
  kind: 'agent',
  detail: 'Opus 5.5',
  icon: 'claude',
  start: 0,
  cost,
  tokens,
  status: last.status === 'running' ? 'running' : 'done',
  children: [
    { id: 'plan', name: 'Plan the launch', kind: 'llm', detail: 'Opus 5.5', icon: 'claude', start: 1, duration: 6.9, cost: 0.12, tokens: 8200 },
    researcher,
    writer,
    coder(last),
  ],
});

const TASK = 'Launch the new pricing page by Friday';

/** Live, 1m 02s in: the tests run again after the coupon fix. */
const LIVE = orchestrator(0, 0, runTests('tests-2', 60));
const LIVE_NOW = 62;

/** Done: the second test run passed. */
const DONE = orchestrator(0.04, 4400, runTests('tests-2', 60, 6.2));

/** Folded at first in the drafts: the Researcher's and the Writer's own calls. */
const FOLDED = ['researcher', 'writer'];

const story = (props: Record<string, unknown>, attrs: string): StoryObj => ({
  render: () => ({
    props: { TASK, ...props },
    template: `<div style="width: 640px;"><section dsTraceWaterfall [task]="TASK" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Fold and open agents; click a span for its details. */
export const Playground = story({ root: LIVE, now: LIVE_NOW, folded: [...FOLDED], selected: null }, '[root]="root" [now]="now" [(folded)]="folded" [(selected)]="selected"');

/** Figma's Live. */
export const Live = story({ root: LIVE, now: LIVE_NOW, folded: [...FOLDED] }, '[root]="root" [now]="now" [folded]="folded"');

/** Figma's Failed call opened: the failed test run's details. */
export const FailedCallOpened = story({ root: LIVE, now: LIVE_NOW, folded: [...FOLDED] }, '[root]="root" [now]="now" [folded]="folded" selected="tests"');

/** Figma's Done, slowest call marked. */
export const Done = story({ root: DONE, folded: [...FOLDED] }, '[root]="root" [folded]="folded"');

/** Figma's Branch folded: the Coder folds into one row. */
export const BranchFolded = story({ root: DONE, folded: [...FOLDED, 'coder'] }, '[root]="root" [folded]="folded"');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { TASK, LIVE, LIVE_NOW, DONE, folded: [...FOLDED] },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsTraceWaterfall [task]="TASK + ' (' + scheme + ')'" [root]="LIVE" [now]="LIVE_NOW" [folded]="folded" selected="tests" [labels]="{ title: 'Trace (' + scheme + ')' }">${ICONS}</section>
          <section dsTraceWaterfall [task]="TASK + ' (' + scheme + ')'" [root]="DONE" [folded]="folded" [labels]="{ title: 'Trace (' + scheme + ', done)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
