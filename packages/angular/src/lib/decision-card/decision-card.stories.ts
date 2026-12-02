import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsDecisionCard, type DecisionAnswer, type DecisionOption } from './decision-card';
import { DsAIChatComposer, DsComposerLeading, DsComposerModel } from '../ai-chat-composer/ai-chat-composer';
import { DsButton } from '../button/button';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import { riAddLineIcon, riArrowDownSLineTrail, riSparkling2FillHidden } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6111-1606';

const meta = {
  title: 'Patterns/Decision Card',
  decorators: [moduleMetadata({ imports: [DsDecisionCard, DsAIChatComposer, DsComposerLeading, DsComposerModel, DsButton, DsIcon, DsTrailingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Decision Card** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsDecisionCard>\` with the same markup and \`ds-decision\` classes as the React DecisionCard. Numbered \`options\` with one \`recommended\` (Approve / Decline for an approval, with \`details\`), preview \`tiles\` for a pick, and a last row for your own words. A click or the answer's number answers (\`(answer)\`); in the last row Enter or Send does. Several questions share one card with a pager (\`page\`, \`pageCount\`, \`(pageChange)\`); Later (\`laterable\`, \`(later)\`) folds it to one line (\`folded\`, Answer emits \`(open)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(480px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'width: min(480px, -32px + 100vw); display: grid; gap: 8px;';
const plans: DecisionOption[] = [
  { label: 'Starter', description: 'Free, up to 3 people' },
  { label: 'Team', description: '€12 per person a month, with SSO', recommended: true },
  { label: 'Enterprise', description: 'Talk to sales first' },
];
const questions = [
  { context: 'Onboarding', question: 'Which plan should the new team start on?', options: plans },
  { context: 'Onboarding', question: 'Who should own billing?', options: [{ label: 'Ana Silva', recommended: true }, { label: 'Jonas Weber' }] as DecisionOption[] },
];

// The composer the card sits above, as in Figma.
const composer = `<div dsAIChatComposer placeholder="Ask about anything…">
  <button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add files or tools">${riAddLineIcon}</button>
  <button dsButton dsComposerModel variant="ghost" size="sm">Opus 5.5 High${riArrowDownSLineTrail}</button>
</div>`;
const above = (card: string) => `<div style="${WIDTH}">${card}${composer}</div>`;
const describe = (a: DecisionAnswer, options: DecisionOption[]) => ('text' in a ? `“${a.text}”` : options[a.index].label);
const weekly = {
  details: [
    ['To', 'Dana Reyes, Northwind'],
    ['Subject', 'Week 45: ingest is live, dashboard in review'],
    ['Body', 'Ingest runs on staging and took Tuesday’s spike without losing a row.'],
  ] as [string, string][],
  options: [{ label: 'Approve', recommended: true }, { label: 'Decline' }] as DecisionOption[],
};
const headers = [{ label: 'Photo, team at work' }, { label: 'Product screenshot', recommended: true }, { label: 'Illustration' }];

export const Playground: StoryObj<{ kind: 'options' | 'approval' | 'pick'; pager: boolean; other: boolean }> = {
  args: { kind: 'options', pager: true, other: true },
  argTypes: {
    kind: { name: 'Kind', control: 'inline-radio', options: ['options', 'approval', 'pick'] },
    pager: { name: 'Pager (2 questions)' },
    other: { name: 'Your own words' },
  },
  render: ({ kind, pager, other }) => ({
    props: {
      card:
        kind === 'approval'
          ? { context: 'Weekly update', question: 'Send the weekly update to Northwind?', ...weekly, tiles: [], otherPlaceholder: 'Something else…' }
          : kind === 'pick'
            ? { context: 'Launch post', question: 'Which header image for the launch post?', details: [], options: [], tiles: headers, otherPlaceholder: 'Describe another one…' }
            : { context: 'Onboarding', question: 'Which plan should the new team start on?', details: [], options: plans, tiles: [], otherPlaceholder: 'Something else…' },
      other,
      pageCount: pager ? 2 : 1,
      answer: signal<string | null>(null),
      json: JSON.stringify,
    },
    template: above(`<section dsDecisionCard [context]="card.context" [question]="card.question" [details]="card.details" [options]="card.options" [tiles]="card.tiles"
        [otherPlaceholder]="card.otherPlaceholder" [allowOther]="other" [page]="1" [pageCount]="pageCount" laterable (answer)="answer.set(json($event))"></section>
      @if (answer()) {
        <p style="margin: 0px; color: var(--ds-muted-foreground);">onAnswer {{ answer() }}</p>
      }`),
  }),
};

/** Figma "An approval": what goes out, then 1 Approve · 2 Decline · 3 your own words. Answering hands back to the agent. */
export const Approval: StoryObj = {
  render: () => ({
    props: {
      ...weekly,
      reply: signal<string | null>(null),
      say: (a: DecisionAnswer) => ('text' in a ? `Got it – ${a.text}` : a.index === 0 ? 'Approved – sending the weekly update now.' : 'Declined – I won’t send it.'),
    },
    template: above(`@if (reply()) {
        <p role="status" style="display: flex; align-items: center; gap: 8px; margin: 0px; color: var(--ds-muted-foreground);">${riSparkling2FillHidden.replace('width="24" height="24"', 'width="14" height="14"')} {{ reply() }}</p>
      } @else {
        <section dsDecisionCard context="Weekly update" question="Send the weekly update to Northwind?" [details]="details" [options]="options" [page]="1" [pageCount]="2"
          laterable (answer)="reply.set(say($event))"></section>
      }`),
  }),
};

/** Figma "Options": numbered, one Recommended; two questions share the card, Later folds it, Answer opens it again. */
export const Options: StoryObj = {
  render: () => ({
    props: { questions, page: 1, folded: false, answers: [] as string[], describe },
    template: above(`@for (q of [questions[page - 1]]; track page) {
        <section dsDecisionCard [context]="q.context" [question]="q.question" [options]="q.options" [page]="page" [pageCount]="questions.length"
          (pageChange)="page = $event" [folded]="folded" laterable (later)="folded = true" (open)="folded = false"
          (answer)="answers = answers.concat(describe($event, q.options))"></section>
      }
      @if (answers.length > 0) {
        <p style="margin: 0px; color: var(--ds-muted-foreground);">Answered: {{ answers.join(', ') }}</p>
      }`),
  }),
};

/** Figma "A pick": preview tiles with their numbers, and a last row to describe another one. */
export const Pick: StoryObj = {
  render: () => ({
    props: { headers },
    template: above(`<section dsDecisionCard context="Launch post" question="Which header image for the launch post?" [tiles]="headers" otherPlaceholder="Describe another one…" laterable></section>`),
  }),
};

/** Figma "Later": one line above the composer until you answer. */
export const Later: StoryObj = {
  render: () => ({
    template: above(`<section dsDecisionCard folded question="Which plan should the new team start on?" [pageCount]="2"></section>`),
  }),
};

/** The card on its own (no composer): two questions with the pager, numbers answer, Later folds it and Answer opens it. */
export const Questions: StoryObj = {
  render: () => ({
    props: {
      questions,
      page: 1,
      folded: false,
      answer: '',
      describe: (a: DecisionAnswer, options: DecisionOption[]) => ('text' in a ? `“${a.text}”` : options[a.index].label),
    },
    template: `<div style="${WIDTH}">
      @for (q of [questions[page - 1]]; track page) {
        <section dsDecisionCard [context]="q.context" [question]="q.question" [options]="q.options" [page]="page" [pageCount]="questions.length"
          (pageChange)="page = $event" [folded]="folded" laterable (later)="folded = true" (open)="folded = false"
          (answer)="answer = describe($event, q.options)"></section>
      }
      <p role="status" style="margin: 0px; color: var(--ds-muted-foreground);">{{ answer ? 'Answered: ' + answer : '' }}</p>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], plans, tiles: [{ label: 'Photo' }, { label: 'Screenshot', recommended: true }, { label: 'Illustration' }] },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; align-content: start;">
          <section dsDecisionCard context="Onboarding" [question]="'Which plan should the new team start on? (' + scheme + ')'" [options]="plans" [page]="1" [pageCount]="2" laterable></section>
          <section dsDecisionCard context="Launch post" [question]="'Which header image? (' + scheme + ')'" [tiles]="tiles"></section>
          <section dsDecisionCard folded [question]="'Which plan should the new team start on? (' + scheme + ')'" [pageCount]="2"></section>
        </div>
      }
    </div>`,
  }),
};
