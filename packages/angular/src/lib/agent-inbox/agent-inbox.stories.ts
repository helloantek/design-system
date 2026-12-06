import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAgentInbox, type AgentInboxTask } from './agent-inbox';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6318-4181';

const meta = {
  title: 'Patterns/Agent Inbox',
  decorators: [moduleMetadata({ imports: [DsAgentInbox] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Inbox** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentInbox>\` with the same markup and \`ds-agent-inbox\` classes as the React AgentInbox. Give it \`[tasks]\`; a task that waits for you or failed sits under Needs you. \`[(opened)]\` is the task opened in place, \`[(view)]\` Board or List. An opened task offers one next step: \`(approve)\` and \`(reject)\`, \`(retry)\`, or \`(openTask)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The background tasks drawn in Figma (Agent Inbox, 6318:4181); the React stories' fixtures.
const TASKS: AgentInboxTask[] = [
  {
    id: 'renewals',
    title: 'Send renewal emails',
    summary: 'Drafted 48 emails to customers renewing in June. Sending needs your OK.',
    status: 'needs-you',
    time: '4m',
    sources: 3,
    tools: 9,
    steps: [
      { label: 'Found 48 renewals in June', status: 'done', time: '9m' },
      { label: 'Drafted 48 emails', status: 'done', time: '6m' },
      { label: 'Waiting for your OK', status: 'needs-you', time: '4m' },
    ],
  },
  {
    id: 'crm',
    title: 'Clean up CRM contacts',
    summary: 'Matched 1,312 likely duplicates, then the merge hit the API rate limit.',
    status: 'failed',
    sources: 2,
    tools: 6,
    steps: [
      { label: 'Loaded 18,240 contacts', status: 'done', time: '9m' },
      { label: 'Matched 1,312 duplicates', status: 'done', time: '8m' },
      { label: 'Merge stopped: rate limit', status: 'failed', time: '7m' },
    ],
  },
  { id: 'review', title: 'Review PR #482', summary: 'Billing webhooks: reading the diff and the test run, writing comments.', status: 'running', time: '3m 50s', sources: 12, tools: 21 },
  { id: 'release', title: 'Release notes v2.4', summary: 'Grouping 23 merged pull requests into features and fixes.', status: 'running', time: '1m 28s', sources: 23, tools: 5 },
  { id: 'migrate', title: 'Migrate users table', summary: 'Split users into accounts and profiles on Postgres 17. The dry run passed.', status: 'done', time: '6m 48s', sources: 9, tools: 17 },
  { id: 'digest', title: 'Weekly metrics digest', summary: 'Pulled numbers from three dashboards and posted the digest to #growth.', status: 'done', time: '4m 12s', sources: 3, tools: 8 },
];

const settle = (list: AgentInboxTask[], id: string, status: AgentInboxTask['status'], summary: string): AgentInboxTask[] =>
  list.map((task) => (task.id === id ? { ...task, status, summary, time: status === 'running' ? '0s' : task.time, steps: undefined } : task));

const box = (inbox: string) => `<div style="width: 628px;">${inbox}</div>`;

export const Playground: StoryObj = {
  render: () => ({
    props: { tasks: TASKS, settle },
    template: box(
      `<section dsAgentInbox [tasks]="tasks" (approve)="tasks = settle(tasks, $event, 'running', 'Sending 48 emails.')" (reject)="tasks = settle(tasks, $event, 'done', 'Rejected: no emails sent.')" (retry)="tasks = settle(tasks, $event, 'running', 'Retrying the merge.')"></section>`,
    ),
  }),
};

export const Board: StoryObj = {
  render: () => ({ props: { tasks: TASKS }, template: box(`<section dsAgentInbox [tasks]="tasks"></section>`) }),
};

export const WaitingOpened: StoryObj = {
  render: () => ({ props: { tasks: TASKS }, template: box(`<section dsAgentInbox [tasks]="tasks" opened="renewals"></section>`) }),
};

export const FailedOpened: StoryObj = {
  render: () => ({ props: { tasks: TASKS }, template: box(`<section dsAgentInbox [tasks]="tasks" opened="crm"></section>`) }),
};

export const List: StoryObj = {
  render: () => ({ props: { tasks: TASKS }, template: box(`<section dsAgentInbox [tasks]="tasks" view="list"></section>`) }),
};

export const Empty: StoryObj = {
  render: () => ({ template: box(`<section dsAgentInbox></section>`) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], tasks: TASKS },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 628px); gap: 32px; align-items: start;">
          <section dsAgentInbox [tasks]="tasks" opened="renewals" [labels]="{ title: 'Agent inbox (' + scheme + ')' }"></section>
          <section dsAgentInbox [tasks]="tasks" view="list" opened="crm" [labels]="{ title: 'Agent inbox (' + scheme + ', list)' }"></section>
        </div>
      }
    </div>`,
  }),
};
