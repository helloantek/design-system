import { RiBankCardLine, RiClaudeFill, RiDatabase2Line, RiFigmaFill, RiGeminiFill, RiGithubFill, RiNotionFill, RiOpenaiFill, RiSearchLine, RiSlackFill, RiTerminalBoxLine } from '@remixicon/react';
import type { ToolAccessAgent, ToolAccessTool } from './ToolAccessMap';

// The tools drawn in Figma (Tool Access Map, 6371:5521): the Coder building a pricing page, with the other agents of
// the run to switch to. Each state is one moment of it. The Angular stories use the same, with icons by name.

const LOG = [
  { id: 'branch', text: 'create_branch pricing-page', time: '5.2s' },
  { id: 'commit', text: 'commit 4 files', time: '3.8s' },
  { id: 'pr', text: 'open_pr "Pricing page"', time: '1.1s' },
];

const github = (more: Partial<ToolAccessTool>): ToolAccessTool => ({ id: 'github', name: 'GitHub', icon: <RiGithubFill />, access: 'granted', calls: 3, lastCall: '5.2s', log: LOG, ...more });
const terminal: ToolAccessTool = { id: 'terminal', name: 'Terminal', icon: <RiTerminalBoxLine />, access: 'granted', calls: 2, lastCall: '10s' };
const stripe = (more: Partial<ToolAccessTool>): ToolAccessTool => ({ id: 'stripe', name: 'Stripe', icon: <RiBankCardLine />, access: 'granted', calls: 1, lastCall: '730ms', ...more });
const figma: ToolAccessTool = { id: 'figma', name: 'Figma', icon: <RiFigmaFill />, access: 'granted', calls: 1, lastCall: '1.2s' };
const database: ToolAccessTool = { id: 'database', name: 'Database', icon: <RiDatabase2Line />, access: 'granted', calls: 1, lastCall: '280ms' };
const web: ToolAccessTool = { id: 'web', name: 'Web search', icon: <RiSearchLine />, access: 'available' };
const notion: ToolAccessTool = { id: 'notion', name: 'Notion', icon: <RiNotionFill />, access: 'denied' };
const slack: ToolAccessTool = { id: 'slack', name: 'Slack', icon: <RiSlackFill />, access: 'denied' };

const TASK = 'Build the pricing page and wire up checkout';
const coder = (status: ToolAccessAgent['status'], tools: ToolAccessTool[]): ToolAccessAgent => ({ id: 'coder', name: 'Coder', model: 'GPT-6 Sol', icon: <RiOpenaiFill />, task: TASK, status, tools });

const others: ToolAccessAgent[] = [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Sonnet 5.5',
    icon: <RiClaudeFill />,
    task: 'Compare the pricing of five competitors',
    status: 'done',
    tools: [
      { id: 'web', name: 'Web search', icon: <RiSearchLine />, access: 'granted', calls: 9, lastCall: '2m' },
      { id: 'notion', name: 'Notion', icon: <RiNotionFill />, access: 'granted', calls: 1, lastCall: '1m' },
      { id: 'github', name: 'GitHub', icon: <RiGithubFill />, access: 'denied' },
    ],
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'Sonnet 5.5',
    icon: <RiClaudeFill />,
    task: 'Write the copy for the three plans',
    status: 'done',
    tools: [
      { id: 'notion', name: 'Notion', icon: <RiNotionFill />, access: 'granted', calls: 4, lastCall: '1m' },
      { id: 'slack', name: 'Slack', icon: <RiSlackFill />, access: 'available' },
    ],
  },
  {
    id: 'analyst',
    name: 'Analyst',
    model: 'Gemini 3.8 Pro',
    icon: <RiGeminiFill />,
    task: 'Forecast revenue for each plan',
    status: 'running',
    tools: [
      { id: 'database', name: 'Database', icon: <RiDatabase2Line />, access: 'granted', calls: 6, state: 'calling' },
      { id: 'web', name: 'Web search', icon: <RiSearchLine />, access: 'available' },
    ],
  },
];

const team = (coderNow: ToolAccessAgent): ToolAccessAgent[] => [others[0], coderNow, others[1], others[2]];

/** Running: GitHub is being called right now. */
export const RUNNING = team(coder('running', [github({ state: 'calling' }), terminal, stripe({}), figma, database, web, notion, slack]));

/** Tool opened: GitHub's calls (it is not being called now). */
export const OPENED = team(coder('running', [github({}), terminal, stripe({}), figma, database, web, notion, slack]));

/** A call failed: Stripe's key expired. */
export const FAILED = team(coder('failed', [github({}), terminal, stripe({ state: 'failed', error: '401: key expired' }), figma, database, web, notion, slack]));

/** Not started: nothing called yet. */
const unused = (tool: ToolAccessTool): ToolAccessTool => ({ ...tool, calls: 0, lastCall: undefined, log: undefined });
export const NOT_STARTED = team(coder('idle', [unused(github({})), unused(terminal), unused(stripe({})), web, notion, slack]));
