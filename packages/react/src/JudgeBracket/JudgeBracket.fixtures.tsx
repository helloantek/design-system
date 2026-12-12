import { RiClaudeFill, RiGeminiFill, RiOpenaiFill, RiRobotLine } from '@remixicon/react';
import type { JudgeAnswer, JudgeMatch } from './JudgeBracket';

// The bracket drawn in Figma (Judge Bracket, 6395:6030): eight fixes for double charges on retry, judged by Opus 5.5.
// Each state is one moment of it. The Angular stories use the same, with icons by name.

export const TASK = 'Fix: customers charged twice on retry';
export const JUDGE = 'Opus 5.5';

const IDEMPOTENCY: JudgeAnswer = {
  id: 'idempotency',
  name: 'Idempotency key',
  icon: <RiClaudeFill />,
  model: 'Opus 5.5',
  added: 31,
  removed: 6,
  passed: 42,
  total: 42,
  summary: 'Sends an idempotency key with every charge, built from the order id and attempt.',
  code: 'key: `order_${id}`',
};

export const ANSWERS: JudgeAnswer[] = [
  IDEMPOTENCY,
  {
    id: 'retry-guard',
    name: 'Retry guard',
    icon: <RiOpenaiFill />,
    model: 'GPT-6 Sol',
    added: 12,
    removed: 2,
    passed: 40,
    total: 42,
    summary: 'Waits 2 seconds before a retry and skips it if the first charge is still pending.',
  },
  { id: 'row-lock', name: 'Row lock', icon: <RiGeminiFill />, model: 'Gemini 3.8 Pro', added: 18, removed: 4, passed: 41, total: 42, summary: 'Locks the order row while a charge is in flight.' },
  { id: 'no-retries', name: 'No retries', icon: <RiRobotLine />, model: 'Grok 4', added: 2, removed: 14, passed: 36, total: 42, summary: 'Turns retries off.' },
  {
    id: 'webhook-dedupe',
    name: 'Webhook dedupe',
    icon: <RiClaudeFill />,
    model: 'Sonnet 5.5',
    added: 24,
    removed: 3,
    passed: 42,
    total: 42,
    summary: "Stores every Stripe event id it handled and ignores repeats, so a replayed webhook can't fulfil an order twice.",
    code: 'if (await seen(event.id)) return 200',
  },
  { id: 'state-machine', name: 'State machine', icon: <RiOpenaiFill />, model: 'GPT-6 Sol', added: 96, removed: 40, passed: 39, total: 42, summary: 'Moves each order through explicit payment states.' },
  { id: 'button-debounce', name: 'Button debounce', icon: <RiGeminiFill />, model: 'Gemini 3.8 Pro', added: 6, removed: 1, passed: 30, total: 42, summary: 'Disables the pay button after the first click.' },
  {
    id: 'refund-later',
    name: 'Refund later',
    icon: <RiRobotLine />,
    model: 'Grok 4',
    added: 38,
    removed: 0,
    passed: 42,
    total: 42,
    summary: 'A nightly job finds double charges and refunds the second one. Customers still see two charges until morning.',
  },
];

const QUARTERFINALS: JudgeMatch[] = [
  {
    status: 'done',
    winner: 'idempotency',
    scores: [9.1, 6.2],
    why: "Idempotency key fixes the cause: the same retry can't create a second charge. Retry guard only slows retries down, so a double click still charges twice.",
  },
  { status: 'done', winner: 'row-lock', scores: [8.3, 4.1] },
  { status: 'done', winner: 'webhook-dedupe', scores: [8.7, 7.2] },
  { status: 'done', winner: 'refund-later', scores: [3.8, 5.1] },
];
const SEMIFINAL_1: JudgeMatch = { status: 'done', winner: 'idempotency', scores: [9.2, 8.0] };
const SEMIFINAL_2: JudgeMatch = { status: 'done', winner: 'webhook-dedupe', scores: [8.9, 5.0] };

/** Judging: the second semifinal is being judged. */
export const JUDGING: JudgeMatch[] = [...QUARTERFINALS, SEMIFINAL_1, { status: 'judging' }, { status: 'waiting' }];

/** A winner: the final is done. */
export const WINNER: JudgeMatch[] = [...QUARTERFINALS, SEMIFINAL_1, SEMIFINAL_2, { status: 'done', winner: 'idempotency', scores: [9.4, 8.6] }];

/** Too close to call: the judge can't separate the final. */
export const TOO_CLOSE: JudgeMatch[] = [...QUARTERFINALS, SEMIFINAL_1, SEMIFINAL_2, { status: 'tie', scores: [9.0, 8.9] }];

/** In the final, the two answers read differently. */
export const FINAL_ANSWERS: JudgeAnswer[] = ANSWERS.map((answer) =>
  answer.id === 'idempotency'
    ? { ...answer, summary: 'Fixes the charge itself: a retried charge with the same key is ignored by Stripe.', code: undefined }
    : answer.id === 'webhook-dedupe'
      ? { ...answer, summary: "Fixes the fulfilment: a replayed webhook can't ship an order twice.", code: undefined }
      : answer,
);
