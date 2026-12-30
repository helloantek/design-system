import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import type { WorkflowStepState } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { riFlashlightLine, riGitBranchLine, riMailSendLine, riSlackFill, riSparkling2Fill } from '../internal/remix';
import { DsWorkflowCanvas, DsWorkflowCanvasIcon, type WorkflowLink, type WorkflowStatus, type WorkflowStep } from './workflow-canvas';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8302-17760';

// Figma's Workflow Canvas sample (8302:17760): new support tickets get drafted replies, sent by mail and posted in
// Slack; when the model hits its rate limit, Plan B hands the rest to a backup model.
const STEPS: WorkflowStep[] = [
  { id: 'trig', kind: 'Trigger', title: '12 new tickets', description: 'Every 5 minutes', detail: '12 new tickets: checked every 5 minutes' },
  { id: 'ai', kind: 'AI step', title: 'Draft replies', description: 'Sonnet 5.6', detail: 'Draft replies: Sonnet 5.6 writes one reply per ticket' },
  { id: 'cond', kind: 'Condition', title: 'All answered?', description: 'Per ticket', detail: 'All answered?: tickets with a draft go on, the rest take Plan B' },
  { id: 'send', kind: 'Action', title: 'Send replies', description: 'From support@', detail: 'Send replies: mailed from support@acme.com' },
  { id: 'post', kind: 'Action', title: 'Post in Slack', description: 'To #support', detail: 'Post in Slack: a summary of what was answered' },
  { id: 'backup', kind: 'AI step', title: 'Backup model', description: 'Gemini 4', detail: 'Backup model: Gemini 4 drafts what Sonnet 5.6 could not' },
  { id: 'rest', kind: 'Action', title: 'Send the rest', description: 'From support@', detail: 'Send the rest: mailed from support@acme.com' },
];
const LINKS: WorkflowLink[] = [
  { from: 'trig', to: 'ai' },
  { from: 'ai', to: 'cond' },
  { from: 'cond', to: 'send', label: 'Yes' },
  { from: 'send', to: 'post' },
  { from: 'cond', to: 'backup', label: 'No' },
  { from: 'backup', to: 'rest' },
];
const ICONS = [
  ['trig', riFlashlightLine],
  ['ai', riSparkling2Fill],
  ['cond', riGitBranchLine],
  ['send', riMailSendLine],
  ['post', riSlackFill],
  ['backup', riSparkling2Fill],
  ['rest', riMailSendLine],
]
  .map(([id, icon]) => `<ng-template dsWorkflowCanvasIcon="${id}">${icon}</ng-template>`)
  .join('');

type TicketState = 'finished' | 'running' | 'stopped' | 'planb';
const done = (...ids: string[]) => Object.fromEntries(ids.map((id) => [id, 'done'])) as Record<string, WorkflowStepState>;
const DRAWN: Record<TicketState, { status: WorkflowStatus; states: Record<string, WorkflowStepState>; text: string; ai: string; backup?: string }> = {
  finished: { status: 'live', states: { ...done('trig', 'ai', 'cond', 'send', 'post'), backup: 'skipped', rest: 'skipped' }, text: 'Finished in 3.5 s · 12 of 12 tickets answered', ai: '12 of 12 done' },
  running: { status: 'running', states: { trig: 'done', ai: 'running' }, text: 'Drafting replies · 7 of 12 so far', ai: '7 of 12 done' },
  stopped: { status: 'stopped', states: { trig: 'done', ai: 'failed' }, text: 'Sonnet 5.6 hit its rate limit after 7 tickets', ai: 'Rate limit at 7' },
  planb: { status: 'live', states: done('trig', 'ai', 'cond', 'send', 'post', 'backup', 'rest'), text: 'Finished in 4.1 s · 12 of 12 tickets answered', ai: '7 of 12 done', backup: '5 of 5 done' },
};
const BACKUP_DETAIL = 'Backup model: Gemini 4 answered 5 of 5 in 1.2 s';
const withText = (texts: Record<string, string | undefined>, details: Record<string, string | undefined> = {}) =>
  STEPS.map((step) => ({ ...step, description: texts[step.id] ?? step.description, detail: details[step.id] ?? step.detail }));

