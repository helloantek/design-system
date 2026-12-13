import { RiDatabase2Line, RiGithubFill, RiListUnordered, RiSlackFill } from '@remixicon/react';
import type { RecapItem } from './AgentRecap';

// The night drawn in Figma (Agent Recap, 6402:6436): 6:40 PM to 8:10 AM. Each state is one moment of it. The
// Angular stories use the same, with icons by name.

export const SINCE = '6:40 PM';
export const SPAN = 810;
export const AXIS = ['6:40 PM', '12:00 AM', '8:10 AM'];

const REFUND: RecapItem = {
  id: 'refund',
  title: 'Refund $240 to Acme Corp',
  icon: <RiSlackFill />,
  detail: 'Over the $200 auto-approve limit',
  time: '2:14 AM',
  at: 454,
  size: 0.63,
  status: 'needs',
  summary: 'A refund of $240 to Acme Corp waits for you: it is over the $200 auto-approve limit.',
  actions: ['Review', 'Approve'],
};

const DONE: RecapItem[] = [
  { id: 'tickets', title: 'Answered 38 tickets', icon: <RiSlackFill />, detail: 'First reply in 2 min', time: '7:05 PM', at: 25, size: 0.93, status: 'done', actions: ['Undo'] },
  { id: 'prs', title: 'Closed 6 stale PRs', icon: <RiGithubFill />, detail: 'No activity for 90 days', time: '8:10 PM', at: 90, size: 0.68, status: 'done', actions: ['Undo'] },
  { id: 'issues', title: 'Triaged 17 new issues', icon: <RiListUnordered />, detail: '4 marked urgent', time: '10:30 PM', at: 230, size: 0.78, status: 'done', actions: ['Undo'] },
];

const OTHERS: RecapItem[] = [
  {
    id: 'merge',
    title: 'Merge the checkout fix',
    icon: <RiGithubFill />,
    detail: 'All 212 tests green, needs a reviewer',
    time: '4:37 AM',
    at: 597,
    size: 0.58,
    status: 'needs',
    summary: 'The checkout fix passes all 212 tests and needs a reviewer.',
    actions: ['Review', 'Merge'],
  },
  {
    id: 'sync',
    title: 'Contact sync to the CRM',
    icon: <RiDatabase2Line />,
    detail: 'Token expired after 1,204 contacts',
    time: '3:02 AM',
    at: 502,
    size: 0.7,
    status: 'failed',
    summary: 'Contact sync to the CRM stopped: the token expired after 1,204 of 3,310 contacts.',
    actions: ['Retry'],
  },
];

/** The night: two things need you, one failed, three are done. */
export const NIGHT: RecapItem[] = [REFUND, ...OTHERS, ...DONE];

/** After approving the refund: it moves to done, on top. */
export const ACTED: RecapItem[] = [...OTHERS, { ...REFUND, status: 'done', acted: 'Approved', actions: ['Undo'] }, ...DONE];

/** A quiet night: two scheduled runs, both done. */
export const QUIET_NIGHT: RecapItem[] = [
  { id: 'backup', title: 'Nightly backup', time: '9:00 PM', at: 140, size: 0.39, status: 'done' },
  { id: 'report', title: 'Morning report', time: '5:00 AM', at: 620, size: 0.34, status: 'done' },
];

export const QUIET = 'A quiet night: 2 scheduled runs, both done. Nothing needs you.';
