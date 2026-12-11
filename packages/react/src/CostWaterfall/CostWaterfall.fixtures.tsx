import { RiClaudeFill, RiGeminiFill, RiGlobalLine, RiNotionFill } from '@remixicon/react';
import type { CostStep } from './CostWaterfall';

// The run drawn in Figma (Cost Waterfall, 6389:5776): an agent writing a report on LLM API prices. Each state is one
// moment of it. The Angular stories use the same, with icons by name.

const claude = <RiClaudeFill />;
const gemini = <RiGeminiFill />;
const web = <RiGlobalLine />;
const notion = <RiNotionFill />;

export const TASK = 'Report on LLM API prices';

const plan: CostStep = { id: 'plan', name: 'Plan the report', detail: 'Opus 5.5', icon: claude, cost: 0.04, tokensIn: 4100, tokensOut: 960, duration: 3 };

const researcher: CostStep = {
  id: 'researcher',
  name: 'Researcher',
  detail: 'Gemini 3.8 Pro',
  icon: gemini,
  duration: 8.5,
  children: [
    { id: 'search-plan', name: 'Plan the search', detail: 'Gemini 3.8 Pro', icon: gemini, cost: 0.01, tokensIn: 9200, tokensOut: 300, duration: 1.8 },
    { id: 'search', name: 'web_search', detail: '12 results', icon: web, duration: 2.4 },
    { id: 'read', name: 'Read the pages', detail: 'Gemini 3.8 Pro', icon: gemini, cost: 0.01, tokensIn: 26000, tokensOut: 700, duration: 3.1 },
    { id: 'sum-up', name: 'Sum up prices', detail: 'Gemini 3.8 Pro', icon: gemini, cost: 0.01, tokensIn: 3200, tokensOut: 300, duration: 1.2 },
  ],
};

const write: CostStep = {
  id: 'write',
  name: 'Write the report',
  detail: 'Opus 5.5',
  icon: claude,
  cost: 0.25,
  tokensIn: 21800,
  tokensOut: 5560,
  duration: 7.5,
  prompt: 'Write a 1,500-word report from this research table. Lead with what a typical run costs, then compare providers.',
  response: '"A typical agent run of 120k tokens costs between $0.04 and $0.90; the model you pick matters ten times more than the provider…"',
};

const checkFacts: CostStep = { id: 'check', name: 'Check facts', detail: 'Haiku 5.5', icon: claude, cost: 0.03, tokensIn: 26000, tokensOut: 700, duration: 2 };

const reviewer = (links: CostStep): CostStep => ({ id: 'reviewer', name: 'Reviewer', detail: 'Haiku 5.5', icon: claude, duration: 3.3, children: [checkFacts, links] });

const apply: CostStep = { id: 'apply', name: 'Apply review', detail: 'Sonnet 5.5', icon: claude, cost: 0.11, tokensIn: 24500, tokensOut: 1860, duration: 2.8 };

/** Done: the run cost $0.46; check_links failed. */
export const DONE: CostStep[] = [
  plan,
  researcher,
  write,
  reviewer({ id: 'links', name: 'check_links', detail: '31 links', icon: web, status: 'failed', duration: 1.1 }),
  apply,
  { id: 'save', name: 'Save report', detail: 'Notion', icon: notion, duration: 0.875 },
];

/** Running: check_links runs, Apply review waits. */
export const RUNNING: CostStep[] = [
  plan,
  researcher,
  write,
  reviewer({ id: 'links', name: 'check_links', detail: '31 links', icon: web, status: 'running', duration: 0.4 }),
  { id: 'apply', name: 'Apply review', detail: 'Sonnet 5.5', icon: claude, status: 'waiting' },
];

/** The axis of the estimate while the run goes on, so the bars keep their places. */
export const RUNNING_SCALE = { cost: 0.5 };

/** Folded at first in the drafts: the Researcher's own steps. */
export const FOLDED = ['researcher'];
