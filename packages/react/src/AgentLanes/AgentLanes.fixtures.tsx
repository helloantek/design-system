import { RiClaudeFill, RiDatabase2Line, RiFigmaFill, RiGeminiFill, RiGithubFill, RiGlobalLine, RiLockLine, RiNotionFill, RiOpenaiFill, RiSlackFill } from '@remixicon/react';
import type { AgentLane, AgentLaneBlock, AgentLaneTool } from './AgentLanes';

// The lanes drawn in Figma (Agent Lanes, 6377:5631): Live, Waiting block opened, A block failed and All idle, on a
// 30-minute axis (times in minutes ago). The Angular stories use the same, with icons by name.

const WEB: AgentLaneTool = { label: 'Web', icon: <RiGlobalLine /> };
const NOTION: AgentLaneTool = { label: 'Notion', icon: <RiNotionFill /> };
const SLACK: AgentLaneTool = { label: 'Slack', icon: <RiSlackFill /> };
const CRM: AgentLaneTool = { label: 'CRM', icon: <RiDatabase2Line /> };
const VAULT: AgentLaneTool = { label: 'Vault', icon: <RiLockLine /> };
const FIGMA: AgentLaneTool = { label: 'Figma', icon: <RiFigmaFill /> };
const GITHUB: AgentLaneTool = { label: 'GitHub', icon: <RiGithubFill /> };

const ROTATE: AgentLaneBlock = {
  id: 'rotate',
  label: 'Rotate API keys',
  status: 'needs-you',
  start: 16,
  tools: [VAULT],
  question: { title: 'Rotate 3 production API keys?', text: 'Ops found keys older than 90 days. Apps using them reconnect within a minute.' },
};

const lanes = (researcher: AgentLaneBlock[], ops: AgentLaneBlock[], writer: AgentLaneBlock[], reviewer: AgentLaneBlock[]): AgentLane[] => [
  { id: 'researcher', name: 'Researcher', model: 'Opus 5.5', icon: <RiClaudeFill />, blocks: researcher },
  { id: 'ops', name: 'Ops', model: 'Gemini 3.8 Flash', icon: <RiGeminiFill />, blocks: ops },
  { id: 'writer', name: 'Writer', model: 'Sonnet 5.5', icon: <RiClaudeFill />, blocks: writer },
  { id: 'reviewer', name: 'Reviewer', model: 'GPT-6 Sol', icon: <RiOpenaiFill />, blocks: reviewer },
];

const COMPETITOR: AgentLaneBlock = { id: 'competitor', label: 'Competitor pricing', status: 'done', start: 30, end: 20, tools: [WEB] };
const INTERVIEWS: AgentLaneBlock = { id: 'interviews', label: 'Customer interviews', status: 'running', start: 13, tools: [NOTION, SLACK] };
const SYNC: AgentLaneBlock = { id: 'sync', label: 'Sync CRM', status: 'done', start: 30, end: 23, tools: [CRM] };
const DRAFT: AgentLaneBlock = { id: 'draft', label: 'Draft pricing page', status: 'done', start: 19, end: 7, from: 'competitor', tools: [FIGMA, NOTION] };
const PR: AgentLaneBlock = { id: 'pr', label: 'PR #482 billing', status: 'done', start: 30, end: 21, tools: [GITHUB] };
const REVIEW: AgentLaneBlock = { id: 'review', label: 'Review', status: 'running', start: 6, from: 'draft' };

export const LIVE: AgentLane[] = lanes([COMPETITOR, INTERVIEWS], [SYNC, ROTATE], [DRAFT], [PR, REVIEW]);

export const FAILED: AgentLane[] = lanes([COMPETITOR, INTERVIEWS], [SYNC, { id: 'rotate', label: 'Rotate keys', status: 'failed', start: 15, end: 6 }], [DRAFT], [PR, REVIEW]);

export const IDLE: AgentLane[] = lanes(
  [COMPETITOR],
  [SYNC],
  [{ ...DRAFT, end: 8, tools: [FIGMA] }],
  [{ id: 'review', label: 'Review', status: 'done', start: 7, end: 1, from: 'draft', tools: [GITHUB] }],
);
