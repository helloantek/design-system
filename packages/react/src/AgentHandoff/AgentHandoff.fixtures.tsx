import { RiClaudeFill, RiGeminiFill, RiGithubFill, RiNotionFill, RiSlackFill } from '@remixicon/react';
import type { Handoff, HandoffAgent } from './AgentHandoff';

// The relay drawn in Figma (Agent Handoff, 6157:3856); the Angular stories use the same, with logos by name.

export const AGENTS: HandoffAgent[] = [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Claude Sonnet',
    icon: <RiClaudeFill />,
    cost: '$1.12',
    status: 'idle',
    description: 'Finds the sources, pulls the facts and decides the angle.',
    task: { label: 'Release notes v4.2', icon: <RiGithubFill />, more: 1 },
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'Claude Opus',
    icon: <RiClaudeFill />,
    cost: '$0.71',
    status: 'working',
    description: 'Turns the brief into a first draft in the team’s voice.',
    task: { label: 'Pricing page copy', detail: 'Drafting' },
  },
  {
    id: 'checker',
    name: 'Checker',
    model: 'Gemini Pro',
    icon: <RiGeminiFill />,
    cost: '$0.28',
    status: 'idle',
    description: 'Checks every claim against its source before it ships.',
  },
];

/** Latest first: what the researcher handed the writer, and the writer the checker. */
export const HANDOFFS: Handoff[] = [
  { id: 'pricing', to: 'writer', task: 'Pricing page copy', icon: <RiNotionFill />, summary: 'pricing-brief.md, 9 sources, 2026 price list', status: 'handing', note: 'Handing on' },
  {
    id: 'refund',
    to: 'writer',
    task: 'Refund reply macro',
    icon: <RiSlackFill />,
    summary: '50 good replies, refund-policy.md',
    status: 'warning',
    note: '1 item lost',
    items: [
      { id: 'policy', label: 'refund-policy.md' },
      { id: 'replies', label: '50 good replies from #support', icon: <RiSlackFill /> },
      { id: 'tone', label: 'Tone notes', lost: 'Over the writer’s context budget' },
    ],
  },
  { id: 'changelog-brief', to: 'writer', task: 'Changelog v4.1', icon: <RiGithubFill />, summary: 'merged PRs, 3 examples', status: 'good', note: 'Looks good', past: true },
  { id: 'macro', to: 'checker', task: 'Refund reply macro', icon: <RiSlackFill />, summary: 'Macro draft v1, tone: warm', status: 'warning', note: '2 claims unchecked' },
  { id: 'changelog', to: 'checker', task: 'Changelog v4.1', icon: <RiGithubFill />, summary: 'Draft v2, 3 examples', status: 'good', note: 'Looks good' },
];

/** Figma "Narrow": the researcher, what it handed the writer, the writer. */
export const NARROW_AGENTS = AGENTS.slice(0, 2);
export const NARROW_HANDOFFS: Handoff[] = [
  { ...HANDOFFS[0]!, summary: 'pricing-brief.md, 9 sources' },
  { ...HANDOFFS[1]!, summary: '50 good replies, refund-policy.md' },
];