const drawn = (state: TicketState) => {
  const d = DRAWN[state];
  return { status: d.status, states: d.states, text: d.text, steps: withText({ ai: d.ai, backup: d.backup }, { backup: BACKUP_DETAIL }), planB: state === 'planb', selected: state === 'planb' ? 'backup' : null };
};
const card = (v: string) =>
  `<section dsWorkflowCanvas name="Ticket replies" description="Answers new support tickets" [status]="${v}.status" [steps]="${v}.steps" [links]="links" [states]="${v}.states" [statusText]="${v}.text" [planB]="${v}.planB" [selected]="${v}.selected" retryLabel="Retry 5 tickets">${ICONS}</section>`;

interface Frame {
  states: Record<string, WorkflowStepState>;
  texts: Record<string, string>;
  footer: string;
}
const TICKETS = 12;
const LIMIT = 7;

/** The frames of one run, from `start` tickets already drafted: the model stops at the limit unless it is lifted. */
function runFrames(start: number, limited: boolean, planB: boolean): { frames: Frame[]; stopped: boolean } {
  const frames: Frame[] = [];
  const stop = limited && start < LIMIT ? LIMIT : TICKETS;
  for (let n = start; n <= stop; n++) frames.push({ states: { trig: 'done', ai: 'running' }, texts: { ai: `${n} of ${TICKETS} done` }, footer: `Drafting replies · ${n} of ${TICKETS} so far` });
  if (stop < TICKETS && !planB) {
    frames.push({ states: { trig: 'done', ai: 'failed' }, texts: { ai: `Rate limit at ${LIMIT}` }, footer: `Sonnet 5.6 hit its rate limit after ${LIMIT} tickets` });
    return { frames, stopped: true };
  }
  const ai = { ai: `${stop} of ${TICKETS} done` };
  const base = done('trig', 'ai');
  frames.push({ states: { ...base, cond: 'running' }, texts: ai, footer: 'Checking which tickets have a reply' });
  if (stop === TICKETS) {
    const skip = { backup: 'skipped', rest: 'skipped' } as const;
    frames.push({ states: { ...base, cond: 'done', send: 'running', ...skip }, texts: ai, footer: `Sending ${TICKETS} replies` });
    frames.push({ states: { ...base, cond: 'done', send: 'done', post: 'running', ...skip }, texts: ai, footer: 'Posting in #support' });
    frames.push({ states: { ...done('trig', 'ai', 'cond', 'send', 'post'), ...skip }, texts: ai, footer: '' });
    return { frames, stopped: false };
  }
  const rest = TICKETS - stop;
  for (let n = 0; n <= rest; n++)
    frames.push({
      states: { ...base, cond: 'done', send: n === 0 ? 'running' : 'done', post: n === 0 ? 'idle' : n === rest ? 'done' : 'running', backup: 'running' },
      texts: { ...ai, backup: `${n} of ${rest} done` },
      footer: `Plan B: Gemini 4 drafting ${n} of ${rest}`,
    });
  frames.push({ states: { ...done('trig', 'ai', 'cond', 'send', 'post', 'backup'), rest: 'running' }, texts: { ...ai, backup: `${rest} of ${rest} done` }, footer: `Sending the other ${rest} replies` });
  frames.push({ states: done('trig', 'ai', 'cond', 'send', 'post', 'backup', 'rest'), texts: { ...ai, backup: `${rest} of ${rest} done` }, footer: '' });
  return { frames, stopped: false };
}
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

/**
 * The workflow live: Run drafts the 12 tickets one by one until Sonnet 5.6 hits its rate limit at 7, and the run
 * stops; Retry sends the other 5 once the limit lifts. With Plan B on, the backup model answers them in the same run.
 */
