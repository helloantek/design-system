import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riBankCardLine, riClaudeFill, riDatabase2Line, riDriveFill, riGeminiFill, riGithubFill, riNotionFill, riOpenaiFill, riSearchLine, riSlackFill, riUserLine } from '../internal/remix';
import { DsAgentGraph, DsAgentGraphIcon, type AgentGraphLink, type AgentGraphNode, type AgentGraphStatus } from './agent-graph';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6501-7853';

const meta = {
  title: 'Patterns/Agent Graph',
  decorators: [moduleMetadata({ imports: [DsAgentGraph, DsAgentGraphIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Graph** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentGraph>\` with the same markup and \`ds-agent-graph\` classes as the React AgentGraph. Place the \`[nodes]\` by their tile's centre in a graph of \`[width]\` × \`[height]\`; the \`[links]\` route themselves, each with its \`activity\` (a call or its answer) and \`alert\`. Logos are named \`<ng-template dsAgentGraphIcon="…">\`s. \`[(selected)]\` is the agent whose detail is open.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The network drawn in Figma (Agent Graph, 6501:7853); the React stories' fixtures, with icons by name.
const icon = (name: string, svg: string) => `<ng-template dsAgentGraphIcon="${name}">${svg}</ng-template>`;
const ICONS = [
  icon('user', riUserLine),
  icon('notion', riNotionFill),
  icon('slack', riSlackFill),
  icon('claude', riClaudeFill),
  icon('search', riSearchLine),
  icon('bank-card', riBankCardLine),
  icon('openai', riOpenaiFill),
  icon('gemini', riGeminiFill),
  icon('drive', riDriveFill),
  icon('github', riGithubFill),
  icon('database', riDatabase2Line),
].join('');

type Statuses = Partial<Record<'orchestrator' | 'writer' | 'researcher' | 'coder' | 'analyst' | 'github', AgentGraphStatus>>;

const graphNodes = (status: Statuses): AgentGraphNode[] => [
  { id: 'you', kind: 'person', name: 'You', icon: 'user', x: 230, y: 48 },
  { id: 'notion', kind: 'tool', name: 'Notion', icon: 'notion', x: 420, y: 48 },
  { id: 'slack', kind: 'tool', name: 'Slack', icon: 'slack', x: 64, y: 150 },
  { id: 'writer', kind: 'agent', name: 'Writer', model: 'Sonnet 5.5', icon: 'claude', x: 230, y: 150, status: status.writer },
  { id: 'researcher', kind: 'agent', name: 'Researcher', model: 'Sonnet 5.5', icon: 'claude', x: 420, y: 150, status: status.researcher },
  { id: 'web', kind: 'tool', name: 'Web search', icon: 'search', x: 576, y: 150 },
  { id: 'orchestrator', kind: 'agent', lead: true, name: 'Orchestrator', model: 'Opus 5.5', icon: 'claude', x: 325, y: 240, status: status.orchestrator },
  { id: 'stripe', kind: 'tool', name: 'Stripe', icon: 'bank-card', x: 64, y: 320 },
  {
    id: 'coder',
    kind: 'agent',
    name: 'Coder',
    model: 'GPT-6 Sol',
    icon: 'openai',
    x: 230,
    y: 320,
    status: status.coder,
    detail: { calls: [{ tool: 'github', count: 3 }, { tool: 'stripe', count: 1 }], cost: 0.08 },
  },
  { id: 'analyst', kind: 'agent', name: 'Analyst', model: 'Gemini 3.8 Pro', icon: 'gemini', x: 420, y: 320, status: status.analyst },
  { id: 'drive', kind: 'tool', name: 'Drive', icon: 'drive', x: 576, y: 320 },
  { id: 'github', kind: 'tool', name: 'GitHub', icon: 'github', x: 230, y: 420, status: status.github },
  { id: 'database', kind: 'tool', name: 'Database', icon: 'database', x: 420, y: 420 },
];

type Activity = Partial<Record<string, Pick<AgentGraphLink, 'activity' | 'alert'>>>;

const graphLinks = (activity: Activity): AgentGraphLink[] =>
  (
    [
      ['you', 'orchestrator', 'corner'],
      ['researcher', 'notion'],
      ['researcher', 'web'],
      ['writer', 'slack'],
      ['orchestrator', 'writer'],
      ['orchestrator', 'researcher'],
      ['orchestrator', 'coder'],
      ['orchestrator', 'analyst'],
      ['coder', 'stripe'],
      ['coder', 'github'],
      ['analyst', 'drive'],
      ['analyst', 'database'],
    ] as const
  ).map(([from, to, route]) => ({ from, to, ...(route ? { route } : {}), ...activity[`${from}-${to}`] }));

const LIVE_STATUS: Statuses = { orchestrator: 'running', writer: 'done', researcher: 'running', coder: 'running', analyst: 'done' };
const LIVE = {
  nodes: graphNodes(LIVE_STATUS),
  links: graphLinks({
    'researcher-web': { activity: 'call' },
    'orchestrator-researcher': { activity: 'call' },
    'orchestrator-coder': { activity: 'answer' },
    'coder-stripe': { activity: 'call' },
    'coder-github': { activity: 'answer' },
    'analyst-database': { activity: 'answer' },
  }),
  calls: 34,
  cost: 0.29,
};
const NEEDS_YOU = {
  nodes: graphNodes({ ...LIVE_STATUS, coder: 'needs-you', github: 'failed' }),
  links: graphLinks({
    'researcher-web': { activity: 'call' },
    'orchestrator-researcher': { activity: 'answer' },
    'orchestrator-coder': { alert: 'needs-you' },
    'coder-github': { alert: 'failed' },
  }),
  calls: 12,
  cost: 0.31,
};
const QUIET = {
  nodes: graphNodes({ orchestrator: 'done', writer: 'done', researcher: 'done', coder: 'done', analyst: 'done' }),
  links: graphLinks({}),
  calls: 0,
  cost: 0.35,
};

const box = (content: string) => `<div style="width: 672px;">${content}</div>`;
const graph = (extra = '') => box(`<section dsAgentGraph [nodes]="g.nodes" [links]="g.links" [callsPerMinute]="g.calls" [cost]="g.cost"${extra}>${ICONS}</section>`);

/** Click an agent; arrow keys move between agents, Escape closes. */
export const Playground: StoryObj = {
  render: () => ({ props: { g: LIVE }, template: graph() }),
};

/** Figma's Live. */
export const Live: StoryObj = {
  render: () => ({ props: { g: LIVE }, template: graph() }),
};

/** Figma's Agent selected: what the Coder did in the last minute. */
export const AgentSelected: StoryObj = {
  render: () => ({ props: { g: LIVE }, template: graph(' selected="coder"') }),
};

/** Figma's Needs you and a failed call. */
export const NeedsYou: StoryObj = {
  render: () => ({ props: { g: NEEDS_YOU }, template: graph() }),
};

/** Figma's Quiet. */
export const Quiet: StoryObj = {
  render: () => ({ props: { g: QUIET }, template: graph() }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], live: LIVE, needs: NEEDS_YOU },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 672px); gap: 40px; align-items: start;">
          <section dsAgentGraph [nodes]="live.nodes" [links]="live.links" [callsPerMinute]="live.calls" [cost]="live.cost" selected="coder" [labels]="{ title: 'Agent graph (' + scheme + ')' }">${ICONS}</section>
          <section dsAgentGraph [nodes]="needs.nodes" [links]="needs.links" [callsPerMinute]="needs.calls" [cost]="needs.cost" [labels]="{ title: 'Agent graph (' + scheme + ', needs you)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
