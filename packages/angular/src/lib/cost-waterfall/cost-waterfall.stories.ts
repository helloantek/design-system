import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riGeminiFill, riGlobalLine, riNotionFill } from '../internal/remix';
import { DsCostWaterfall, DsCostWaterfallIcon, type CostStep } from './cost-waterfall';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6389-5776';

const meta = {
  title: 'Patterns/Cost Waterfall',
  decorators: [moduleMetadata({ imports: [DsCostWaterfall, DsCostWaterfallIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Cost Waterfall** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsCostWaterfall>\` with the same markup and \`ds-cost-waterfall\` classes as the React CostWaterfall. Give it the run's \`[steps]\` (with \`children\`); logos are named \`<ng-template dsCostWaterfallIcon="…">\`s. \`[(view)]\` switches between cost and tokens, \`[(folded)]\` lists the folded steps and \`[(opened)]\` the step opened to its prompt and response; pass the estimate as \`[scale]\` while the run goes on.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The run drawn in Figma (Cost Waterfall, 6389:5776); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsCostWaterfallIcon="claude">${riClaudeFill}</ng-template><ng-template dsCostWaterfallIcon="gemini">${riGeminiFill}</ng-template><ng-template dsCostWaterfallIcon="web">${riGlobalLine}</ng-template><ng-template dsCostWaterfallIcon="notion">${riNotionFill}</ng-template>`;

const TASK = 'Report on LLM API prices';

const plan: CostStep = { id: 'plan', name: 'Plan the report', detail: 'Opus 5.5', icon: 'claude', cost: 0.04, tokensIn: 4100, tokensOut: 960, duration: 3 };

const researcher: CostStep = {
  id: 'researcher',
  name: 'Researcher',
  detail: 'Gemini 3.8 Pro',
  icon: 'gemini',
  duration: 8.5,
  children: [
    { id: 'search-plan', name: 'Plan the search', detail: 'Gemini 3.8 Pro', icon: 'gemini', cost: 0.01, tokensIn: 9200, tokensOut: 300, duration: 1.8 },
    { id: 'search', name: 'web_search', detail: '12 results', icon: 'web', duration: 2.4 },
    { id: 'read', name: 'Read the pages', detail: 'Gemini 3.8 Pro', icon: 'gemini', cost: 0.01, tokensIn: 26000, tokensOut: 700, duration: 3.1 },
    { id: 'sum-up', name: 'Sum up prices', detail: 'Gemini 3.8 Pro', icon: 'gemini', cost: 0.01, tokensIn: 3200, tokensOut: 300, duration: 1.2 },
  ],
};

const write: CostStep = {
  id: 'write',
  name: 'Write the report',
  detail: 'Opus 5.5',
  icon: 'claude',
  cost: 0.25,
  tokensIn: 21800,
  tokensOut: 5560,
  duration: 7.5,
  prompt: 'Write a 1,500-word report from this research table. Lead with what a typical run costs, then compare providers.',
  response: '"A typical agent run of 120k tokens costs between $0.04 and $0.90; the model you pick matters ten times more than the provider…"',
};

const checkFacts: CostStep = { id: 'check', name: 'Check facts', detail: 'Haiku 5.5', icon: 'claude', cost: 0.03, tokensIn: 26000, tokensOut: 700, duration: 2 };

const reviewer = (links: CostStep): CostStep => ({ id: 'reviewer', name: 'Reviewer', detail: 'Haiku 5.5', icon: 'claude', duration: 3.3, children: [checkFacts, links] });

const apply: CostStep = { id: 'apply', name: 'Apply review', detail: 'Sonnet 5.5', icon: 'claude', cost: 0.11, tokensIn: 24500, tokensOut: 1860, duration: 2.8 };

/** Done: the run cost $0.46; check_links failed. */
const DONE: CostStep[] = [
  plan,
  researcher,
  write,
  reviewer({ id: 'links', name: 'check_links', detail: '31 links', icon: 'web', status: 'failed', duration: 1.1 }),
  apply,
  { id: 'save', name: 'Save report', detail: 'Notion', icon: 'notion', duration: 0.875 },
];

/** Running: check_links runs, Apply review waits. */
const RUNNING: CostStep[] = [
  plan,
  researcher,
  write,
  reviewer({ id: 'links', name: 'check_links', detail: '31 links', icon: 'web', status: 'running', duration: 0.4 }),
  { id: 'apply', name: 'Apply review', detail: 'Sonnet 5.5', icon: 'claude', status: 'waiting' },
];

/** The axis of the estimate while the run goes on, so the bars keep their places. */
const RUNNING_SCALE = { cost: 0.5 };

/** Folded at first in the drafts: the Researcher's own steps. */
const FOLDED = ['researcher'];

const story = (props: Record<string, unknown>, attrs: string): StoryObj => ({
  render: () => ({
    props: { TASK, folded: [...FOLDED], ...props },
    template: `<div style="width: 640px;"><section dsCostWaterfall [task]="TASK" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Switch between cost and tokens; open a step; fold the Reviewer. */
export const Playground = story({ steps: DONE, view: 'cost', opened: null }, '[steps]="steps" [(view)]="view" [(folded)]="folded" [(opened)]="opened"');

/** Figma's Cost. */
export const Cost = story({ steps: DONE }, '[steps]="steps" [folded]="folded"');

/** Figma's Top step opened: its prompt and response. */
export const TopStepOpened = story({ steps: DONE }, '[steps]="steps" [folded]="folded" opened="write"');

/** Figma's Tokens. */
export const Tokens = story({ steps: DONE }, '[steps]="steps" [folded]="folded" view="tokens"');

/** Figma's Running: on the estimate's axis. */
export const Running = story({ steps: RUNNING, scale: RUNNING_SCALE }, '[steps]="steps" [folded]="folded" [scale]="scale"');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { TASK, DONE, RUNNING, RUNNING_SCALE, folded: [...FOLDED] },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsCostWaterfall [task]="TASK + ' (' + scheme + ')'" [steps]="DONE" [folded]="folded" opened="write" [labels]="{ title: 'Run cost (' + scheme + ')' }">${ICONS}</section>
          <section dsCostWaterfall [task]="TASK + ' (' + scheme + ')'" [steps]="RUNNING" [folded]="folded" [scale]="RUNNING_SCALE" [labels]="{ title: 'Run cost (' + scheme + ', running)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
