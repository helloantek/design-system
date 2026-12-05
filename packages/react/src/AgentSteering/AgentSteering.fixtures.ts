import type { AgentSteeringNote, AgentSteeringStep } from './AgentSteering';

// The run drawn in Figma (Agent Steering, 6155:3326), shared by the stories and the visual check.

export const TITLE = 'Update the pricing page';
export const NOTE = 'Use the 2026 prices from the finance sheet, not the old ones';

const READ: AgentSteeringStep = { id: 'read', label: 'Read the current pricing page', status: 'done', time: '6s' };
const DRAFT: AgentSteeringStep = { id: 'draft', label: 'Draft the new plan table', status: 'pending' };
const FAQ: AgentSteeringStep = { id: 'faq', label: 'Update the FAQ', status: 'pending' };
const MOBILE: AgentSteeringStep = { id: 'mobile', label: 'Check the page on mobile', status: 'pending' };
const PR: AgentSteeringStep = { id: 'pr', label: 'Open a pull request', status: 'pending' };

/** Writing a note, and Queued: step 2 at work. */
export const DRAFTING = (time: string): AgentSteeringStep[] => [READ, { ...DRAFT, status: 'running', activity: 'Drafting', time }, FAQ, MOBILE, PR];
export const QUEUED: AgentSteeringNote[] = [{ id: 'prices', text: NOTE }];

/** Picked up: the note became part of step 3. */
export const PICKED_UP: AgentSteeringStep[] = [
  READ,
  { ...DRAFT, status: 'done', time: '1:02' },
  { ...FAQ, status: 'running', activity: 'Editing', time: '0:12', note: { text: 'use the 2026 prices from the finance sheet', state: 'picked-up' } },
  MOBILE,
  PR,
];

/** Interrupted: step 2 stopped, the note runs first. */
export const INTERRUPTED: AgentSteeringStep[] = [
  READ,
  { ...DRAFT, status: 'stopped', activity: 'Stopped', time: '0:52' },
  { id: 'note', label: 'Use the 2026 prices from the finance sheet', status: 'running', activity: 'Replanning', time: '0:03', description: 'Your note, sent as an interrupt' },
  FAQ,
  PR,
];

/** Paused at step 2. */
export const PAUSED: AgentSteeringStep[] = [READ, { ...DRAFT, status: 'paused', activity: 'Paused' }, FAQ, MOBILE, PR];

/** Done: every step with its time, the note with the step that used it. */
export const DONE: AgentSteeringStep[] = [
  READ,
  { ...DRAFT, status: 'done', time: '1:02' },
  { ...FAQ, status: 'done', time: '48s', note: { text: '2026 prices', state: 'used' } },
  { ...MOBILE, status: 'done', time: '1:30' },
  { ...PR, status: 'done', time: '9s' },
];
