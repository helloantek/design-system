import { RiClaudeFill, RiDatabase2Line, RiFileTextLine, RiGeminiFill, RiOpenaiFill, RiSearchLine } from '@remixicon/react';
import type { AgentQueueJob, AgentQueueProps, AgentQueueWorker } from './AgentQueue';

// The queue drawn in Figma (Agent Queue, 6379:5635): Live, Paused by a rate limit, A job failed and Drained. The
// Angular stories use the same, with icons by name.

const MODELS: Omit<AgentQueueWorker, 'job'>[] = [
  { id: 'sonnet', name: 'Sonnet 5.5', icon: <RiClaudeFill /> },
  { id: 'gpt', name: 'GPT-6 Sol', icon: <RiOpenaiFill /> },
  { id: 'gemini', name: 'Gemini 3.8 Flash', icon: <RiGeminiFill /> },
  { id: 'haiku', name: 'Haiku 5.5', icon: <RiClaudeFill /> },
];

const jobs = (...list: [string, string][]): AgentQueueWorker[] => MODELS.map((model, i) => ({ ...model, job: list[i] && { label: list[i]![0], time: list[i]![1].split(' ')[0], progress: Number(list[i]![1].split(' ')[1]) } }));

const NEXT = (waits: string[]): AgentQueueJob[] =>
  [
    { id: '2215', label: 'Extract invoice fields #2215', icon: <RiFileTextLine /> },
    { id: 'refunds', label: 'Search docs: refunds', icon: <RiSearchLine /> },
    { id: 'embed', label: 'Embed 240 docs', icon: <RiDatabase2Line /> },
  ]
    .slice(0, waits.length)
    .map((job, i) => ({ ...job, wait: waits[i] }));

const RAMP = [6, 6, 7, 8, 8, 9, 10, 9, 9, 8, 8, 9, 10, 11, 12, 12, 13, 14, 15, 15];

export const LIVE: AgentQueueProps = {
  name: 'agent-jobs',
  workers: jobs(['Score lead: Tailspin', '3.1s 0.8'], ['Draft reply: Hooli', '1.4s 0.4'], ['Summarize ticket #4964', '2.2s 0.55'], ['Classify 12 emails', '0.6s 0.15']),
  waiting: 16,
  next: NEXT(['15s', '12s', '9s']),
  throughput: 64,
  waitP95: '15s',
  done: 138,
  failed: 3,
  depth: [...RAMP, 14, 14, 15, 16, 17, 17, 16, 16, 15, 16],
};

export const PAUSED: AgentQueueProps = {
  ...LIVE,
  defaultPaused: true,
  notice: 'Rate limit on the model API. Workers resume in 42s; new jobs keep queueing.',
  waiting: 31,
  next: NEXT(['52s', '49s', '46s']),
  waitP95: '48s',
  done: 142,
  depth: [...RAMP, 16, 17, 19, 21, 22, 24, 26, 27, 29, 31],
  pausedFrom: 20,
};

export const FAILED: AgentQueueProps = {
  name: 'agent-jobs',
  workers: jobs(['Classify 12 emails', '2.4s 0.6'], ['Enrich lead: Umbrella', '0.9s 0.25'], ['Embed 240 docs', '1.8s 0.45'], ['Search docs: SSO', '0.4s 0.1']),
  waiting: 9,
  next: NEXT(['7s', '5s']),
  throughput: 72,
  waitP95: '7s',
  done: 201,
  failed: 4,
  failure: { id: 'initech', job: 'Enrich lead: Initech', detail: ['GPT-6 Sol', 'timed out after 30s', '12s ago'] },
  depth: [16, 15, 15, 14, 13, 13, 12, 12, 11, 11, 10, 10, 10, 9, 9, 10, 10, 9, 9, 8, 8, 9, 9, 10, 9, 9, 8, 9, 9, 9],
};

export const DRAINED: AgentQueueProps = {
  name: 'agent-jobs',
  workers: jobs(),
  waiting: 0,
  next: [],
  throughput: 0,
  done: 240,
  failed: 0,
  depth: [9, 8, 8, 7, 6, 6, 5, 4, 4, 3, 3, 2, 2, 1, 1, ...Array<number>(15).fill(0)],
};
