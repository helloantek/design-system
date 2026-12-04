import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsAgentTrail, type AgentStep } from './agent-trail';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6150-2956';

const meta = {
  title: 'Patterns/Agent Trail',
  decorators: [moduleMetadata({ imports: [DsAgentTrail] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Trail** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentTrail>\` with the same markup and \`ds-agent-trail\` classes as the React AgentTrail. A line joins the \`[steps]\` (\`label\`, \`status\`, \`activity\`, \`time\`, \`needsYou\`, \`description\`, \`substeps\`); a waiting step asks with Decline (Esc, \`(decline)\`) and its default button (Enter, \`(approve)\`, \`approveLabel\`), a failed one offers \`(retry)\` and \`(skip)\`. \`foldDone\` and \`foldAhead\` fold long runs; \`status="done"\` folds the trail into one line that opens back (\`[(open)]\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

// min(400px, calc(100vw - 32px)), written as the CSSOM serialises React's inline style.
const WIDTH = 'style="width: min(400px, -32px + 100vw);"';

const WORKING: AgentStep[] = [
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
const WAITING: AgentStep[] = [
  { label: '3 steps done', status: 'done', time: '0:24' },
  { label: 'Email Ana', status: 'waiting', description: 'Sends the refund confirmation to ana.silva@mail.pt. Nothing goes out until you say so.' },
  { label: 'Close the ticket', status: 'pending' },
];
const FAILED: AgentStep[] = [
  { label: 'Found the order', status: 'done', time: '4s' },
  { label: 'Checked the refund policy', status: 'done', time: '6s' },
  { label: 'Issuing the refund', status: 'failed', time: '0:31', description: 'The bank declined the refund: the card has expired.' },
  { label: 'Email Ana', status: 'pending' },
  { label: 'Close the ticket', status: 'pending' },
];
const LONG: AgentStep[] = [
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
const STARTING: AgentStep[] = [{ label: 'Reading the ticket', status: 'running', activity: 'Reading', time: '0:02' }];
const DONE: AgentStep[] = [
  { label: 'Found the order', status: 'done', time: '4s' },
  { label: 'Checked the refund policy', status: 'done', time: '6s' },
  { label: 'Issued the refund', status: 'done', time: '0:58' },
  { label: 'Emailed Ana', status: 'done', time: '19s' },
  { label: 'Closed the ticket', status: 'done', time: '5s' },
];

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** The React Playground's run: the timer counts, sub-steps go by, then it waits for you. */
class Run {
  readonly tick = signal(0);
  readonly answer = signal<'sent' | 'declined' | null>(null);
  readonly waiting = computed(() => this.tick() >= 8 && this.answer() === null);
  readonly steps = computed<AgentStep[]>(() => {
    const tick = this.tick();
    const answer = this.answer();
    const issuing = tick < 5;
    return [
      { label: 'Found the order', status: 'done', time: '4s' },
      { label: 'Checked the refund policy', status: 'done', time: '6s' },
      issuing
        ? {
            label: 'Issuing the refund',
            status: 'running',
            activity: 'Issuing',
            time: clock(tick + 7),
            substeps: [{ label: 'Created the refund', detail: 're_1Q8x…' }, { label: 'Waiting for the bank', status: 'running', time: clock(tick + 5) }],
          }
        : { label: 'Issued the refund', status: 'done', time: '12s' },
      answer === 'sent'
        ? { label: 'Emailed Ana', status: 'done', time: '1s' }
        : answer === 'declined'
          ? { label: 'Email Ana', status: 'failed', activity: 'Declined', description: 'You declined: no email went out.' }
          : this.waiting()
            ? { label: 'Email Ana', status: 'waiting', description: 'Sends the refund confirmation to ana.silva@mail.pt. Nothing goes out until you say so.' }
            : { label: 'Email Ana', status: issuing ? 'pending' : 'running', activity: 'Writing', needsYou: issuing, time: issuing ? undefined : clock(tick - 5) },
      answer === 'sent' && tick > 10
        ? { label: 'Closed the ticket', status: 'done', time: '2s' }
        : answer === 'sent'
          ? { label: 'Closing the ticket', status: 'running', activity: 'Closing', time: clock(tick - 8) }
          : { label: 'Close the ticket', status: 'pending' },
    ];
  });
  readonly allDone = computed(() => this.steps().every((s) => s.status === 'done'));
  readonly title = computed(() => (this.allDone() ? 'Refunded Ana Silva’s order' : 'Refund Ana Silva’s order'));
  readonly meta = computed(() => (this.allDone() ? '5 steps · 1:32' : `${this.steps().filter((s) => s.status === 'done').length + 1} / 5`));
  readonly status = computed(() => (this.allDone() ? 'done' : this.waiting() ? 'needs-you' : this.answer() === 'declined' ? 'failed' : 'working'));

  constructor() {
    const timer = setInterval(() => {
      if (this.waiting()) return;
      if (this.tick() > 12) return clearInterval(timer);
      this.tick.update((n) => n + 1);
    }, 1000);
  }
}

/** A run that plays itself: the timer counts, sub-steps go by, then it waits for you; Send email or Decline. */
export const Playground: StoryObj = {
  render: () => ({
    props: { run: new Run() },
    template: `<section dsAgentTrail ${WIDTH} [title]="run.title()" [meta]="run.meta()" [status]="run.status()" [steps]="run.steps()" approveLabel="Send email" (approve)="run.answer.set('sent')" (decline)="run.answer.set('declined')"></section>`,
  }),
};

/** Figma "Working": step 3 of 5, its sub-steps and a live timer. */
export const Working: StoryObj = {
  render: () => ({ props: { steps: WORKING }, template: `<section dsAgentTrail ${WIDTH} title="Refund Ana Silva’s order" meta="3 / 5" [steps]="steps"></section>` }),
};

/** Figma "Needs you": the run waits at a step that asks for your OK. Esc or Decline declines, Enter or Send email sends. */
export const NeedsYou: StoryObj = {
  render: () => {
    const answer = signal<'sent' | 'declined' | null>(null);
    const steps = computed<AgentStep[]>(() =>
      answer() === null
        ? WAITING
        : [
            WAITING[0],
            answer() === 'sent' ? { label: 'Emailed Ana', status: 'done', time: '1s' } : { label: 'Email Ana', status: 'failed', activity: 'Declined', description: 'You declined: no email went out.' },
            WAITING[2],
          ],
    );
    const status = computed(() => (answer() === null ? 'needs-you' : answer() === 'sent' ? 'working' : 'failed'));
    return {
      props: { answer, steps, status },
      template: `<section dsAgentTrail ${WIDTH} title="Refund Ana Silva’s order" [status]="status()" [steps]="steps()" approveLabel="Send email" (approve)="answer.set('sent')" (decline)="answer.set('declined')"></section>`,
    };
  },
};

/** Figma "Failed": what went wrong, and Retry from that step. */
export const Failed: StoryObj = {
  render: () => ({ props: { steps: FAILED }, template: `<section dsAgentTrail ${WIDTH} title="Refund Ana Silva’s order" status="failed" [steps]="steps"></section>` }),
};

/** Figma "Long run": done steps fold, so the current one stays in view; open the earlier ones. */
export const LongRun: StoryObj = {
  render: () => ({ props: { steps: LONG }, template: `<section dsAgentTrail ${WIDTH} title="Migrate the billing tables" meta="9 / 12" [steps]="steps" [foldDone]="2" [foldAhead]="1"></section>` }),
};

/** Figma "Starting": no plan yet, only the first step. */
export const Starting: StoryObj = {
  render: () => ({ props: { steps: STARTING }, template: `<section dsAgentTrail ${WIDTH} title="Refund Ana Silva’s order" meta="Planning…" [steps]="steps"></section>` }),
};

/** Figma "Done": folds to one line, opens back into the trail. */
export const Done: StoryObj = {
  render: () => ({ props: { steps: DONE }, template: `<section dsAgentTrail ${WIDTH} title="Refunded Ana Silva’s order" meta="5 steps · 1:32" status="done" [steps]="steps"></section>` }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], working: WORKING, failed: FAILED },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <section dsAgentTrail ${WIDTH} title="Refund Ana Silva’s order ({{ scheme }})" meta="3 / 5" [steps]="working"></section>
          <section dsAgentTrail ${WIDTH} title="Refund Ana Silva’s order ({{ scheme }}, failed)" [steps]="failed" status="failed"></section>
        </div>
      }
    </div>`,
  }),
};
