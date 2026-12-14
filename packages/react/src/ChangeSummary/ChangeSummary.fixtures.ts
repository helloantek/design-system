import type { ChangeItem } from './ChangeSummary';

// The weeks drawn in Figma (Change Summary, 6457:7402). Figma writes out why for Support tickets only; the other rows'
// reasons are filled in so every row opens, as the open state draws them. The Angular stories use the same.

export const WEEK: ChangeItem[] = [
  { id: 'active', metric: 'Active users', text: 'Up 6.1% to 18.2K', direction: 'up', tone: 'good', why: ['Most of the new users came from the March newsletter (640 of 1,050).'] },
  { id: 'activation', metric: 'Activation', text: 'Climbed to 41%, up 3 pts', direction: 'up', tone: 'good', why: ['The shorter onboarding went live on Tuesday.'] },
  { id: 'churn', metric: 'Churn', text: 'Down to 2.1% from 2.6%', direction: 'down', tone: 'good', why: ['Fewer annual plans came up for renewal this week.'] },
  {
    id: 'tickets',
    metric: 'Support tickets',
    text: 'Up 14% to 312',
    direction: 'up',
    tone: 'bad',
    why: ['Most of the new tickets ask about the price change on the Pro plan (128 of 312).', 'Replies take 2h 10m on average, up from 1h 25m.'],
    action: 'Open the tickets',
  },
  { id: 'revenue', metric: 'Revenue', text: 'About the same at $57.6K', direction: 'flat', tone: 'same', why: ['New plans made up for the downgrades.'] },
];

/** Last week: little moved. */
export const QUIET: ChangeItem[] = [
  { id: 'active', metric: 'Active users', text: 'About the same at 17.9K', direction: 'flat', tone: 'same' },
  { id: 'churn', metric: 'Churn', text: 'Holding at 2.3%', direction: 'flat', tone: 'same' },
  { id: 'tickets', metric: 'Support tickets', text: 'Down 3% to 268', direction: 'down', tone: 'good' },
];

export const NOT_ENOUGH = { title: 'Not enough data yet', text: 'The first summary comes after a full week.' };
