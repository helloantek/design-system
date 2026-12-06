import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riDatabase2Line, riFigmaFill, riGeminiFill, riGithubFill, riGlobalLine, riLockLine, riNotionFill, riOpenaiFill, riSlackFill } from '../internal/remix';
import { DsAgentLanes, DsAgentLanesIcon, type AgentLane, type AgentLaneBlock, type AgentLaneBlockStatus, type AgentLaneTool } from './agent-lanes';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6377-5631';

const meta = {
  title: 'Patterns/Agent Lanes',
  decorators: [moduleMetadata({ imports: [DsAgentLanes, DsAgentLanesIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Lanes** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentLanes>\` with the same markup and \`ds-agent-lanes\` classes as the React AgentLanes. Give it \`[lanes]\`, each an agent with its \`blocks\` of work (times in minutes ago, \`from\` for a hand-off); icons and logos are named \`<ng-template dsAgentLanesIcon="…">\`s. \`[(opened)]\` is the block whose question is open (Escape closes it); its answers emit \`(approve)\` and \`(reject)\`, a failed block's Retry \`(retry)\`, each with \`{ block, lane }\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The lanes drawn in Figma (Agent Lanes, 6377:5631); the React stories' fixtures, with icons by name.
const WEB: AgentLaneTool = { label: 'Web', icon: 'global' };
const NOTION: AgentLaneTool = { label: 'Notion', icon: 'notion' };
const SLACK: AgentLaneTool = { label: 'Slack', icon: 'slack' };
const CRM: AgentLaneTool = { label: 'CRM', icon: 'database' };
const VAULT: AgentLaneTool = { label: 'Vault', icon: 'lock' };
const FIGMA: AgentLaneTool = { label: 'Figma', icon: 'figma' };
const GITHUB: AgentLaneTool = { label: 'GitHub', icon: 'github' };

const ROTATE: AgentLaneBlock = {
  id: 'rotate',
  label: 'Rotate API keys',
  status: 'needs-you',
  start: 16,
  tools: [VAULT],
  question: { title: 'Rotate 3 production API keys?', text: 'Ops found keys older than 90 days. Apps using them reconnect within a minute.' },
};

const lanes = (researcher: AgentLaneBlock[], ops: AgentLaneBlock[], writer: AgentLaneBlock[], reviewer: AgentLaneBlock[]): AgentLane[] => [
  { id: 'researcher', name: 'Researcher', model: 'Opus 5.5', icon: 'claude', blocks: researcher },
  { id: 'ops', name: 'Ops', model: 'Gemini 3.8 Flash', icon: 'gemini', blocks: ops },
  { id: 'writer', name: 'Writer', model: 'Sonnet 5.5', icon: 'claude', blocks: writer },
  { id: 'reviewer', name: 'Reviewer', model: 'GPT-6 Sol', icon: 'openai', blocks: reviewer },
];

const COMPETITOR: AgentLaneBlock = { id: 'competitor', label: 'Competitor pricing', status: 'done', start: 30, end: 20, tools: [WEB] };
const INTERVIEWS: AgentLaneBlock = { id: 'interviews', label: 'Customer interviews', status: 'running', start: 13, tools: [NOTION, SLACK] };
const SYNC: AgentLaneBlock = { id: 'sync', label: 'Sync CRM', status: 'done', start: 30, end: 23, tools: [CRM] };
const DRAFT: AgentLaneBlock = { id: 'draft', label: 'Draft pricing page', status: 'done', start: 19, end: 7, from: 'competitor', tools: [FIGMA, NOTION] };
const PR: AgentLaneBlock = { id: 'pr', label: 'PR #482 billing', status: 'done', start: 30, end: 21, tools: [GITHUB] };
const REVIEW: AgentLaneBlock = { id: 'review', label: 'Review', status: 'running', start: 6, from: 'draft' };

const LIVE = lanes([COMPETITOR, INTERVIEWS], [SYNC, ROTATE], [DRAFT], [PR, REVIEW]);
const FAILED = lanes([COMPETITOR, INTERVIEWS], [SYNC, { id: 'rotate', label: 'Rotate keys', status: 'failed', start: 15, end: 6 }], [DRAFT], [PR, REVIEW]);
const IDLE = lanes([COMPETITOR], [SYNC], [{ ...DRAFT, end: 8, tools: [FIGMA] }], [{ id: 'review', label: 'Review', status: 'done', start: 7, end: 1, from: 'draft', tools: [GITHUB] }]);

const ICONS = `<ng-template dsAgentLanesIcon="claude">${riClaudeFill}</ng-template><ng-template dsAgentLanesIcon="gemini">${riGeminiFill}</ng-template><ng-template dsAgentLanesIcon="openai">${riOpenaiFill}</ng-template><ng-template dsAgentLanesIcon="global">${riGlobalLine}</ng-template><ng-template dsAgentLanesIcon="notion">${riNotionFill}</ng-template><ng-template dsAgentLanesIcon="slack">${riSlackFill}</ng-template><ng-template dsAgentLanesIcon="database">${riDatabase2Line}</ng-template><ng-template dsAgentLanesIcon="lock">${riLockLine}</ng-template><ng-template dsAgentLanesIcon="figma">${riFigmaFill}</ng-template><ng-template dsAgentLanesIcon="github">${riGithubFill}</ng-template>`;

const settle = (lanes: AgentLane[], id: string, status: AgentLaneBlockStatus): AgentLane[] =>
  lanes.map((lane) => ({ ...lane, blocks: lane.blocks.map((block) => (block.id === id ? { ...block, status, question: undefined } : block)) }));

const box = (content: string) => `<div style="width: 640px;">${content}</div>`;

/** Open the block that needs you and answer it; Retry a failed block. */
export const Playground: StoryObj = {
  render: () => ({
    props: { lanes: LIVE, settle },
    template: box(
      `<section dsAgentLanes [lanes]="lanes" (approve)="lanes = settle(lanes, $event.block, 'running')" (reject)="lanes = settle(lanes, $event.block, 'failed')" (retry)="lanes = settle(lanes, $event.block, 'running')">${ICONS}</section>`,
    ),
  }),
};

/** Figma's Live. */
export const Running: StoryObj = {
  render: () => ({ props: { lanes: LIVE }, template: box(`<section dsAgentLanes [lanes]="lanes">${ICONS}</section>`) }),
};

/** Figma's Waiting block opened: the question, with Approve and Reject. */
export const WaitingOpened: StoryObj = {
  render: () => ({ props: { lanes: LIVE }, template: `<div style="width: 640px; padding-bottom: 64px;"><section dsAgentLanes [lanes]="lanes" opened="rotate">${ICONS}</section></div>` }),
};

/** Figma's A block failed: the failed block and Retry. */
export const BlockFailed: StoryObj = {
  render: () => ({ props: { lanes: FAILED }, template: box(`<section dsAgentLanes [lanes]="lanes">${ICONS}</section>`) }),
};

/** Figma's All idle. */
export const AllIdle: StoryObj = {
  render: () => ({ props: { lanes: IDLE }, template: box(`<section dsAgentLanes [lanes]="lanes">${ICONS}</section>`) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], live: LIVE, failed: FAILED },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 32px; align-items: start;">
          <section dsAgentLanes [lanes]="live" [labels]="{ title: 'Agents (' + scheme + ')' }">${ICONS}</section>
          <section dsAgentLanes [lanes]="failed" [labels]="{ title: 'Agents (' + scheme + ', failed)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
