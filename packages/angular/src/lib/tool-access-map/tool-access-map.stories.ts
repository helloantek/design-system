import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import {
  riBankCardLine,
  riClaudeFill,
  riDatabase2Line,
  riFigmaFill,
  riGeminiFill,
  riGithubFill,
  riNotionFill,
  riOpenaiFill,
  riSearchLine,
  riSlackFill,
  riTerminalBoxLine,
} from '../internal/remix';
import { DsToolAccessMap, DsToolAccessMapIcon, type ToolAccessAgent, type ToolAccessTool } from './tool-access-map';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6371-5521';

const meta = {
  title: 'Patterns/Tool Access Map',
  decorators: [moduleMetadata({ imports: [DsToolAccessMap, DsToolAccessMapIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tool Access Map** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsToolAccessMap>\` with the same markup and \`ds-tool-access-map\` classes as the React ToolAccessMap. Give it the \`[agents]\`, each with its \`tools\` (\`access\`: granted, available or denied; \`calls\`, \`state\`, \`log\`); icons are named \`<ng-template dsToolAccessMapIcon="…">\`s. \`[(agent)]\` is the agent shown, \`[(openTool)]\` the tool opened to its calls; Replay last call emits \`(replay)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The tools drawn in Figma (Tool Access Map, 6371:5521); the React stories' fixtures, with icons by name.
const icon = (name: string, svg: string) => `<ng-template dsToolAccessMapIcon="${name}">${svg}</ng-template>`;
const ICONS = [
  icon('github', riGithubFill),
  icon('terminal', riTerminalBoxLine),
  icon('bank-card', riBankCardLine),
  icon('figma', riFigmaFill),
  icon('database', riDatabase2Line),
  icon('search', riSearchLine),
  icon('notion', riNotionFill),
  icon('slack', riSlackFill),
  icon('claude', riClaudeFill),
  icon('openai', riOpenaiFill),
  icon('gemini', riGeminiFill),
].join('');

const LOG = [
  { id: 'branch', text: 'create_branch pricing-page', time: '5.2s' },
  { id: 'commit', text: 'commit 4 files', time: '3.8s' },
  { id: 'pr', text: 'open_pr "Pricing page"', time: '1.1s' },
];

const github = (more: Partial<ToolAccessTool>): ToolAccessTool => ({ id: 'github', name: 'GitHub', icon: 'github', access: 'granted', calls: 3, lastCall: '5.2s', log: LOG, ...more });
const terminal: ToolAccessTool = { id: 'terminal', name: 'Terminal', icon: 'terminal', access: 'granted', calls: 2, lastCall: '10s' };
const stripe = (more: Partial<ToolAccessTool>): ToolAccessTool => ({ id: 'stripe', name: 'Stripe', icon: 'bank-card', access: 'granted', calls: 1, lastCall: '730ms', ...more });
const figma: ToolAccessTool = { id: 'figma', name: 'Figma', icon: 'figma', access: 'granted', calls: 1, lastCall: '1.2s' };
const database: ToolAccessTool = { id: 'database', name: 'Database', icon: 'database', access: 'granted', calls: 1, lastCall: '280ms' };
const web: ToolAccessTool = { id: 'web', name: 'Web search', icon: 'search', access: 'available' };
const notion: ToolAccessTool = { id: 'notion', name: 'Notion', icon: 'notion', access: 'denied' };
const slack: ToolAccessTool = { id: 'slack', name: 'Slack', icon: 'slack', access: 'denied' };

const TASK = 'Build the pricing page and wire up checkout';
const coder = (status: ToolAccessAgent['status'], tools: ToolAccessTool[]): ToolAccessAgent => ({ id: 'coder', name: 'Coder', model: 'GPT-6 Sol', icon: 'openai', task: TASK, status, tools });

const others: ToolAccessAgent[] = [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Sonnet 5.5',
    icon: 'claude',
    task: 'Compare the pricing of five competitors',
    status: 'done',
    tools: [
      { id: 'web', name: 'Web search', icon: 'search', access: 'granted', calls: 9, lastCall: '2m' },
      { id: 'notion', name: 'Notion', icon: 'notion', access: 'granted', calls: 1, lastCall: '1m' },
      { id: 'github', name: 'GitHub', icon: 'github', access: 'denied' },
    ],
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'Sonnet 5.5',
    icon: 'claude',
    task: 'Write the copy for the three plans',
    status: 'done',
    tools: [
      { id: 'notion', name: 'Notion', icon: 'notion', access: 'granted', calls: 4, lastCall: '1m' },
      { id: 'slack', name: 'Slack', icon: 'slack', access: 'available' },
    ],
  },
  {
    id: 'analyst',
    name: 'Analyst',
    model: 'Gemini 3.8 Pro',
    icon: 'gemini',
    task: 'Forecast revenue for each plan',
    status: 'running',
    tools: [
      { id: 'database', name: 'Database', icon: 'database', access: 'granted', calls: 6, state: 'calling' },
      { id: 'web', name: 'Web search', icon: 'search', access: 'available' },
    ],
  },
];

const team = (coderNow: ToolAccessAgent): ToolAccessAgent[] => [others[0], coderNow, others[1], others[2]];

const RUNNING = team(coder('running', [github({ state: 'calling' }), terminal, stripe({}), figma, database, web, notion, slack]));
const OPENED = team(coder('running', [github({}), terminal, stripe({}), figma, database, web, notion, slack]));
const FAILED = team(coder('failed', [github({}), terminal, stripe({ state: 'failed', error: '401: key expired' }), figma, database, web, notion, slack]));
const unused = (tool: ToolAccessTool): ToolAccessTool => ({ ...tool, calls: 0, lastCall: undefined, log: undefined });
const NOT_STARTED = team(coder('idle', [unused(github({})), unused(terminal), unused(stripe({})), web, notion, slack]));

const box = (content: string) => `<div style="width: 640px;">${content}</div>`;
const map = (extra = '') => box(`<section dsToolAccessMap [agents]="agents" agent="coder"${extra}>${ICONS}</section>`);

/** Switch agents, open GitHub, replay its last call. */
export const Playground: StoryObj = {
  render: () => ({ props: { agents: OPENED }, template: map() }),
};

/** Figma's Running. */
export const Running: StoryObj = {
  render: () => ({ props: { agents: RUNNING }, template: map() }),
};

/** Figma's Tool opened: GitHub's calls and Replay last call. */
export const ToolOpened: StoryObj = {
  render: () => ({ props: { agents: OPENED }, template: map(' openTool="github"') }),
};

/** Figma's A call failed. */
export const CallFailed: StoryObj = {
  render: () => ({ props: { agents: FAILED }, template: map() }),
};

/** Figma's Not started. */
export const NotStarted: StoryObj = {
  render: () => ({ props: { agents: NOT_STARTED }, template: map() }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], running: RUNNING, failed: FAILED },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsToolAccessMap [agents]="running" agent="coder" [labels]="{ title: 'Tool access (' + scheme + ')', agents: 'Agents (' + scheme + ')' }">${ICONS}</section>
          <section dsToolAccessMap [agents]="failed" agent="coder" openTool="github" [labels]="{ title: 'Tool access (' + scheme + ', failed)', agents: 'Agents (' + scheme + ', failed)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