@Component({
  selector: 'ds-live-workflow-canvas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsWorkflowCanvas, DsWorkflowCanvasIcon, DsButton],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 12px;">
      <section dsWorkflowCanvas name="Ticket replies" description="Answers new support tickets" [status]="status()" [steps]="steps()" [links]="links" [states]="frame().states" [statusText]="frame().footer" [(planB)]="planB" [retryLabel]="'Retry ' + (tickets - limit) + ' tickets'" (run)="play(0, limited())" (retry)="play(limit, false)">${ICONS}</section>
      <div style="display: flex; gap: 8px;">
        <button dsButton variant="outline" size="sm" [attr.aria-pressed]="!limited()" [disabled]="status() === 'running'" (click)="limited.set(!limited())">{{ limited() ? 'Lift the rate limit' : 'Bring back the rate limit' }}</button>
      </div>
    </div>
  `,
})
class LiveWorkflowCanvas {
  protected readonly links = LINKS;
  protected readonly tickets = TICKETS;
  protected readonly limit = LIMIT;
  protected readonly status = signal<WorkflowStatus>('live');
  protected readonly frame = signal<Frame>({ states: {}, texts: {}, footer: 'Waiting for new tickets · runs every 5 minutes' });
  protected readonly limited = signal(true);
  protected readonly planB = signal(false);
  private readonly backupDetail = signal<string | undefined>(undefined);
  protected readonly steps = computed(() => withText(this.frame().texts, { backup: this.backupDetail() }));
  private timer?: ReturnType<typeof setTimeout>;
  private readonly stepMs = 350;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected play(start: number, limit: boolean) {
    clearTimeout(this.timer);
    const { frames, stopped } = runFrames(start, limit, this.planB());
    const backupFrames = frames.filter((f) => f.states['backup'] === 'running').length;
    this.status.set('running');
    this.backupDetail.set(undefined);
    const show = (index: number) => {
      const next = frames[index];
      const last = index === frames.length - 1;
      if (last && !stopped) {
        this.frame.set({ ...next, footer: `Finished in ${seconds(frames.length * this.stepMs)} · ${TICKETS} of ${TICKETS} tickets answered` });
        if (backupFrames) this.backupDetail.set(`Backup model: Gemini 4 answered ${TICKETS - LIMIT} of ${TICKETS - LIMIT} in ${seconds(backupFrames * this.stepMs)}`);
        this.status.set('live');
        return;
      }
      this.frame.set(next);
      if (last) {
        this.status.set('stopped');
        return;
      }
      this.timer = setTimeout(() => show(index + 1), this.stepMs);
    };
    show(0);
  }
}

const meta = {
  title: 'Patterns/Workflow Canvas',
  decorators: [moduleMetadata({ imports: [DsWorkflowCanvas, DsWorkflowCanvasIcon, LiveWorkflowCanvas] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Workflow Canvas** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsWorkflowCanvas>\` with the same markup and \`ds-workflow-canvas\` classes as the React WorkflowCanvas. \`name\`, \`description\`, \`[status]\` with \`statusText\`, \`[steps]\` with their icons in \`<ng-template dsWorkflowCanvasIcon="<step id>">\`, \`[links]\` (a condition's carry a \`label\`) and each step's state in \`[states]\`. \`[(positions)]\` (dragging, Tidy up), \`[(selected)]\` and \`[(planB)]\` are two-way; \`(run)\` and \`(retry)\` (with \`retryLabel\`) are the header's main button.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const story = (state: TicketState): StoryObj => ({
  render: () => ({ props: { links: LINKS, v: drawn(state) }, template: `<div style="width: 792px;">${card('v')}</div>` }),
});

/** Run it: Sonnet 5.6 hits its rate limit at 7 tickets; Retry the other 5, or turn Plan B on first. Drag steps, Tidy up, click a step. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 792px;"><ds-live-workflow-canvas /></div>` }),
};

/** Figma's Finished: every step done, the No branch skipped. */
export const Finished = story('finished');

/** Figma's Running: the AI step pulses. */
export const Running = story('running');

/** Figma's Stopped: the AI step hit its rate limit; Retry. */
export const Stopped = story('stopped');

/** Figma's Plan B: the backup model answered the rest; it is selected and the footer says what it did. */
export const PlanB: StoryObj = { ...story('planb'), name: 'Plan B' };

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; gap: 40px; width: 792px;">
        ${card('a')}
        ${card('b')}
      </div>`;
    return { props: { links: LINKS, a: drawn('running'), b: drawn('stopped') }, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
