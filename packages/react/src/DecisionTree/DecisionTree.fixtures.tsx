import { RiBankCardLine, RiMailLine, RiOpenaiFill, RiSlackFill } from '@remixicon/react';
import type { DecisionTreeOption, DecisionTreeQuestion } from './DecisionTree';

// The decision drawn in Figma (Decision Tree, 6399:6355): a sales agent asking how to answer a customer who wants 25%
// off. Each state is one moment of it. The Angular stories use the same, with icons by name.

export const QUESTION: DecisionTreeQuestion = {
  risk: 'Medium risk',
  agent: 'Sales agent',
  model: 'GPT-6 Sol',
  icon: <RiOpenaiFill />,
  ask: "Acme wants 25% off their $84k renewal or they'll switch. How should I respond?",
  context: "Renewal in 9 days · 212 seats · they asked twice on yesterday's call.",
};

export const OPTIONS: DecisionTreeOption[] = [
  {
    id: 'offer',
    title: 'Offer 15% instead',
    icon: <RiMailLine />,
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
    icon: <RiSlackFill />,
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
    icon: <RiBankCardLine />,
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

export const DRAFT = 'Offer 20% if they sign 3 years and move to annual billing.';
