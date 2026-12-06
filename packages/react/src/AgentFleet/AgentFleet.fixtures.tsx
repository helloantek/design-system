import { RiClaudeFill, RiDriveFill, RiFigmaFill, RiGeminiFill, RiGithubFill, RiNotionFill, RiOpenaiFill, RiSlackFill } from '@remixicon/react';
import type { AgentFleetAgent, AgentFleetTool } from './AgentFleet';

// The fleet drawn in Figma (Agent Fleet, 6321:4407); the Angular stories use the same, with logos by name.
// Figma draws no sub-agents for Support lead and Market analyst; these follow their footers ("2 of 4 running", "All 3 done").

const CLAUDE = <RiClaudeFill />;
const OPENAI = <RiOpenaiFill />;
const GEMINI = <RiGeminiFill />;
const SLACK: AgentFleetTool = { label: 'Slack', icon: <RiSlackFill /> };
const NOTION: AgentFleetTool = { label: 'Notion', icon: <RiNotionFill /> };
const GITHUB: AgentFleetTool = { label: 'GitHub', icon: <RiGithubFill /> };
const DRIVE: AgentFleetTool = { label: 'Google Drive', icon: <RiDriveFill /> };
const FIGMA: AgentFleetTool = { label: 'Figma', icon: <RiFigmaFill /> };

export const AGENTS: AgentFleetAgent[] = [
  {
    id: 'launch',
    name: 'Launch lead',
    model: 'Opus 5.5',
    icon: CLAUDE,
    status: 'running',
    tools: [SLACK, NOTION, GITHUB],
    task: 'Launch the new pricing page by Friday',
    cost: '$2.13',
    time: '14m 12s',
    subAgents: [
      { id: 'copywriter', name: 'Copywriter', model: 'Sonnet 5.5', icon: CLAUDE, status: 'done', tools: [NOTION], task: 'Write the copy for the three plans', note: '2 tasks', cost: '$0.19', time: '1m 09s' },
      { id: 'coder', name: 'Coder', model: 'GPT-6 Sol', icon: OPENAI, status: 'needs-you', tools: [GITHUB], task: 'Merge the pricing page into main', note: 'Asks to merge', cost: '$0.56', time: '6m 20s' },
      { id: 'announcer', name: 'Announcer', model: 'Haiku 5.5', icon: CLAUDE, status: 'running', tools: [SLACK], task: 'Draft the launch post for #general', note: 'Drafting', cost: '$0.02', time: '40s' },
    ],
  },
  {
    id: 'support',
    name: 'Support lead',
    model: 'Sonnet 5.5',
    icon: CLAUDE,
    status: 'running',
    tools: [SLACK],
    task: 'Answer the 48 open tickets in the queue',
    cost: '$1.20',
    time: '26m 12s',
    subAgents: [
      { id: 'billing', name: 'Billing', model: 'Haiku 5.5', icon: CLAUDE, status: 'running', tools: [SLACK], task: 'Answer the 14 billing tickets', note: '9 of 14', cost: '$0.31', time: '12m 40s' },
      { id: 'bugs', name: 'Bugs', model: 'Sonnet 5.5', icon: CLAUDE, status: 'running', tools: [SLACK, GITHUB], task: 'Triage the 20 bug reports', note: '12 of 20', cost: '$0.52', time: '18m 05s' },
      { id: 'accounts', name: 'Accounts', model: 'Haiku 5.5', icon: CLAUDE, status: 'done', tools: [SLACK], task: 'Answer the 9 account tickets', note: '9 answered', cost: '$0.18', time: '7m 30s' },
      { id: 'refunds', name: 'Refunds', model: 'Haiku 5.5', icon: CLAUDE, status: 'done', tools: [SLACK], task: 'Answer the 5 refund tickets', note: '5 answered', cost: '$0.11', time: '4m 10s' },
    ],
  },
  {
    id: 'release',
    name: 'Release manager',
    model: 'GPT-6 Sol',
    icon: OPENAI,
    status: 'running',
    tools: [GITHUB, SLACK],
    task: 'Ship version 2.4 to the App Store',
    cost: '$0.64',
    time: '38m 12s',
    subAgents: [
      { id: 'changelog', name: 'Changelog', model: 'Sonnet 5.5', icon: CLAUDE, status: 'done', tools: [GITHUB, NOTION], task: 'Write the release notes from 41 commits', note: '3 tasks', cost: '$0.09', time: '4m 00s' },
      { id: 'ios', name: 'iOS build', model: 'GPT-6 Mini', icon: OPENAI, status: 'failed', tools: [GITHUB], task: 'Sign and upload the iOS build', note: 'Certificate expired', cost: '$0.06', time: '3m 00s' },
      { id: 'screenshots', name: 'Screenshots', model: 'Gemini 3.8 Flash', icon: GEMINI, status: 'running', tools: [FIGMA], task: 'Render the store screenshots in 6 sizes', note: '2 of 6 sizes', cost: '$0.15', time: '8m 00s' },
    ],
  },
  {
    id: 'market',
    name: 'Market analyst',
    model: 'Gemini 3.8 Pro',
    icon: GEMINI,
    status: 'done',
    tools: [NOTION, DRIVE],
    task: 'Write the weekly competitor report',
    cost: '$0.82',
    time: '42m 00s',
    subAgents: [
      { id: 'pricing', name: 'Pricing', model: 'Gemini 3.8 Flash', icon: GEMINI, status: 'done', tools: [DRIVE], task: 'Compare the plans of five competitors', note: '5 sources', cost: '$0.21', time: '11m 20s' },
      { id: 'features', name: 'Features', model: 'Gemini 3.8 Flash', icon: GEMINI, status: 'done', tools: [NOTION], task: 'List what shipped this week', note: '12 releases', cost: '$0.24', time: '14m 02s' },
      { id: 'summary', name: 'Summary', model: 'Gemini 3.8 Pro', icon: GEMINI, status: 'done', tools: [NOTION], task: 'Write the report in Notion', note: '1 page', cost: '$0.19', time: '9m 15s' },
    ],
  },
];
