import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAgentSteering, type AgentSteeringNote, type AgentSteeringStep } from './agent-steering';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6155-3326';

const meta = {
  title: 'Patterns/Agent Steering',
  decorators: [moduleMetadata({ imports: [DsAgentSteering] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Steering** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentSteering>\` with the same markup and \`ds-agent-steering\` classes as the React AgentSteering. The note (\`[(note)]\`) goes out with Queue for next step (Enter, \`(queue)\`) or Interrupt now (Ctrl+Enter, \`(interrupt)\`); queued notes (\`queued\`) emit \`(sendNow)\` and \`(remove)\` with their id; the header emits \`(pause)\`, \`(resume)\` and \`(doneActionClick)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(440px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(440px, -32px + 100vw);"';

// The run drawn in Figma (Agent Steering, 6155:3326); the React stories' fixtures.
const TITLE = 'Update the pricing page';
const NOTE = 'Use the 2026 prices from the finance sheet, not the old ones';
const READ: AgentSteeringStep = { id: 'read', label: 'Read the current pricing page', status: 'done', time: '6s' };
const DRAFT: AgentSteeringStep = { id: 'draft', label: 'Draft the new plan table', status: 'pending' };
const FAQ: AgentSteeringStep = { id: 'faq', label: 'Update the FAQ', status: 'pending' };
const MOBILE: AgentSteeringStep = { id: 'mobile', label: 'Check the page on mobile', status: 'pending' };
const PR: AgentSteeringStep = { id: 'pr', label: 'Open a pull request', status: 'pending' };
const DRAFTING = (time: string): AgentSteeringStep[] => [READ, { ...DRAFT, status: 'running', activity: 'Drafting', time }, FAQ, MOBILE, PR];
const QUEUED: AgentSteeringNote[] = [{ id: 'prices', text: NOTE }];
const PICKED_UP: AgentSteeringStep[] = [
  READ,
  { ...DRAFT, status: 'done', time: '1:02' },
  { ...FAQ, status: 'running', activity: 'Editing', time: '0:12', note: { text: 'use the 2026 prices from the finance sheet', state: 'picked-up' } },
  MOBILE,
  PR,
];
const INTERRUPTED: AgentSteeringStep[] = [
  READ,
  { ...DRAFT, status: 'stopped', activity: 'Stopped', time: '0:52' },
  { id: 'note', label: 'Use the 2026 prices from the finance sheet', status: 'running', activity: 'Replanning', time: '0:03', description: 'Your note, sent as an interrupt' },
  FAQ,
  PR,
];
const PAUSED: AgentSteeringStep[] = [READ, { ...DRAFT, status: 'paused', activity: 'Paused' }, FAQ, MOBILE, PR];
const DONE: AgentSteeringStep[] = [
  READ,
  { ...DRAFT, status: 'done', time: '1:02' },
  { ...FAQ, status: 'done', time: '48s', note: { text: '2026 prices', state: 'used' } },
  { ...MOBILE, status: 'done', time: '1:30' },
  { ...PR, status: 'done', time: '9s' },
];

/** Writing a note: queue it for the next step, or interrupt now. */
export const Writing: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: DRAFTING('0:41'), note: NOTE },
    template: `<section dsAgentSteering ${WIDTH} [title]="title" meta="Sonnet · step 2 of 5" statusText="Running · 1:24" [steps]="steps" [note]="note"></section>`,
  }),
};

/** Queued: the note waits under the step it will join. */
export const Queued: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: DRAFTING('0:48'), queued: QUEUED },
    template: `<section dsAgentSteering ${WIDTH} [title]="title" meta="Sonnet · step 2 of 5" statusText="Running · 1:31" [steps]="steps" [queued]="queued"></section>`,
  }),
};

/** Picked up: the note becomes part of the step. */
export const PickedUp: StoryObj = {
  name: 'Picked up',
  render: () => ({
    props: { title: TITLE, steps: PICKED_UP },
    template: `<section dsAgentSteering ${WIDTH} [title]="title" meta="Sonnet · step 3 of 5" statusText="Running · 2:05" [steps]="steps"></section>`,
  }),
};

/** Interrupted: the step stops, your note runs first. */
export const Interrupted: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: INTERRUPTED },
    template: `<section dsAgentSteering ${WIDTH} [title]="title" meta="Sonnet · interrupted" status="replanning" [steps]="steps"></section>`,
  }),
};

/** Paused: notes still queue; Resume in the header. */
export const Paused: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: PAUSED },
    template: `<section dsAgentSteering ${WIDTH} [title]="title" meta="Sonnet · step 2 of 5" status="paused" statusText="Paused · 3:10" [steps]="steps"></section>`,
  }),
};

/** Done: no field; the notes it used stay with their steps. */
export const Done: StoryObj = {
  render: () => ({
    props: { title: TITLE, steps: DONE },
    template: `<section dsAgentSteering ${WIDTH} [title]="title" meta="Sonnet · 5 steps · 4:12" status="done" [steps]="steps" doneAction="Open pull request"></section>`,
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], title: TITLE, drafting: DRAFTING('0:48'), queued: QUEUED, picked: PICKED_UP, paused: PAUSED, done: DONE },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(480px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsAgentSteering ${WIDTH} title="{{ title }} ({{ scheme }})" meta="Sonnet · step 2 of 5" statusText="Running · 1:31" [steps]="drafting" [queued]="queued"></section>
          <section dsAgentSteering ${WIDTH} title="{{ title }} ({{ scheme }}, picked up)" meta="Sonnet · step 3 of 5" statusText="Running · 2:05" [steps]="picked"></section>
          <section dsAgentSteering ${WIDTH} title="{{ title }} ({{ scheme }}, paused)" meta="Sonnet · step 2 of 5" status="paused" statusText="Paused · 3:10" [steps]="paused"></section>
          <section dsAgentSteering ${WIDTH} title="{{ title }} ({{ scheme }}, done)" meta="Sonnet · 5 steps · 4:12" status="done" [steps]="done" doneAction="Open pull request"></section>
        </div>
      }
    </div>`,
  }),
};
