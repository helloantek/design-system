import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { delegateBusyUntil } from '@helloantek/ds-core';
import { riClaudeFill, riDatabase2Line, riFigmaFill, riGeminiFill, riGithubFill, riMailLine, riNotionFill, riOpenaiFill, riSlackFill } from '../internal/remix';
import { DsDelegateBoard, DsDelegateBoardIcon, type DelegateAgent, type DelegateAssign, type DelegateTask } from './delegate-board';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6358-4818';

const meta = {
  title: 'Patterns/Delegate Board',
  decorators: [moduleMetadata({ imports: [DsDelegateBoard, DsDelegateBoardIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Delegate Board** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsDelegateBoard>\` with the same markup and \`ds-delegate-board\` classes as the React DelegateBoard. Give it the unassigned \`[tasks]\` and the \`[agents]\` (each with its \`queue\` and \`busyUntil\`); icons and logos are named \`<ng-template dsDelegateBoardIcon="…">\`s. Drag a task onto an agent, or pick it up with Enter, choose an agent with the arrow keys and press Enter: it emits \`(assign)\` with \`{ task, agent }\`. \`[(auto)]\` is the Auto switch; a task no agent can take says why (\`blocked\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The board drawn in Figma (Delegate Board, 6358:4818); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsDelegateBoardIcon="claude">${riClaudeFill}</ng-template><ng-template dsDelegateBoardIcon="openai">${riOpenaiFill}</ng-template><ng-template dsDelegateBoardIcon="gemini">${riGeminiFill}</ng-template><ng-template dsDelegateBoardIcon="notion">${riNotionFill}</ng-template><ng-template dsDelegateBoardIcon="mail">${riMailLine}</ng-template><ng-template dsDelegateBoardIcon="figma">${riFigmaFill}</ng-template><ng-template dsDelegateBoardIcon="slack">${riSlackFill}</ng-template><ng-template dsDelegateBoardIcon="database">${riDatabase2Line}</ng-template><ng-template dsDelegateBoardIcon="github">${riGithubFill}</ng-template>`;

const FAQ: DelegateTask = { id: 'faq', label: 'Draft pricing FAQ', icon: 'notion', minutes: 7 };
const TICKETS: DelegateTask = { id: 'tickets', label: 'Reply to 12 tickets', icon: 'mail', minutes: 12 };
const AUDIT: DelegateTask = { id: 'audit', label: 'Audit Figma components', icon: 'figma', minutes: 20 };

const running = (id: string, label: string): DelegateTask => ({ id, label, running: true });

const agents = (extra: { researcher?: DelegateTask[]; ops?: DelegateTask[] } = {}, until = { researcher: '13:08', ops: '13:05' }): DelegateAgent[] => [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Opus 5.5',
    rate: '$0.08/min',
    icon: 'claude',
    busyUntil: until.researcher,
    queue: [running('scan', 'Competitor scan'), { id: 'churn', label: 'Summarize churn calls', icon: 'slack' }, ...(extra.researcher ?? [])],
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'Sonnet 5.5',
    rate: '$0.03/min',
    icon: 'claude',
    busyUntil: '13:17',
    queue: [running('notes', 'Write release notes'), { id: 'crm', label: 'Clean up CRM duplicates', icon: 'database' }],
  },
  {
    id: 'coder',
    name: 'Coder',
    model: 'GPT-6 Sol',
    rate: '$0.06/min',
    icon: 'openai',
    busyUntil: '13:21',
    queue: [running('auth', 'Refactor auth'), { id: 'flaky', label: 'Fix flaky checkout test', icon: 'github' }],
  },
  { id: 'ops', name: 'Ops', model: 'Gemini 3.8 Flash', rate: '$0.01/min', icon: 'gemini', busyUntil: until.ops, queue: [running('stripe', 'Upgrade Stripe SDK'), ...(extra.ops ?? [])] },
];

const MANUAL_TASKS = [FAQ, TICKETS, AUDIT];
const MANUAL_AGENTS = agents();
const AUTO_AGENTS = agents({ researcher: [{ ...TICKETS, minutes: undefined }], ops: [{ ...FAQ, minutes: undefined }] }, { researcher: '13:15', ops: '13:12' });
const BLOCKED_TASKS: DelegateTask[] = [{ ...AUDIT, blocked: 'No agent has Figma access. Give one access or take it yourself.' }];

const box = (content: string) => `<div style="width: 640px;">${content}</div>`;

/** Drag a task onto an agent, or pick it up with Enter, choose an agent with the arrow keys and press Enter. */
export const Playground: StoryObj = {
  render: () => {
    const props = {
      tasks: MANUAL_TASKS,
      agents: MANUAL_AGENTS,
      assign(this: { tasks: DelegateTask[]; agents: DelegateAgent[] }, { task: taskId, agent: agentId }: DelegateAssign) {
        const task = this.tasks.find((t) => t.id === taskId);
        if (!task) return;
        this.tasks = this.tasks.filter((t) => t.id !== taskId);
        this.agents = this.agents.map((a) => (a.id === agentId ? { ...a, busyUntil: a.busyUntil && delegateBusyUntil(a.busyUntil, task.minutes ?? 0), queue: [...(a.queue ?? []), task] } : a));
      },
    };
    return { props, template: box(`<section dsDelegateBoard [tasks]="tasks" [agents]="agents" queuedCost="$4.80" (assign)="assign($event)">${ICONS}</section>`) };
  },
};

/** Figma's Manual. */
export const Manual: StoryObj = {
  render: () => ({ props: { tasks: MANUAL_TASKS, agents: MANUAL_AGENTS }, template: box(`<section dsDelegateBoard [tasks]="tasks" [agents]="agents" queuedCost="$4.80">${ICONS}</section>`) }),
};

/** Figma's Dragging onto Writer: Writer previews its new "busy until". */
export const DraggingOntoWriter: StoryObj = {
  render: () => ({
    props: { tasks: MANUAL_TASKS, agents: MANUAL_AGENTS },
    template: box(`<section dsDelegateBoard [tasks]="tasks" [agents]="agents" queuedCost="$4.80" [defaultPicked]="{ task: 'tickets', agent: 'writer' }">${ICONS}</section>`),
  }),
};

/** Figma's Auto on: everything is handed out. */
export const AutoOn: StoryObj = {
  render: () => ({ props: { agents: AUTO_AGENTS }, template: box(`<section dsDelegateBoard [tasks]="[]" [agents]="agents" queuedCost="$5.30" [auto]="true">${ICONS}</section>`) }),
};

/** Figma's A task no agent can take: it says why. */
export const TaskNoAgentCanTake: StoryObj = {
  render: () => ({ props: { tasks: BLOCKED_TASKS, agents: AUTO_AGENTS }, template: box(`<section dsDelegateBoard [tasks]="tasks" [agents]="agents" queuedCost="$5.30" [auto]="true">${ICONS}</section>`) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], tasks: MANUAL_TASKS, agents: MANUAL_AGENTS, blocked: BLOCKED_TASKS, auto: AUTO_AGENTS },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 32px; align-items: start;">
          <section dsDelegateBoard [tasks]="tasks" [agents]="agents" queuedCost="$4.80" [defaultPicked]="{ task: 'tickets', agent: 'writer' }" [labels]="{ title: 'Delegate (' + scheme + ')' }">${ICONS}</section>
          <section dsDelegateBoard [tasks]="blocked" [agents]="auto" queuedCost="$5.30" [auto]="true" [labels]="{ title: 'Delegate (' + scheme + ', auto)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
