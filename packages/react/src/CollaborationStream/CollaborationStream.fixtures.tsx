import { RiClaudeFill, RiGitForkLine, RiOpenaiFill } from '@remixicon/react';
import type { StreamAgent, StreamItem, StreamMessage } from './CollaborationStream';

// The conversation drawn in Figma (Collaboration Stream, 6362:4986). Each state shows part of it: Live the start,
// A question for you the end, Filtered to Writer what Writer sent or got. The Angular stories use the same, with icons
// by name.

export const AGENTS: StreamAgent[] = [
  { id: 'orchestrator', name: 'Orchestrator', icon: <RiClaudeFill /> },
  { id: 'researcher', name: 'Researcher', icon: <RiClaudeFill /> },
  { id: 'writer', name: 'Writer', icon: <RiClaudeFill /> },
  { id: 'coder', name: 'Coder', icon: <RiOpenaiFill /> },
];

const details = (model: string, tokens: string, cost: string, tools: string, took: string) => [
  { label: 'Model', value: model },
  { label: 'Tokens', value: tokens },
  { label: 'Cost', value: cost },
  { label: 'Tools', value: tools },
  { label: 'Took', value: took },
];

export const BRIEF: StreamMessage = {
  id: 'brief',
  from: 'you',
  to: 'orchestrator',
  time: '14:02',
  text: 'Launch the new pricing page by Friday: per-seat plans, keep a free tier.',
  details: [{ label: 'Sent from', value: 'Pricing page launch' }],
};
export const STARTED: StreamItem = { id: 'started', kind: 'event', text: 'Orchestrator started Researcher and Writer', icon: <RiGitForkLine /> };
export const COPY: StreamMessage = {
  id: 'copy',
  from: 'orchestrator',
  to: 'writer',
  time: '14:03',
  text: 'Write the copy for the three plans. Researcher sends prices in a few minutes.',
  details: details('Opus 5.5', '3,210 in · 412 out', '$0.02', 'None', '6s'),
};
export const PRICES: StreamMessage = {
  id: 'prices',
  from: 'researcher',
  to: 'orchestrator',
  time: '14:06',
  handoff: true,
  text: 'Linear, Notion and Figma all charge per seat. Notes and the price table are attached.',
  files: ['competitor-prices.csv', 'notes.md'],
  details: details('Sonnet 5.5', '12,480 in · 1,906 out', '$0.06', 'Web search 4×, Notion 1×', '41s'),
};
export const TOO_LONG: StreamMessage = {
  id: 'too-long',
  from: 'coder',
  to: 'writer',
  time: '14:09',
  text: 'The Team line is two lines too long for its card. Can you cut it?',
  details: details('GPT-6 Sol', '8,902 in · 120 out', '$0.03', 'Browser 1×', '9s'),
};
export const CUT: StreamMessage = {
  id: 'cut',
  from: 'writer',
  to: 'coder',
  time: '14:09',
  text: '"Everything, together. For teams of 3 and more."',
  details: details('Sonnet 5.5', '2,044 in · 38 out', '$0.01', 'None', '4s'),
};
export const WHICH_PRICE: StreamMessage = {
  id: 'which-price',
  from: 'coder',
  to: 'you',
  time: '14:11',
  text: 'The brief says Team is $12, the table suggests $15. Which one do I ship? Both prices are ready in Stripe.',
  question: { answers: ['$12', '$15'], quote: 'Which one do I ship?' },
  details: details('GPT-6 Sol', '9,310 in · 64 out', '$0.03', 'Stripe 2×', '7s'),
};
export const WRITING: StreamMessage = { id: 'writing', from: 'orchestrator', to: 'everyone', time: '14:12', writing: true };

/** The whole conversation, oldest first. */
export const CONVERSATION: StreamItem[] = [BRIEF, STARTED, COPY, PRICES, TOO_LONG, CUT, WHICH_PRICE, WRITING];
/** Figma's Live. */
export const LIVE: StreamItem[] = [BRIEF, STARTED, PRICES, TOO_LONG, CUT, WRITING];
/** Figma's A question for you. */
export const QUESTION: StreamItem[] = [TOO_LONG, CUT, WHICH_PRICE, WRITING];
/** Figma's Message details open. */
export const DETAILS: StreamItem[] = [BRIEF, PRICES, TOO_LONG];
