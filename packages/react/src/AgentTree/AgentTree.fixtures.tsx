import { RiClaudeFill, RiOpenaiFill } from '@remixicon/react';
import type { AgentTreeAgent } from './AgentTree';

// The run drawn in Figma (Agent Tree, 6348:4518): an orchestrator launching a pricing page with three sub-agents, the
// Coder with two of its own. Each state is one moment of it. The Angular stories use the same, with icons by name.

const claude = <RiClaudeFill />;
const openai = <RiOpenaiFill />;

const scouts: AgentTreeAgent[] = [
  { id: 'scout-1', name: 'Scout', model: 'Sonnet 5.5', icon: claude, task: 'Read three competitors’ pricing pages', status: 'done', cost: 0.02, time: '21s' },
  { id: 'scout-2', name: 'Scout', model: 'Sonnet 5.5', icon: claude, task: 'Read two competitors’ pricing pages', status: 'done', cost: 0.02, time: '18s' },
];

const researcher: AgentTreeAgent = { id: 'researcher', name: 'Researcher', model: 'Sonnet 5.5', icon: claude, task: 'Compare the pricing of five competitors', status: 'done', cost: 0.25, time: '45s', children: scouts };
const writer: AgentTreeAgent = { id: 'writer', name: 'Writer', model: 'Sonnet 5.5', icon: claude, task: 'Write the copy for the three plans', status: 'done', cost: 0.19, time: '1m 09s' };

const coder = (status: AgentTreeAgent['status'], cost: number, children: AgentTreeAgent[]): AgentTreeAgent => ({
  id: 'coder',
  name: 'Coder',
  model: 'GPT-6 Sol',
  icon: openai,
  task: 'Build the page and wire up checkout',
  status,
  cost,
  time: '1m 20s',
  children,
});

const orchestrator = (status: AgentTreeAgent['status'], time: string, children: AgentTreeAgent[]): AgentTreeAgent => ({
  id: 'orchestrator',
  name: 'Orchestrator',
  model: 'Opus 5.5',
  icon: claude,
  task: 'Launch the new pricing page by Friday',
  status,
  cost: 1.08,
  time,
  children,
});

const tester = (id: string, task: string, status: AgentTreeAgent['status'], time: string): AgentTreeAgent => ({ id, name: 'Tester', model: 'GPT-6 Mini', icon: openai, task, status, cost: 0.04, time });

/** Running: the Coder's Tester at work, its Reviewer asks to merge. */
export const RUNNING = orchestrator('running', '1m 38s', [
  researcher,
  writer,
  coder('running', 0.5, [
    tester('tester', 'Write and run the checkout tests', 'running', '27s'),
    { id: 'reviewer', name: 'Reviewer', model: 'GPT-6 Mini', icon: openai, task: 'Asks to merge the page into main', status: 'needs-you', cost: 0.02, time: '12s' },
  ]),
]);

/** A sub-agent failed: the Tester timed out, so the Coder failed too; a second Tester fixed another test. */
export const FAILED = orchestrator('running', '1m 38s', [
  researcher,
  writer,
  coder('failed', 0.48, [tester('tester', 'Checkout test timed out after 30s', 'failed', '27s'), tester('tester-2', 'Fix the coupon test and run all again', 'done', '26s')]),
]);

const retried = [tester('tester', 'Write and run the checkout tests', 'done', '27s'), tester('tester-2', 'Fix the coupon test and run all again', 'done', '26s')];

/** Branch folded: the Coder's branch folds to one line. */
export const FOLDED = orchestrator('running', '1m 38s', [researcher, writer, coder('running', 0.48, retried)]);

/** Done: every agent finished. */
export const DONE = orchestrator('done', '3m 02s', [researcher, writer, coder('done', 0.67, retried)]);
