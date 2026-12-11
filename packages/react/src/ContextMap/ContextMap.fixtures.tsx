import { RiClaudeFill, RiOpenaiFill } from '@remixicon/react';
import type { ContextMapAgent, ContextPart } from './ContextMap';

// The window drawn in Figma (Context Map, 6391:5931): an agent fixing checkout, 200k tokens. Each state is one moment
// of it. The Angular stories use the same, with icons by name.

export const AGENTS: ContextMapAgent[] = [
  { id: 'fixer', name: 'Checkout fixer', icon: <RiClaudeFill /> },
  { id: 'reviewer', name: 'Code reviewer', icon: <RiOpenaiFill /> },
];

export const WINDOW = 200000;

const receipt = (note?: string): ContextPart => ({
  id: 'receipt',
  name: 'receipt.tsx',
  kind: 'file',
  tokens: 23800,
  note,
  details: [
    { label: 'Read', value: '3 times, last at 14:02' },
    { label: 'Why', value: 'Renders the seat prices' },
  ],
});
const payment: ContextPart = { id: 'payment', name: 'payment.ts', kind: 'file', tokens: 17600, details: [{ label: 'Read', value: 'Once, at 13:48' }] };
const files: ContextPart[] = [
  { id: 'stripe', name: 'stripe.ts', kind: 'file', tokens: 11800 },
  { id: 'checkout', name: 'checkout.ts', kind: 'file', tokens: 8200 },
];
const runs: ContextPart[] = [
  { id: 'run', name: 'Test run', kind: 'result', tokens: 22400, details: [{ label: 'Ran', value: 'pnpm test checkout, 13:51' }] },
  { id: 'run-20', name: 'Test run 20×', kind: 'result', tokens: 21200 },
  { id: 'search', name: 'Search results', kind: 'result', tokens: 15600 },
];
const instructions: ContextPart[] = [
  { id: 'tools', name: 'Tool definitions', kind: 'tools', tokens: 14800, group: 'context', details: [{ label: 'Tools', value: '12, from 3 servers' }] },
  { id: 'system', name: 'System prompt', kind: 'instructions', tokens: 6200, group: 'context' },
  { id: 'memory', name: 'Memory', kind: 'instructions', tokens: 4000, group: 'context' },
];

/** Filling: 182k of 200k. */
export const FILLING: ContextPart[] = [
  receipt('read 3×'),
  payment,
  ...files,
  ...runs,
  { id: 'chat', name: 'Chat', kind: 'chat', tokens: 36500, note: '14 turns', group: 'context' },
  ...instructions,
];

/** Near the limit: 194k, one more test run and four more turns. */
export const NEAR_LIMIT: ContextPart[] = [
  ...runs,
  { id: 'run-21', name: 'Test run 21×', kind: 'result', tokens: 6300 },
  receipt('read 3×'),
  payment,
  ...files,
  { id: 'chat', name: 'Chat', kind: 'chat', tokens: 42100, note: '18 turns', group: 'context' },
  ...instructions,
];

/** Compacted: 18 turns and 3 test runs became one summary. */
export const COMPACTED: ContextPart[] = [
  receipt(),
  payment,
  ...instructions,
  { id: 'chat', name: 'Chat', kind: 'chat', tokens: 8200, note: '2 turns', group: 'context' },
  { id: 'summary', name: 'Summary', kind: 'chat', tokens: 6400, note: '18 turns', group: 'context' },
  { id: 'run-22', name: 'Test run 22×', kind: 'result', tokens: 11000, group: 'context' },
];

export const COMPACTED_NOTE = 'Compacted at 14:20: 18 turns and 3 test runs became one summary. 194k → 96k.';
