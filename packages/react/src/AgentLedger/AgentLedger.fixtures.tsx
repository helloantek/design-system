import { RiArrowGoBackLine, RiBankCardLine, RiDatabase2Line, RiGithubFill, RiMailLine, RiNotionFill, RiSlackFill } from '@remixicon/react';
import type { LedgerChange } from './AgentLedger';

// The ledger drawn in Figma (Agent Ledger, 6400:6355): a launch agent's changes for a new price. Each state is one
// moment of it. The Angular stories use the same, with icons by name.

export const AGENT = 'Launch agent';

export const CHANGES: LedgerChange[] = [
  { id: 'email', action: 'Sent email', target: '3,812 customers', icon: <RiMailLine />, detail: 'New price and the code LAUNCH20', time: 'now', source: 'Mailchimp', final: true },
  { id: 'slack', action: 'Posted in #launch', target: 'New pricing is live', icon: <RiSlackFill />, detail: 'With a link to the pricing page', time: '1m ago', source: 'Slack' },
  { id: 'deals', action: 'Updated 212 deals', target: 'Renewals in Q4', icon: <RiDatabase2Line />, before: '$29 per seat', after: '$34 per seat', time: '2m ago', source: 'CRM' },
  { id: 'page', action: 'Updated page', target: 'Pricing FAQ', icon: <RiNotionFill />, before: '3 answers', after: '3 answers rewritten', time: '2m ago', source: 'Notion' },
  { id: 'coupon', action: 'Created coupon', target: 'LAUNCH20', icon: <RiBankCardLine />, detail: '20% off the first year · ends in 7 days', time: '3m ago', source: 'Stripe' },
  {
    id: 'price',
    action: 'Changed price',
    target: 'Pro plan',
    icon: <RiBankCardLine />,
    before: '$29 / month',
    after: '$34 / month',
    time: '3m ago',
    source: 'Stripe',
    also: ['deals'],
    alsoText: '212 deals go back to $29 per seat.',
    cannot: ['email'],
    cannotText: 'the email to 3,812 customers already went out with $34.',
  },
  { id: 'pr', action: 'Merged PR #482', target: 'Pricing page v2', icon: <RiGithubFill />, before: 'pricing-v2', after: 'main', time: '4m ago', source: 'GitHub' },
];

/** After undoing the price change: the change and the 212 deals are undone, and the undo is a change of its own. */
export const UNDONE: LedgerChange[] = [
  { id: 'undid', action: 'Undid', target: 'Changed price', icon: <RiArrowGoBackLine />, detail: 'Pro plan is $29 / month again; 212 deals back to $29 per seat', time: 'now', source: 'you', final: true },
  ...CHANGES.map((change) => (change.id === 'price' || change.id === 'deals' ? { ...change, undone: true } : change)),
];

export const NOTICE = { text: "The price change and the 212 deals are undone. The email can't be taken back: the agent drafts a correction for you.", action: 'See draft' };
