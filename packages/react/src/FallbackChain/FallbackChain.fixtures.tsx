import { RiClaudeFill, RiGeminiFill, RiOpenaiFill, RiRobotLine } from '@remixicon/react';
import type { FallbackModel } from './FallbackChain';

// The request drawn in Figma (Fallback Chain, 6393:5988): a support ticket summary sent to openrouter/auto, with four
// models in its fallback order. Each state is one moment of it. The Angular stories use the same, with icons by name.

export const TITLE = 'Summarize support ticket';
export const ROUTE = 'openrouter/auto';

const claude = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'claude',
  name: 'Claude Opus 5.5',
  provider: 'AWS Bedrock',
  icon: <RiClaudeFill />,
  status,
  time,
  cost,
  error,
});
const gpt = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'gpt',
  name: 'GPT-6',
  provider: 'Azure OpenAI',
  icon: <RiOpenaiFill />,
  status,
  time,
  cost,
  error,
});
const gemini = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'gemini',
  name: 'Gemini 3.8 Pro',
  provider: 'Google Vertex',
  icon: <RiGeminiFill />,
  status,
  time,
  cost,
  error,
});
const grok = (status: FallbackModel['status'], time?: number, cost?: number, error?: string): FallbackModel => ({
  id: 'grok',
  name: 'Grok 4',
  provider: 'xAI',
  icon: <RiRobotLine />,
  status,
  time,
  cost,
  error,
});

const RATE_LIMITED = 'Rate limited · 429';
const TIMED_OUT = 'Timed out · 5s';

/** Trying the next model: two failed, the third is being tried. */
export const TRYING: FallbackModel[] = [claude('failed', 1.6, 0, RATE_LIMITED), gpt('failed', 5, 0.0006, TIMED_OUT), gemini('trying', 0.3), grok('waiting')];

/** Answered by a fallback: the third model answered. */
export const FALLBACK: FallbackModel[] = [claude('failed', 1.6, 0, RATE_LIMITED), gpt('failed', 5, 0.0006, TIMED_OUT), gemini('answered', 1.9, 0.0021), grok('waiting')];

/** First model answered: the others were not needed. */
export const FIRST: FallbackModel[] = [claude('answered', 1.4, 0.0031), gpt('waiting'), gemini('waiting'), grok('waiting')];

/** No model answered. */
export const NONE: FallbackModel[] = [
  claude('failed', 1.6, 0, RATE_LIMITED),
  gpt('failed', 5, 0.0006, TIMED_OUT),
  gemini('failed', 0.8, 0, 'Server error · 503'),
  grok('failed', 0.4, 0, RATE_LIMITED),
];
