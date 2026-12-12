import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riBankCardLine, riMailLine, riOpenaiFill, riSlackFill } from '../internal/remix';
import { DsDecisionTree, DsDecisionTreeIcon, type DecisionTreeOption, type DecisionTreeQuestion } from './decision-tree';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6399-6355';

const meta = {
  title: 'Patterns/Decision Tree',
  decorators: [moduleMetadata({ imports: [DsDecisionTree, DsDecisionTreeIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Decision Tree** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsDecisionTree>\` with the same markup and \`ds-decision-tree\` classes as the React DecisionTree. Give it the \`[question]\` and the \`[options]\` (icons as named \`<ng-template dsDecisionTreeIcon="…">\`s); \`[(choice)]\` is what the person chose and \`[(draft)]\` their own answer. It emits \`(send)\`, \`(escalate)\` and \`(next)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The decision drawn in Figma (Decision Tree, 6399:6355); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsDecisionTreeIcon="openai">${riOpenaiFill}</ng-template><ng-template dsDecisionTreeIcon="mail">${riMailLine}</ng-template><ng-template dsDecisionTreeIcon="slack">${riSlackFill}</ng-template><ng-template dsDecisionTreeIcon="card">${riBankCardLine}</ng-template>`;

const QUESTION: DecisionTreeQuestion = {
  risk: 'Medium risk',
  agent: 'Sales agent',
  model: 'GPT-6 Sol',
  icon: 'openai',
  ask: "Acme wants 25% off their $84k renewal or they'll switch. How should I respond?",
  context: "Renewal in 9 days · 212 seats · they asked twice on yesterday's call.",
};

const OPTIONS: DecisionTreeOption[] = [
  {
    id: 'offer',
    title: 'Offer 15% instead',
    icon: 'mail',
    pick: true,
    then: 'Tie it to a longer contract?',
    outcomes: [
      {
        id: 'two-years',
        title: 'Only with 2 years',
        detail: '$71.4k a year until 2028',
        pick: true,
        result: 'The agent offers 15% tied to a 2-year contract and drafts the email for you to check.',
      },
      { id: 'one-year', title: 'For one year', detail: '$71.4k, renews at full price', result: 'The agent offers 15% for one year and drafts the email for you to check.' },
    ],
  },
  {
    id: 'vp',
    title: 'Ask the VP',
    icon: 'slack',
    then: 'What should I send along?',
    outcomes: [
      { id: 'notes', title: 'The call notes', detail: "Summary of yesterday's call", result: 'The agent sends the VP the call notes on Slack.' },
      {
        id: 'margin',
        title: 'Usage and margin',
        detail: 'Margin drops to 41%',
        risk: 'Sharing margin needs finance to agree first.',
        escalate: 'Ask finance',
      },
    ],
  },
  {
    id: 'accept',
    title: 'Accept 25%',
    icon: 'card',
    outcomes: [
      {
        id: 'sign-off',
        title: 'Sign off on 25%',
        detail: '$63k a year, needs finance',
        risk: '$63k a year is below the floor of $68k. Finance has to sign this off before the agent replies.',
        escalate: 'Ask finance',
      },
    ],
  },
];

const DRAFT = 'Offer 20% if they sign 3 years and move to annual billing.';

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props: { question: QUESTION, options: OPTIONS, ...props },
    template: `<div style="width: 640px;"><section dsDecisionTree [question]="question" [options]="options" [index]="1" [count]="2" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Pick a branch or an outcome, go with the agent's pick, or write your own. */
export const Playground: StoryObj = {
  render: () => ({
    props: { question: QUESTION, options: OPTIONS, choice: null, reset(this: { choice: unknown }) { this.choice = null; } },
    template: `<div style="width: 640px;"><section dsDecisionTree [question]="question" [options]="options" [waiting]="2" [index]="1" [count]="2" [(choice)]="choice" (next)="reset()" (send)="reset()">${ICONS}</section></div>`,
  }),
};

/** Figma's Waiting for you. */
export const WaitingForYou = story({}, '[waiting]="2"');

/** Figma's Path chosen. */
export const PathChosen = story({ choice: { option: 'offer', outcome: 'two-years' } }, '[waiting]="1" [choice]="choice"');

/** Figma's Writing your own. */
export const WritingYourOwn = story({ choice: { option: 'other' }, draft: DRAFT }, '[waiting]="2" [choice]="choice" [draft]="draft"');

/** Figma's Risky outcome picked. */
export const RiskyOutcomePicked = story({ choice: { option: 'accept', outcome: 'sign-off' } }, '[waiting]="2" [choice]="choice"');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      OPTIONS,
      CHOSEN: { option: 'offer', outcome: 'two-years' },
      THEMED: Object.fromEntries(['light', 'dark'].map((scheme) => [scheme, [{ ...QUESTION, ask: `${QUESTION.ask} (${scheme})` }, { ...QUESTION, ask: `${QUESTION.ask} (${scheme}, chosen)` }]])),
    },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsDecisionTree [question]="THEMED[scheme][0]" [options]="OPTIONS" [waiting]="2" [index]="1" [count]="2">${ICONS}</section>
          <section dsDecisionTree [question]="THEMED[scheme][1]" [options]="OPTIONS" [waiting]="1" [index]="1" [count]="2" [choice]="CHOSEN">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
