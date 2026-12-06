import { RiClaudeFill, RiDatabase2Line, RiFigmaFill, RiGeminiFill, RiGithubFill, RiMailLine, RiNotionFill, RiOpenaiFill, RiSlackFill } from '@remixicon/react';
import type { DelegateAgent, DelegateTask } from './DelegateBoard';

// The board drawn in Figma (Delegate Board, 6358:4818): Manual, Dragging onto Writer, Auto on and A task no agent can
// take. The Angular stories use the same, with icons by name.

export const FAQ: DelegateTask = { id: 'faq', label: 'Draft pricing FAQ', icon: <RiNotionFill />, minutes: 7 };
export const TICKETS: DelegateTask = { id: 'tickets', label: 'Reply to 12 tickets', icon: <RiMailLine />, minutes: 12 };
export const AUDIT: DelegateTask = { id: 'audit', label: 'Audit Figma components', icon: <RiFigmaFill />, minutes: 20 };

const running = (id: string, label: string): DelegateTask => ({ id, label, running: true });

export const agents = (extra: { researcher?: DelegateTask[]; ops?: DelegateTask[] } = {}, until = { researcher: '13:08', ops: '13:05' }): DelegateAgent[] => [
  {
    id: 'researcher',
    name: 'Researcher',
    model: 'Opus 5.5',
    rate: '$0.08/min',
    icon: <RiClaudeFill />,
    busyUntil: until.researcher,
    queue: [running('scan', 'Competitor scan'), { id: 'churn', label: 'Summarize churn calls', icon: <RiSlackFill /> }, ...(extra.researcher ?? [])],
  },
  {
    id: 'writer',
    name: 'Writer',
    model: 'Sonnet 5.5',
    rate: '$0.03/min',
    icon: <RiClaudeFill />,
    busyUntil: '13:17',
    queue: [running('notes', 'Write release notes'), { id: 'crm', label: 'Clean up CRM duplicates', icon: <RiDatabase2Line /> }],
  },
  {
    id: 'coder',
    name: 'Coder',
    model: 'GPT-6 Sol',
    rate: '$0.06/min',
    icon: <RiOpenaiFill />,
    busyUntil: '13:21',
    queue: [running('auth', 'Refactor auth'), { id: 'flaky', label: 'Fix flaky checkout test', icon: <RiGithubFill /> }],
  },
  { id: 'ops', name: 'Ops', model: 'Gemini 3.8 Flash', rate: '$0.01/min', icon: <RiGeminiFill />, busyUntil: until.ops, queue: [running('stripe', 'Upgrade Stripe SDK'), ...(extra.ops ?? [])] },
];

export const MANUAL_TASKS = [FAQ, TICKETS, AUDIT];
export const MANUAL_AGENTS = agents();
export const AUTO_AGENTS = agents({ researcher: [{ ...TICKETS, minutes: undefined }], ops: [{ ...FAQ, minutes: undefined }] }, { researcher: '13:15', ops: '13:12' });
export const BLOCKED_TASKS: DelegateTask[] = [{ ...AUDIT, blocked: 'No agent has Figma access. Give one access or take it yourself.' }];
