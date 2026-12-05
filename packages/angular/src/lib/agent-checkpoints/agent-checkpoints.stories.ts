import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riDriveFill, riFigmaFill, riGithubFill, riNotionFill, riSlackFill, riTerminalBoxLine } from '../internal/remix';
import { DsAgentCheckpoints, DsAgentCheckpointsIcon, type AgentCheckpoint } from './agent-checkpoints';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3908';

const meta = {
  title: 'Patterns/Agent Checkpoints',
  decorators: [moduleMetadata({ imports: [DsAgentCheckpoints, DsAgentCheckpointsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Checkpoints** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentCheckpoints>\` with the same markup and \`ds-agent-checkpoints\` classes as the React AgentCheckpoints. Give it \`[checkpoints]\` (and \`current\`); Rewind emits \`(rewind)\` with the checkpoint's id. Tool logos: \`<ng-template dsAgentCheckpointsIcon="GitHub">\`, picked by each checkpoint's \`tool\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(480px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(480px, -32px + 100vw);"';

const ICONS = `
  <ng-template dsAgentCheckpointsIcon="Slack">${riSlackFill}</ng-template>
  <ng-template dsAgentCheckpointsIcon="Google Drive">${riDriveFill}</ng-template>
  <ng-template dsAgentCheckpointsIcon="GitHub">${riGithubFill}</ng-template>
  <ng-template dsAgentCheckpointsIcon="Notion">${riNotionFill}</ng-template>
  <ng-template dsAgentCheckpointsIcon="Terminal">${riTerminalBoxLine}</ng-template>
  <ng-template dsAgentCheckpointsIcon="Figma">${riFigmaFill}</ng-template>`;

// The run drawn in Figma (Agent Checkpoints, 6155:3908); the React stories' fixtures.
const TASK = 'Update the pricing page';
const BRIEF: AgentCheckpoint = { id: 'brief', label: 'Read the brief in #pricing', tool: 'Slack', time: '0:09' };
const PRICES: AgentCheckpoint = { id: 'prices', label: 'Pulled the 2026 prices', tool: 'Google Drive', time: '0:21' };
const TABLE: AgentCheckpoint = { id: 'table', label: 'Built the plan table', tool: 'GitHub', files: 3, time: '1:02' };
const COPY: AgentCheckpoint = { id: 'copy', label: 'Wrote the plan copy', tool: 'Notion', files: 1, time: '1:47' };
const FAILING: AgentCheckpoint = { id: 'tests', label: 'Tests failing – 4 of 12', tool: 'Terminal', status: 'failed', time: '2:31' };
const RUN = [BRIEF, PRICES, TABLE, COPY];
const RUNNING: AgentCheckpoint[] = [BRIEF, PRICES, TABLE, { id: 'tests', label: 'Running the tests…', tool: 'Terminal', status: 'running', time: '2:10' }];
const FAILED = [BRIEF, PRICES, TABLE, FAILING];
const REWOUND: AgentCheckpoint[] = [
  BRIEF,
  PRICES,
  TABLE,
  { ...FAILING, abandoned: true },
  { id: 'shared', label: 'Switched to the shared price list', tool: 'GitHub', files: 2, time: '3:05' },
  { id: 'design', label: 'Matched the table to the design', tool: 'Figma', files: 1, time: '3:40' },
];
const STOPPED: AgentCheckpoint[] = [BRIEF, PRICES, { id: 'table', label: 'Building the plan table', tool: 'GitHub', status: 'stopped', time: '0:48' }];

const story = (checkpoints: AgentCheckpoint[], meta: string): StoryObj => ({
  render: () => ({
    props: { task: TASK, meta, checkpoints },
    template: `<section dsAgentCheckpoints ${WIDTH} [task]="task" [meta]="meta" [checkpoints]="checkpoints">${ICONS}</section>`,
  }),
});

export const Run = story(RUN, '4 checkpoints · $0.13');
export const Running = story(RUNNING, '4 checkpoints · $0.15');
export const Failed = story(FAILED, '4 checkpoints · $0.16');
export const Rewound = story(REWOUND, 'Attempt 2 · $0.22');
export const Stopped = story(STOPPED, '2 checkpoints · $0.04');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], task: TASK, running: RUNNING, failed: FAILED, rewound: REWOUND, stopped: STOPPED },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(520px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsAgentCheckpoints ${WIDTH} task="{{ task }} ({{ scheme }})" meta="4 checkpoints · $0.15" [checkpoints]="running" [rewindable]="false">${ICONS}</section>
          <section dsAgentCheckpoints ${WIDTH} task="{{ task }} ({{ scheme }}, failed)" meta="4 checkpoints · $0.16" [checkpoints]="failed" [rewindable]="false">${ICONS}</section>
          <section dsAgentCheckpoints ${WIDTH} task="{{ task }} ({{ scheme }}, rewound)" meta="Attempt 2 · $0.22" [checkpoints]="rewound" [rewindable]="false">${ICONS}</section>
          <section dsAgentCheckpoints ${WIDTH} task="{{ task }} ({{ scheme }}, stopped)" meta="2 checkpoints · $0.04" [checkpoints]="stopped" [rewindable]="false">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
