import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riDriveFill, riFigmaFill, riGeminiFill, riGithubFill, riNotionFill, riOpenaiFill, riSlackFill } from '../internal/remix';
import { DsAgentFleet, DsAgentFleetIcon, type AgentFleetAgent, type AgentFleetStatus, type AgentFleetTool } from './agent-fleet';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6321-4407';

const meta = {
  title: 'Patterns/Agent Fleet',
  decorators: [moduleMetadata({ imports: [DsAgentFleet, DsAgentFleetIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Fleet** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentFleet>\` with the same markup and \`ds-agent-fleet\` classes as the React AgentFleet. Give it \`[agents]\`, each with its \`subAgents\`, and the fleet's \`cost\`; logos are named \`<ng-template dsAgentFleetIcon="…">\`s. \`[(opened)]\` is the agent opened to its sub-agents (Escape closes it); a failed sub-agent emits \`(resolve)\`, one that needs you \`(review)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The fleet drawn in Figma (Agent Fleet, 6321:4407); the React stories' fixtures, with logos by name.
const SLACK: AgentFleetTool = { label: 'Slack', icon: 'slack' };
const NOTION: AgentFleetTool = { label: 'Notion', icon: 'notion' };
const GITHUB: AgentFleetTool = { label: 'GitHub', icon: 'github' };
const DRIVE: AgentFleetTool = { label: 'Google Drive', icon: 'drive' };
const FIGMA: AgentFleetTool = { label: 'Figma', icon: 'figma' };

const AGENTS: AgentFleetAgent[] = [
  {
    id: 'launch',
    name: 'Launch lead',
    model: 'Opus 5.5',
    icon: 'claude',
    status: 'running',
    tools: [SLACK, NOTION, GITHUB],
    task: 'Launch the new pricing page by Friday',
    cost: '$2.13',
    time: '14m 12s',
    subAgents: [
      { id: 'copywriter', name: 'Copywriter', model: 'Sonnet 5.5', icon: 'claude', status: 'done', tools: [NOTION], task: 'Write the copy for the three plans', note: '2 tasks', cost: '$0.19', time: '1m 09s' },
      { id: 'coder', name: 'Coder', model: 'GPT-6 Sol', icon: 'openai', status: 'needs-you', tools: [GITHUB], task: 'Merge the pricing page into main', note: 'Asks to merge', cost: '$0.56', time: '6m 20s' },
      { id: 'announcer', name: 'Announcer', model: 'Haiku 5.5', icon: 'claude', status: 'running', tools: [SLACK], task: 'Draft the launch post for #general', note: 'Drafting', cost: '$0.02', time: '40s' },
    ],
  },
  {
    id: 'support',
    name: 'Support lead',
    model: 'Sonnet 5.5',
    icon: 'claude',
    status: 'running',
    tools: [SLACK],
    task: 'Answer the 48 open tickets in the queue',
    cost: '$1.20',
    time: '26m 12s',
    subAgents: [
      { id: 'billing', name: 'Billing', model: 'Haiku 5.5', icon: 'claude', status: 'running', tools: [SLACK], task: 'Answer the 14 billing tickets', note: '9 of 14', cost: '$0.31', time: '12m 40s' },
      { id: 'bugs', name: 'Bugs', model: 'Sonnet 5.5', icon: 'claude', status: 'running', tools: [SLACK, GITHUB], task: 'Triage the 20 bug reports', note: '12 of 20', cost: '$0.52', time: '18m 05s' },
      { id: 'accounts', name: 'Accounts', model: 'Haiku 5.5', icon: 'claude', status: 'done', tools: [SLACK], task: 'Answer the 9 account tickets', note: '9 answered', cost: '$0.18', time: '7m 30s' },
      { id: 'refunds', name: 'Refunds', model: 'Haiku 5.5', icon: 'claude', status: 'done', tools: [SLACK], task: 'Answer the 5 refund tickets', note: '5 answered', cost: '$0.11', time: '4m 10s' },
    ],
  },
  {
    id: 'release',
    name: 'Release manager',
    model: 'GPT-6 Sol',
    icon: 'openai',
    status: 'running',
    tools: [GITHUB, SLACK],
    task: 'Ship version 2.4 to the App Store',
    cost: '$0.64',
    time: '38m 12s',
    subAgents: [
      { id: 'changelog', name: 'Changelog', model: 'Sonnet 5.5', icon: 'claude', status: 'done', tools: [GITHUB, NOTION], task: 'Write the release notes from 41 commits', note: '3 tasks', cost: '$0.09', time: '4m 00s' },
      { id: 'ios', name: 'iOS build', model: 'GPT-6 Mini', icon: 'openai', status: 'failed', tools: [GITHUB], task: 'Sign and upload the iOS build', note: 'Certificate expired', cost: '$0.06', time: '3m 00s' },
      { id: 'screenshots', name: 'Screenshots', model: 'Gemini 3.8 Flash', icon: 'gemini', status: 'running', tools: [FIGMA], task: 'Render the store screenshots in 6 sizes', note: '2 of 6 sizes', cost: '$0.15', time: '8m 00s' },
    ],
  },
  {
    id: 'market',
    name: 'Market analyst',
    model: 'Gemini 3.8 Pro',
    icon: 'gemini',
    status: 'done',
    tools: [NOTION, DRIVE],
    task: 'Write the weekly competitor report',
    cost: '$0.82',
    time: '42m 00s',
    subAgents: [
      { id: 'pricing', name: 'Pricing', model: 'Gemini 3.8 Flash', icon: 'gemini', status: 'done', tools: [DRIVE], task: 'Compare the plans of five competitors', note: '5 sources', cost: '$0.21', time: '11m 20s' },
      { id: 'features', name: 'Features', model: 'Gemini 3.8 Flash', icon: 'gemini', status: 'done', tools: [NOTION], task: 'List what shipped this week', note: '12 releases', cost: '$0.24', time: '14m 02s' },
      { id: 'summary', name: 'Summary', model: 'Gemini 3.8 Pro', icon: 'gemini', status: 'done', tools: [NOTION], task: 'Write the report in Notion', note: '1 page', cost: '$0.19', time: '9m 15s' },
    ],
  },
];

const ICONS = `<ng-template dsAgentFleetIcon="claude">${riClaudeFill}</ng-template><ng-template dsAgentFleetIcon="openai">${riOpenaiFill}</ng-template><ng-template dsAgentFleetIcon="gemini">${riGeminiFill}</ng-template><ng-template dsAgentFleetIcon="slack">${riSlackFill}</ng-template><ng-template dsAgentFleetIcon="notion">${riNotionFill}</ng-template><ng-template dsAgentFleetIcon="github">${riGithubFill}</ng-template><ng-template dsAgentFleetIcon="drive">${riDriveFill}</ng-template><ng-template dsAgentFleetIcon="figma">${riFigmaFill}</ng-template>`;

const settle = (agents: AgentFleetAgent[], id: string, status: AgentFleetStatus, note: string): AgentFleetAgent[] =>
  agents.map((agent) => ({ ...agent, subAgents: agent.subAgents?.map((sub) => (sub.id === id ? { ...sub, status, note } : sub)) }));

const box = (fleet: string, width = 600) => `<div style="width: ${width}px;">${fleet}</div>`;

export const Playground: StoryObj = {
  render: () => ({
    props: { agents: AGENTS, settle },
    template: box(
      `<section dsAgentFleet [agents]="agents" cost="$4.80" (resolve)="agents = settle(agents, $event.subAgent, 'running', 'Renewing the certificate')" (review)="agents = settle(agents, $event.subAgent, 'running', 'Merging')">${ICONS}</section>`,
      640,
    ),
  }),
};

export const Fleet: StoryObj = {
  render: () => ({ props: { agents: AGENTS }, template: box(`<section dsAgentFleet [agents]="agents" cost="$4.80">${ICONS}</section>`) }),
};

export const FailedOpened: StoryObj = {
  render: () => ({ props: { agents: AGENTS }, template: box(`<section dsAgentFleet [agents]="agents" cost="$4.80" opened="release">${ICONS}</section>`, 640) }),
};

export const NeedsYouOpened: StoryObj = {
  render: () => ({ props: { agents: AGENTS }, template: box(`<section dsAgentFleet [agents]="agents" cost="$4.80" opened="launch">${ICONS}</section>`, 640) }),
};

export const Empty: StoryObj = {
  render: () => ({ template: box(`<section dsAgentFleet></section>`) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], agents: AGENTS },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 600px 640px; gap: 32px; align-items: start;">
          <section dsAgentFleet [agents]="agents" cost="$4.80" [labels]="{ title: 'Fleet (' + scheme + ')' }">${ICONS}</section>
          <section dsAgentFleet [agents]="agents" cost="$4.80" opened="release" [labels]="{ title: 'Fleet (' + scheme + ', opened)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
