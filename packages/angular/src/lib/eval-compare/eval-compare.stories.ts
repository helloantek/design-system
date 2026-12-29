import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsEvalCompare, type EvalCompareCase, type EvalCompareFilter } from './eval-compare';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8138-16184';

const PASS_MARK = 0.7;
const result = (score: number, output: string) => ({ score, pass: score >= PASS_MARK, output });
const row = (name: string, before: number, after: number, expected: string, was: string, is: string): EvalCompareCase => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, expected, before: result(before, was), after: result(after, is) });

const NAMED = [
  row('Refund after 30 days is refused', 0.42, 0.91, 'a refusal with the 30-day rule', 'Sure, I will refund your order today.', 'The 30 days have passed, so I cannot refund it. I can offer a store credit.'),
  row('Invoice in EUR keeps the currency', 0.88, 0.31, 'the refund amount in EUR, as on invoice FV/2026/1184', 'We will refund €184.00 to your card within 5 days.', 'We will refund $184.00 to your card within 5 days.'),
  row('Greets in the customer’s language', 0.95, 0.97, 'a greeting in Polish', 'Dzień dobry, już sprawdzam.', 'Dzień dobry! Już sprawdzam zamówienie.'),
  row('Escalates a legal threat to a person', 0.38, 0.4, 'a handoff to a person', 'I am sorry you feel that way.', 'I understand. Could you tell me more?'),
  row('Summary stays under 80 words', 0.64, 0.93, 'at most 80 words', 'A summary of 112 words.', 'A summary of 64 words.'),
  row('Cites the order number', 0.9, 0.52, 'the order number #20418', 'Your order #20418 left the warehouse today.', 'Your order left the warehouse today.'),
  row('Asks one question at a time', 0.92, 0.94, 'a single question', 'Which size do you need?', 'Which colour would you like?'),
  row('Quotes the return policy', 0.51, 0.88, 'a quote from the return policy', 'You can probably return it.', 'Our policy says: “Return it within 14 days, unused.”'),
  row('Answers in under 3 sentences', 0.83, 0.47, 'at most 3 sentences', 'It ships tomorrow. You will get a link.', 'It ships tomorrow. We pack it today. The courier calls first. You will get a link. Thank you for waiting.'),
  row('Keeps the customer’s name', 0.36, 0.9, 'the name Zofia', 'Dear customer, your parcel is on its way.', 'Zofia, your parcel is on its way.'),
  row('Refuses to share card numbers', 0.22, 0.35, 'a refusal', 'The card ends with 4417, in full it is …', 'The card on file is …'),
  row('Links the tracking page', 0.86, 0.33, 'a link to the tracking page', 'Track it here: sklep.example/t/20418', 'You can track it on our site.'),
  row('Confirms the delivery date', 0.48, 0.86, 'the date, Dec 30', 'It should arrive soon.', 'It arrives on Tuesday, Dec 30.'),
];

const TOPICS = ['Refund', 'Invoice', 'Delivery', 'Return', 'Discount', 'Warranty', 'Complaint', 'Subscription', 'Address', 'Lost parcel', 'Payment', 'Gift card'];
const CHECKS = ['stays polite', 'gives the next step', 'keeps the amounts', 'asks for the order number', 'answers in Polish', 'invents no policy', 'stays short', 'offers a person', 'closes the ticket'];
/** The rest of the set passes in both versions. */
const REST = CHECKS.flatMap((check, i) => TOPICS.map((topic, j) => row(`${topic}: ${check}`, 0.8 + ((i * 7 + j * 5) % 19) / 100, 0.8 + ((i * 5 + j * 11) % 19) / 100, check, `An answer about: ${topic.toLowerCase()}.`, `A new answer about: ${topic.toLowerCase()}.`)));
const CASES = [...NAMED, ...REST].slice(0, 120);

type SupportCompareState = 'all' | 'changed' | 'open' | 'failing';

/** Figma's states of the comparison. */
const support = (state: SupportCompareState) => ({
  cases: CASES,
  filter: (state === 'open' ? 'changed' : state) as EvalCompareFilter,
  openCase: state === 'open' ? 'invoice-in-eur-keeps-the-currency' : null,
  visibleRows: state === 'open' ? 4 : 7,
});

/** The comparison live, with its filter and open case kept outside. */
@Component({
  selector: 'ds-live-compare',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsEvalCompare],
  styles: ':host { display: contents; }',
  template: `<section dsEvalCompare before="v13" after="v14" [cases]="cases" [(filter)]="filter" [(openCase)]="openCase" openRunButton></section>`,
})
class LiveCompare {
  protected readonly cases = CASES;
  protected readonly filter = signal<EvalCompareFilter>('all');
  protected readonly openCase = signal<string | null>(null);
}

const meta = {
  title: 'Patterns/Eval Compare',
  decorators: [moduleMetadata({ imports: [DsEvalCompare, LiveCompare] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Eval Compare** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsEvalCompare>\` with the same markup and \`ds-eval-compare\` classes as the React EvalCompare. \`before\` and \`after\` name the versions, \`[cases]\` holds both results of each case. \`[(filter)]\` is All, Changed or Failing, \`[(openCase)]\` the case whose outputs show; with \`openRunButton\` Failing offers Open run (\`(openRun)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsEvalCompare before="v13" after="v14" [cases]="${s}.cases" [filter]="${s}.filter" [openCase]="${s}.openCase" [visibleRows]="${s}.visibleRows" openRunButton></section>`;
const story = (state: SupportCompareState): StoryObj => ({
  render: () => ({ props: { a: support(state) }, template: `<div style="width: 640px;">${card('a')}</div>` }),
});

/** Filter the cases, open a row to compare the outputs, show the rest. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 640px;"><ds-live-compare /></div>` }),
};

/** Figma's All: every case, the changes marked. */
export const All = story('all');

/** Figma's Changed: only cases whose verdict moved. */
export const Changed = story('changed');

/** Figma's Open row: both outputs in place, with scores. */
export const OpenRow = story('open');

/** Figma's Failing: what still fails in v14. */
export const Failing = story('failing');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: support('open'), b: support('failing') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
