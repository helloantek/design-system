import { RiBankCardLine, RiClaudeFill, RiDatabase2Line, RiDriveFill, RiGeminiFill, RiGithubFill, RiNotionFill, RiOpenaiFill, RiSearchLine, RiSlackFill, RiUserLine } from '@remixicon/react';
import type { AgentGraphLink, AgentGraphNode, AgentGraphStatus } from './AgentGraph';

// The network drawn in Figma (Agent Graph, 6501:7853): an orchestrator, four agents and seven tools, on a 640 × 470
// graph. Each state is one moment of it. The Angular stories use the same, with icons by name.

type Statuses = Partial<Record<'orchestrator' | 'writer' | 'researcher' | 'coder' | 'analyst' | 'github', AgentGraphStatus>>;

export const graphNodes = (status: Statuses): AgentGraphNode[] => [
  { id: 'you', kind: 'person', name: 'You', icon: <RiUserLine />, x: 230, y: 48 },
  { id: 'notion', kind: 'tool', name: 'Notion', icon: <RiNotionFill />, x: 420, y: 48 },
  { id: 'slack', kind: 'tool', name: 'Slack', icon: <RiSlackFill />, x: 64, y: 150 },
  { id: 'writer', kind: 'agent', name: 'Writer', model: 'Sonnet 5.5', icon: <RiClaudeFill />, x: 230, y: 150, status: status.writer },
  { id: 'researcher', kind: 'agent', name: 'Researcher', model: 'Sonnet 5.5', icon: <RiClaudeFill />, x: 420, y: 150, status: status.researcher },
  { id: 'web', kind: 'tool', name: 'Web search', icon: <RiSearchLine />, x: 576, y: 150 },
  { id: 'orchestrator', kind: 'agent', lead: true, name: 'Orchestrator', model: 'Opus 5.5', icon: <RiClaudeFill />, x: 325, y: 240, status: status.orchestrator },
  { id: 'stripe', kind: 'tool', name: 'Stripe', icon: <RiBankCardLine />, x: 64, y: 320 },
  {
    id: 'coder',
    kind: 'agent',
    name: 'Coder',
    model: 'GPT-6 Sol',
    icon: <RiOpenaiFill />,
    x: 230,
    y: 320,
    status: status.coder,
    detail: { calls: [{ tool: 'github', count: 3 }, { tool: 'stripe', count: 1 }], cost: 0.08 },
  },
  { id: 'analyst', kind: 'agent', name: 'Analyst', model: 'Gemini 3.8 Pro', icon: <RiGeminiFill />, x: 420, y: 320, status: status.analyst },
  { id: 'drive', kind: 'tool', name: 'Drive', icon: <RiDriveFill />, x: 576, y: 320 },
  { id: 'github', kind: 'tool', name: 'GitHub', icon: <RiGithubFill />, x: 230, y: 420, status: status.github },
  { id: 'database', kind: 'tool', name: 'Database', icon: <RiDatabase2Line />, x: 420, y: 420 },
];

type Activity = Partial<Record<string, Pick<AgentGraphLink, 'activity' | 'alert'>>>;

export const graphLinks = (activity: Activity): AgentGraphLink[] =>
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

/** Live: calls run along the links. */
export const LIVE = {
  nodes: graphNodes(LIVE_STATUS),
  links: graphLinks({
    'researcher-web': { activity: 'call' },
    'orchestrator-researcher': { activity: 'call' },
    'orchestrator-coder': { activity: 'answer' },
    'coder-stripe': { activity: 'call' },
    'coder-github': { activity: 'answer' },
    'analyst-database': { activity: 'answer' },
  }),
  callsPerMinute: 34,
  cost: 0.29,
};

/** Needs you and a failed call: the Coder waits for you, its GitHub call failed. */
export const NEEDS_YOU = {
  nodes: graphNodes({ ...LIVE_STATUS, coder: 'needs-you', github: 'failed' }),
  links: graphLinks({
    'researcher-web': { activity: 'call' },
    'orchestrator-researcher': { activity: 'answer' },
    'orchestrator-coder': { alert: 'needs-you' },
    'coder-github': { alert: 'failed' },
  }),
  callsPerMinute: 12,
  cost: 0.31,
};

/** Quiet: every agent is done. */
export const QUIET = {
  nodes: graphNodes({ orchestrator: 'done', writer: 'done', researcher: 'done', coder: 'done', analyst: 'done' }),
  links: graphLinks({}),
  callsPerMinute: 0,
  cost: 0.35,
};
