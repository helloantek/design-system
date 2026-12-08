import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riOpenaiFill } from '../internal/remix';
import { DsAgentTree, DsAgentTreeIcon, type AgentTreeAgent } from './agent-tree';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6348-4518';

const meta = {
  title: 'Patterns/Agent Tree',
  decorators: [moduleMetadata({ imports: [DsAgentTree, DsAgentTreeIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Tree** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentTree>\` with the same markup and \`ds-agent-tree\` classes as the React AgentTree. Give it the orchestrator as \`[root]\`, with the sub-agents it started as \`children\` (each with its own \`cost\`; a card shows its branch's total); logos are named \`<ng-template dsAgentTreeIcon="…">\`s. \`[(folded)]\` lists the folded branches; a failed agent's branches open by themselves. Retry emits \`(retry)\` with the failed agent's id.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The run drawn in Figma (Agent Tree, 6348:4518); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsAgentTreeIcon="claude">${riClaudeFill}</ng-template><ng-template dsAgentTreeIcon="openai">${riOpenaiFill}</ng-template>`;

const scouts: AgentTreeAgent[] = [
  { id: 'scout-1', name: 'Scout', model: 'Sonnet 5.5', icon: 'claude', task: 'Read three competitors’ pricing pages', status: 'done', cost: 0.02, time: '21s' },
  { id: 'scout-2', name: 'Scout', model: 'Sonnet 5.5', icon: 'claude', task: 'Read two competitors’ pricing pages', status: 'done', cost: 0.02, time: '18s' },
];
const researcher: AgentTreeAgent = { id: 'researcher', name: 'Researcher', model: 'Sonnet 5.5', icon: 'claude', task: 'Compare the pricing of five competitors', status: 'done', cost: 0.25, time: '45s', children: scouts };
const writer: AgentTreeAgent = { id: 'writer', name: 'Writer', model: 'Sonnet 5.5', icon: 'claude', task: 'Write the copy for the three plans', status: 'done', cost: 0.19, time: '1m 09s' };
const coder = (status: AgentTreeAgent['status'], cost: number, children: AgentTreeAgent[]): AgentTreeAgent => ({
  id: 'coder',
  name: 'Coder',
  model: 'GPT-6 Sol',
  icon: 'openai',
  task: 'Build the page and wire up checkout',
  status,
  cost,
  time: '1m 20s',
  children,
});
const orchestrator = (status: AgentTreeAgent['status'], time: string, children: AgentTreeAgent[]): AgentTreeAgent => ({
  id: 'orchestrator',
  name: 'Orchestrator',
  model: 'Opus 5.5',
  icon: 'claude',
  task: 'Launch the new pricing page by Friday',
  status,
  cost: 1.08,
  time,
  children,
});
const tester = (id: string, task: string, status: AgentTreeAgent['status'], time: string): AgentTreeAgent => ({ id, name: 'Tester', model: 'GPT-6 Mini', icon: 'openai', task, status, cost: 0.04, time });

const RUNNING = orchestrator('running', '1m 38s', [
  researcher,
  writer,
  coder('running', 0.5, [
    tester('tester', 'Write and run the checkout tests', 'running', '27s'),
    { id: 'reviewer', name: 'Reviewer', model: 'GPT-6 Mini', icon: 'openai', task: 'Asks to merge the page into main', status: 'needs-you', cost: 0.02, time: '12s' },
  ]),
]);
const FAILED = orchestrator('running', '1m 38s', [
  researcher,
  writer,
  coder('failed', 0.48, [tester('tester', 'Checkout test timed out after 30s', 'failed', '27s'), tester('tester-2', 'Fix the coupon test and run all again', 'done', '26s')]),
]);
const retried = [tester('tester', 'Write and run the checkout tests', 'done', '27s'), tester('tester-2', 'Fix the coupon test and run all again', 'done', '26s')];
const FOLDED = orchestrator('running', '1m 38s', [researcher, writer, coder('running', 0.48, retried)]);
const DONE = orchestrator('done', '3m 02s', [researcher, writer, coder('done', 0.67, retried)]);

const retry = (agent: AgentTreeAgent, id: string): AgentTreeAgent => ({
  ...agent,
  status: agent.id === id ? 'running' : agent.status === 'failed' && agent.children?.some((child) => child.id === id) ? 'running' : agent.status,
  task: agent.id === id ? 'Run the checkout tests again' : agent.task,
  children: agent.children?.map((child) => retry(child, id)),
});

const box = (content: string) => `<div style="width: 640px;">${content}</div>`;

/** Fold and open branches; Retry the Tester. */
export const Playground: StoryObj = {
  render: () => {
    const props = {
      root: FAILED,
      folded: ['researcher'],
      again(this: { root: AgentTreeAgent }, id: string) {
        this.root = retry(this.root, id);
      },
    };
    return { props, template: box(`<section dsAgentTree [root]="root" [(folded)]="folded" (retry)="again($event)">${ICONS}</section>`) };
  },
};

/** Figma's Running. */
export const Running: StoryObj = {
  render: () => ({ props: { root: RUNNING, folded: ['researcher'] }, template: box(`<section dsAgentTree [root]="root" [folded]="folded">${ICONS}</section>`) }),
};

/** Figma's A sub-agent failed: the Coder's branch is open and the Tester offers Retry. */
export const SubAgentFailed: StoryObj = {
  render: () => ({ props: { root: FAILED, folded: ['researcher', 'coder'] }, template: box(`<section dsAgentTree [root]="root" [folded]="folded">${ICONS}</section>`) }),
};

/** Figma's Branch folded. */
export const BranchFolded: StoryObj = {
  render: () => ({ props: { root: FOLDED, folded: ['researcher', 'coder'] }, template: box(`<section dsAgentTree [root]="root" [folded]="folded">${ICONS}</section>`) }),
};

/** Figma's Done. */
export const Done: StoryObj = {
  render: () => ({ props: { root: DONE, folded: ['researcher', 'coder'] }, template: box(`<section dsAgentTree [root]="root" [folded]="folded">${ICONS}</section>`) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], running: RUNNING, failed: FAILED },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsAgentTree [root]="running" [folded]="['researcher']" [labels]="{ title: 'Agents (' + scheme + ')' }">${ICONS}</section>
          <section dsAgentTree [root]="failed" [folded]="['researcher']" [labels]="{ title: 'Agents (' + scheme + ', failed)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
