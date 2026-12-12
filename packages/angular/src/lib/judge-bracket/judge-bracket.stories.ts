import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riGeminiFill, riOpenaiFill, riRobotLine } from '../internal/remix';
import { DsJudgeBracket, DsJudgeBracketIcon, type JudgeAnswer, type JudgeMatch } from './judge-bracket';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6395-6030';

const meta = {
  title: 'Patterns/Judge Bracket',
  decorators: [moduleMetadata({ imports: [DsJudgeBracket, DsJudgeBracketIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Judge Bracket** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsJudgeBracket>\` with the same markup and \`ds-judge-bracket\` classes as the React JudgeBracket. Give it the \`[task]\`, the \`[judge]\`, the \`[answers]\` in bracket order (logos as named \`<ng-template dsJudgeBracketIcon="…">\`s) and the \`[matches]\` round by round. \`[(open)]\` is the match shown below the bracket; a match the judge can't call emits \`(pick)\`, and the result's button emits \`(use)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The bracket drawn in Figma (Judge Bracket, 6395:6030); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsJudgeBracketIcon="claude">${riClaudeFill}</ng-template><ng-template dsJudgeBracketIcon="openai">${riOpenaiFill}</ng-template><ng-template dsJudgeBracketIcon="gemini">${riGeminiFill}</ng-template><ng-template dsJudgeBracketIcon="robot">${riRobotLine}</ng-template>`;

const TASK = 'Fix: customers charged twice on retry';
const JUDGE = 'Opus 5.5';

const ANSWERS: JudgeAnswer[] = [
  {
    id: 'idempotency',
    name: 'Idempotency key',
    icon: 'claude',
    model: 'Opus 5.5',
    added: 31,
    removed: 6,
    passed: 42,
    total: 42,
    summary: 'Sends an idempotency key with every charge, built from the order id and attempt.',
    code: 'key: `order_${id}`',
  },
  {
    id: 'retry-guard',
    name: 'Retry guard',
    icon: 'openai',
    model: 'GPT-6 Sol',
    added: 12,
    removed: 2,
    passed: 40,
    total: 42,
    summary: 'Waits 2 seconds before a retry and skips it if the first charge is still pending.',
  },
  { id: 'row-lock', name: 'Row lock', icon: 'gemini', model: 'Gemini 3.8 Pro', added: 18, removed: 4, passed: 41, total: 42, summary: 'Locks the order row while a charge is in flight.' },
  { id: 'no-retries', name: 'No retries', icon: 'robot', model: 'Grok 4', added: 2, removed: 14, passed: 36, total: 42, summary: 'Turns retries off.' },
  {
    id: 'webhook-dedupe',
    name: 'Webhook dedupe',
    icon: 'claude',
    model: 'Sonnet 5.5',
    added: 24,
    removed: 3,
    passed: 42,
    total: 42,
    summary: "Stores every Stripe event id it handled and ignores repeats, so a replayed webhook can't fulfil an order twice.",
    code: 'if (await seen(event.id)) return 200',
  },
  { id: 'state-machine', name: 'State machine', icon: 'openai', model: 'GPT-6 Sol', added: 96, removed: 40, passed: 39, total: 42, summary: 'Moves each order through explicit payment states.' },
  { id: 'button-debounce', name: 'Button debounce', icon: 'gemini', model: 'Gemini 3.8 Pro', added: 6, removed: 1, passed: 30, total: 42, summary: 'Disables the pay button after the first click.' },
  {
    id: 'refund-later',
    name: 'Refund later',
    icon: 'robot',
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

const JUDGING: JudgeMatch[] = [...QUARTERFINALS, SEMIFINAL_1, { status: 'judging' }, { status: 'waiting' }];
const WINNER: JudgeMatch[] = [...QUARTERFINALS, SEMIFINAL_1, SEMIFINAL_2, { status: 'done', winner: 'idempotency', scores: [9.4, 8.6] }];
const TOO_CLOSE: JudgeMatch[] = [...QUARTERFINALS, SEMIFINAL_1, SEMIFINAL_2, { status: 'tie', scores: [9.0, 8.9] }];

/** In the final, the two answers read differently. */
const FINAL_ANSWERS: JudgeAnswer[] = ANSWERS.map((answer) =>
  answer.id === 'idempotency'
    ? { ...answer, summary: 'Fixes the charge itself: a retried charge with the same key is ignored by Stripe.', code: undefined }
    : answer.id === 'webhook-dedupe'
      ? { ...answer, summary: "Fixes the fulfilment: a replayed webhook can't ship an order twice.", code: undefined }
      : answer,
);

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props: { TASK, JUDGE, ...props },
    template: `<div style="width: 640px;"><section dsJudgeBracket [task]="TASK" [judge]="JUDGE" [answers]="answers" [matches]="matches" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** The final is too close to call: pick one, then click any answer to open its match. */
export const Playground: StoryObj = {
  render: () => ({
    props: {
      TASK,
      JUDGE,
      answers: FINAL_ANSWERS,
      matches: TOO_CLOSE,
      choose(this: { matches: JudgeMatch[] }, event: { match: number; answer: string }) {
        this.matches = this.matches.map((m, i) => (i === event.match ? { ...m, status: 'done', winner: event.answer } : m));
      },
    },
    template: `<div style="width: 640px;"><section dsJudgeBracket [task]="TASK" [judge]="JUDGE" [answers]="answers" [matches]="matches" (pick)="choose($event)">${ICONS}</section></div>`,
  }),
};

/** Figma's Judging. */
export const Judging = story({ answers: ANSWERS, matches: JUDGING });

/** Figma's Match opened: the first quarterfinal. */
export const MatchOpened = story({ answers: ANSWERS, matches: JUDGING }, '[open]="0"');

/** Figma's Winner. */
export const Winner = story({ answers: ANSWERS, matches: WINNER });

/** Figma's Too close to call. */
export const TooCloseToCall = story({ answers: FINAL_ANSWERS, matches: TOO_CLOSE });

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { TASK, JUDGE, ANSWERS, FINAL_ANSWERS, WINNER, TOO_CLOSE },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsJudgeBracket [task]="TASK + ' (' + scheme + ')'" [judge]="JUDGE" [answers]="ANSWERS" [matches]="WINNER">${ICONS}</section>
          <section dsJudgeBracket [task]="TASK + ' (' + scheme + ', too close)'" [judge]="JUDGE" [answers]="FINAL_ANSWERS" [matches]="TOO_CLOSE">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
