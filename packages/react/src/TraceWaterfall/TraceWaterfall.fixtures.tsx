import { RiBankCardLine, RiClaudeFill, RiGithubFill, RiGlobalLine, RiOpenaiFill } from '@remixicon/react';
import type { TraceSpan } from './TraceWaterfall';

// The run drawn in Figma (Trace Waterfall, 6387:5645): an orchestrator launching a pricing page. Times are read from
// the bars (4.65 px a second). Each state is one moment of it. The Angular stories use the same, with icons by name.

const claude = <RiClaudeFill />;
const openai = <RiOpenaiFill />;
const github = <RiGithubFill />;
const stripe = <RiBankCardLine />;
const web = <RiGlobalLine />;

/** An agent's own steps, back to back from `start`: [kind, seconds, cost, tokens]. */
const steps = (agent: string, start: number, model: string, list: [TraceSpan['kind'], number, number?, number?][]): TraceSpan[] => {
  let at = start;
  return list.map(([kind, duration, cost, tokens], index) => {
    const span: TraceSpan =
      kind === 'llm'
        ? { id: `${agent}-${index + 1}`, name: index === 0 ? 'Plan the search' : 'Read the results', kind, detail: model, icon: claude, start: at, duration, cost, tokens }
        : { id: `${agent}-${index + 1}`, name: 'Web search', kind, detail: 'Exa', icon: web, start: at, duration };
    at = Math.round((at + duration) * 10) / 10;
    return span;
  });
};

const researcher: TraceSpan = {
  id: 'researcher',
  name: 'Researcher',
  kind: 'agent',
  detail: 'Sonnet 5.5',
  icon: claude,
  start: 8,
  children: steps('researcher', 8, 'Sonnet 5.5', [
    ['llm', 4, 0.03, 9800],
    ['tool', 2.2],
    ['llm', 6, 0.03, 12100],
    ['tool', 1.8],
    ['llm', 4, 0.03, 9600],
  ]),
};

const writer: TraceSpan = {
  id: 'writer',
  name: 'Writer',
  kind: 'agent',
  detail: 'Sonnet 5.5',
  icon: claude,
  start: 10,
  children: steps('writer', 10, 'Sonnet 5.5', [
    ['llm', 4.8, 0.02, 7200],
    ['tool', 2.6],
    ['llm', 7.6, 0.03, 10400],
    ['tool', 2.2],
    ['llm', 4.8, 0.02, 7900],
  ]),
};

const runTests = (id: string, start: number, duration?: number): TraceSpan => ({
  id,
  name: 'Run checkout tests',
  kind: 'tool',
  detail: 'GitHub',
  icon: github,
  start,
  duration,
  status: duration === undefined ? 'running' : 'done',
  input: 'pnpm test checkout',
});

const coder = (last: TraceSpan): TraceSpan => ({
  id: 'coder',
  name: 'Coder',
  kind: 'agent',
  detail: 'GPT-6 Sol',
  icon: openai,
  start: 16,
  cost: 0.03,
  tokens: 4200,
  status: last.status === 'running' ? 'running' : 'done',
  children: [
    { id: 'branch', name: 'Create branch', kind: 'tool', detail: 'GitHub', icon: github, start: 16.5, duration: 2.1, input: 'git checkout -b pricing-page' },
    { id: 'page', name: 'Write pricing page', kind: 'llm', detail: 'GPT-6 Sol', icon: openai, start: 19, duration: 14, cost: 0.11, tokens: 18400 },
    { id: 'prices', name: 'Create prices', kind: 'tool', detail: 'Stripe', icon: stripe, start: 34, duration: 3, input: 'prices.create × 3' },
    {
      ...runTests('tests', 43, 8.4),
      status: 'failed',
      error: '2 of 14 checkout tests fail: coupon codes are not applied to seat prices.',
    },
    { id: 'fix', name: 'Fix coupon handling', kind: 'llm', detail: 'GPT-6 Sol', icon: openai, start: 52, duration: 7.8, cost: 0.07, tokens: 11900 },
    last,
  ],
});

const orchestrator = (cost: number, tokens: number, last: TraceSpan): TraceSpan => ({
  id: 'orchestrator',
  name: 'Orchestrator',
  kind: 'agent',
  detail: 'Opus 5.5',
  icon: claude,
  start: 0,
  cost,
  tokens,
  status: last.status === 'running' ? 'running' : 'done',
  children: [
    { id: 'plan', name: 'Plan the launch', kind: 'llm', detail: 'Opus 5.5', icon: claude, start: 1, duration: 6.9, cost: 0.12, tokens: 8200 },
    researcher,
    writer,
    coder(last),
  ],
});

export const TASK = 'Launch the new pricing page by Friday';

/** Live, 1m 02s in: the tests run again after the coupon fix. */
export const LIVE = orchestrator(0, 0, runTests('tests-2', 60));
export const LIVE_NOW = 62;

/** Done: the second test run passed. */
export const DONE = orchestrator(0.04, 4400, runTests('tests-2', 60, 6.2));

/** Folded at first in the drafts: the Researcher's and the Writer's own calls. */
export const FOLDED = ['researcher', 'writer'];
