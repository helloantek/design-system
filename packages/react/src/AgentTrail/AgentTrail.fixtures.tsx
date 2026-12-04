import type { AgentStep } from './AgentTrail';

// The runs drawn in Figma (Agent Trail, 6150:2956), shared by the stories and the visual check.

/** Working: step 3 of 5, its sub-steps and a live timer. */
export const WORKING: AgentStep[] = [
  { label: 'Found the order', status: 'done', time: '4s' },
  { label: 'Checked the refund policy', status: 'done', time: '6s' },
  {
    label: 'Issuing the refund',
    status: 'running',
    activity: 'Issuing',
    time: '0:12',
    substeps: [
      { label: 'Created the refund', detail: 're_1Q8x…' },
      { label: 'Waiting for the bank', status: 'running', time: '0:10' },
    ],
  },
  { label: 'Email Ana', status: 'pending', needsYou: true },
  { label: 'Close the ticket', status: 'pending' },
];

/** Needs you: the run waits at a step that asks for your OK. */
export const WAITING: AgentStep[] = [
  { label: '3 steps done', status: 'done', time: '0:24' },
  { label: 'Email Ana', status: 'waiting', description: 'Sends the refund confirmation to ana.silva@mail.pt. Nothing goes out until you say so.' },
  { label: 'Close the ticket', status: 'pending' },
];

/** Failed: what went wrong, and Retry from that step. */
export const FAILED: AgentStep[] = [
  { label: 'Found the order', status: 'done', time: '4s' },
  { label: 'Checked the refund policy', status: 'done', time: '6s' },
  { label: 'Issuing the refund', status: 'failed', time: '0:31', description: 'The bank declined the refund: the card has expired.' },
  { label: 'Email Ana', status: 'pending' },
  { label: 'Close the ticket', status: 'pending' },
];

/** Long run: 12 steps, the 9th at work. */
export const LONG: AgentStep[] = [
  { label: 'Read the migration plan', status: 'done', time: '3s' },
  { label: 'Checked the database version', status: 'done', time: '2s' },
  { label: 'Took a backup', status: 'done', time: '1:12' },
  { label: 'Created the new tables', status: 'done', time: '9s' },
  { label: 'Copied the customers table', status: 'done', time: '1:05' },
  { label: 'Copied the plans table', status: 'done', time: '12s' },
  { label: 'Copied the invoices table', status: 'done', time: '2:41' },
  { label: 'Checked the row counts', status: 'done', time: '18s' },
  { label: 'Switching reads to the new table', status: 'running', activity: 'Switching', time: '0:07' },
  { label: 'Drop the old table', status: 'pending', needsYou: true },
  { label: 'Update the runbook', status: 'pending' },
  { label: 'Tell the team', status: 'pending' },
];

/** Starting: no plan yet, only the first step. */
export const STARTING: AgentStep[] = [{ label: 'Reading the ticket', status: 'running', activity: 'Reading', time: '0:02' }];

/** Done: all five steps. */
export const DONE: AgentStep[] = [
  { label: 'Found the order', status: 'done', time: '4s' },
  { label: 'Checked the refund policy', status: 'done', time: '6s' },
  { label: 'Issued the refund', status: 'done', time: '0:58' },
  { label: 'Emailed Ana', status: 'done', time: '19s' },
  { label: 'Closed the ticket', status: 'done', time: '5s' },
];
