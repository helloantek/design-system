import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { riDriveFill, riMailLine, riSlackFill } from '../internal/remix';
import { DsAutomationCard, DsAutomationCardIcon, type AutomationStatus, type AutomationStep } from './automation-card';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8300-17683';

// Figma's Automation Card sample (8300:17683): an invoice collector that files invoices and posts them to Slack.
const STEPS: AutomationStep[] = [
  { id: 'mail', kind: 'when', title: 'An invoice arrives at billing@acme.com', description: 'Any sender, with a PDF attached' },
  { id: 'drive', kind: 'then', title: 'Save the PDF to Finance › Invoices', description: 'Named by supplier and date' },
  { id: 'slack', kind: 'then', title: 'Post a summary to #finance', description: 'Supplier, amount and due date', error: 'Slack signed out on Tuesday; reconnect it to post again' },
];
const ICONS = `<ng-template dsAutomationCardIcon="mail">${riMailLine}</ng-template><ng-template dsAutomationCardIcon="drive">${riDriveFill}</ng-template><ng-template dsAutomationCardIcon="slack">${riSlackFill}</ng-template><ng-template dsAutomationCardIcon="reconnect">${riSlackFill}</ng-template>`;
const TEXT: Record<AutomationStatus, string> = {
  on: '14 runs today · last at 09:42',
  running: 'Run 15 · started 10:03',
  paused: 'Paused by Riley Park at 11:20',
  error: 'Stopped at 10:05 · 3 invoices waiting',
};
const NAME = `name="Invoice collector" subtitle="Acme Books · made by Riley Park" [steps]="steps" reconnectLabel="Reconnect Slack"`;
const card = (s: string) => `<section dsAutomationCard ${NAME} [status]="${s}" [statusText]="text[${s}]" [running]="1" [failed]="2">${ICONS}</section>`;

const clock = () => new Date().toTimeString().slice(0, 5);

/**
 * The automation live: Send an invoice runs it step by step; the switch pauses it; Sign Slack out makes the next run
 * stop at the Slack step, and Reconnect Slack sends what waited.
 */
@Component({
  selector: 'ds-live-automation-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAutomationCard, DsAutomationCardIcon, DsButton],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 12px;">
      <section dsAutomationCard ${NAME} [status]="status()" [statusText]="text()" [running]="running()" [failed]="2" [on]="status() !== 'paused'" (onChange)="toggle($event)" (reconnect)="reconnect()">${ICONS}</section>
      <div style="display: flex; gap: 8px;">
        <button dsButton variant="outline" size="sm" [disabled]="status() !== 'on'" (click)="send()">Send an invoice</button>
        <button dsButton variant="ghost" size="sm" [disabled]="slackOut() || status() === 'error'" (click)="slackOut.set(true)">Sign Slack out</button>
      </div>
    </div>
  `,
})
class LiveAutomationCard {
  protected readonly steps = STEPS;
  protected readonly status = signal<AutomationStatus>('on');
  protected readonly text = signal(TEXT.on);
  protected readonly running = signal(0);
  protected readonly slackOut = signal(false);
  private runs = 14;
  private waiting = 0;
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  private step(index: number, run: number) {
    if (index === 2 && this.slackOut()) {
      this.waiting += 1;
      this.status.set('error');
      this.text.set(`Stopped at ${clock()} · invoices waiting for Slack`);
      return;
    }
    if (index === STEPS.length) {
      this.runs = run;
      this.status.set('on');
      this.text.set(`${run} runs today · last at ${clock()}`);
      return;
    }
    this.running.set(index);
    this.timer = setTimeout(() => this.step(index + 1, run), 1200);
  }

  protected send() {
    const run = this.runs + 1;
    this.status.set('running');
    this.text.set(`Run ${run} · started ${clock()}`);
    this.step(0, run);
  }

  protected toggle(on: boolean) {
    clearTimeout(this.timer);
    this.status.set(on ? 'on' : 'paused');
    this.text.set(on ? `${this.runs} runs today · last at 09:42` : `Paused by you at ${clock()}`);
  }

  protected reconnect() {
    this.slackOut.set(false);
    this.runs += this.waiting;
    this.waiting = 0;
    this.status.set('on');
    this.text.set(`${this.runs} runs today · last at ${clock()}`);
  }
}

const meta = {
  title: 'Patterns/Automation Card',
  decorators: [moduleMetadata({ imports: [DsAutomationCard, DsAutomationCardIcon, LiveAutomationCard] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Automation Card** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAutomationCard>\` with the same markup and \`ds-automation-card\` classes as the React AutomationCard. \`name\`, \`subtitle\`, \`[status]\` with \`statusText\`, \`[steps]\` with their apps' logos in \`<ng-template dsAutomationCardIcon="mail">\`; \`[running]\` is the step that runs now, \`[failed]\` the one that broke. \`[(on)]\` is the switch; \`(viewRuns)\`, \`(edit)\` and \`(reconnect)\` (with \`reconnectLabel\` and the \`dsAutomationCardIcon="reconnect"\` logo) are the footer's buttons.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const story = (status: AutomationStatus): StoryObj => ({
  render: () => ({ props: { steps: STEPS, text: TEXT, s: status }, template: `<div style="width: 440px;">${card('s')}</div>` }),
});

/** Send an invoice to run it; switch it off to pause it; sign Slack out to break the last step, then Reconnect. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 440px;"><ds-live-automation-card /></div>` }),
};

/** Figma's On: how often it ran, Edit. */
export const On = story('on');

/** Figma's Running: the current step pulses. */
export const Running = story('running');

/** Figma's Paused: the switch is off. */
export const Paused = story('paused');

/** Figma's Error: the broken step says why, Reconnect. */
export const Error = story('error');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 440px); gap: 40px; align-items: start;">
        ${card('a')}
        ${card('b')}
      </div>`;
    return { props: { steps: STEPS, text: TEXT, a: 'running', b: 'error' }, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
