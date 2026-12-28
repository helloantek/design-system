import { ChangeDetectionStrategy, Component, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { DsRetryTimeline, type RetryAttempt } from './retry-timeline';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8135-16471';

const TIMED_OUT = { status: 'failed' as const, error: 'Timed out', details: ['POST api.ksef.mf.gov.pl/invoices', 'no answer after 30 s'] };
const FAILED: RetryAttempt[] = [
  { status: 'failed', at: 0, error: '429 Too Many Requests', details: ['retry-after: 2', 'api.ksef.mf.gov.pl limits 10 calls a second'] },
  { ...TIMED_OUT, at: 2 },
  { ...TIMED_OUT, at: 36 },
  { ...TIMED_OUT, at: 74 },
  { ...TIMED_OUT, at: 120, details: ['POST api.ksef.mf.gov.pl/invoices', 'no answer after 30 s, 5 times in 2 min 30 s'] },
];
const WORKED: RetryAttempt = { status: 'success', at: 74, details: ['200 OK in 1.9 s', '1 min 14 s after the first try'] };

type SendInvoiceStart = 'counting' | 'held' | 'trying' | 'recovered' | 'gave-up';

const ATTEMPTS: Record<SendInvoiceStart, RetryAttempt[]> = {
  counting: FAILED.slice(0, 2),
  held: FAILED.slice(0, 2),
  trying: [...FAILED.slice(0, 2), { status: 'running', at: 36 }],
  recovered: [...FAILED.slice(0, 3), WORKED],
  'gave-up': FAILED,
};

/** Figma's states of the step, each one still. */
const invoice = (start: SendInvoiceStart) => ({ attempts: ATTEMPTS[start], held: start === 'held', selected: start === 'trying' ? 0 : undefined });

/** The step live: Resume starts the countdown, each try takes 1.5 s, and the fourth works or none does. */
@Component({
  selector: 'ds-live-invoice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsRetryTimeline, DsToggle, DsToggleGroup],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px;">
      <section dsRetryTimeline step="send-invoice · step 4" [attempts]="attempts()" [(held)]="held" fallback stepLink (retry)="retry()" (useFallback)="reset()"></section>
      <div style="display: flex; gap: 8px;">
        <div dsToggleGroup type="single" size="sm" variant="outline" aria-label="The next tries" [allowEmpty]="false" [value]="works() ? 'works' : 'fails'" (valueChange)="works.set($event === 'works')">
          <button dsToggle value="works">Attempt 4 works</button>
          <button dsToggle value="fails">Every try fails</button>
        </div>
        <button dsButton variant="ghost" size="sm" (click)="reset()">Start over</button>
      </div>
    </div>
  `,
})
class LiveInvoice {
  protected readonly attempts = signal(FAILED.slice(0, 2));
  protected readonly held = signal(true);
  protected readonly works = signal(true);

  constructor() {
    effect((onCleanup) => {
      const list = this.attempts();
      const tries = list.length;
      const works = this.works();
      if (list[tries - 1].status !== 'running') return;
      const timer = setTimeout(() => this.attempts.set([...list.slice(0, -1), works && tries === 4 ? WORKED : FAILED[tries - 1]]), 1500);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected retry() {
    this.attempts.update((list) => (list.length < 5 ? [...list, { status: 'running', at: FAILED[list.length].at }] : [{ status: 'running', at: 0 }]));
  }

  protected reset() {
    this.attempts.set(FAILED.slice(0, 2));
    this.held.set(true);
  }
}

/** The React stories' SlowStartInvoice: the countdown ends, but the app starts the try only later. */
@Component({
  selector: 'ds-slow-start-invoice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsRetryTimeline],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px;">
      <section dsRetryTimeline step="send-invoice · step 4" [attempts]="attempts" fallback stepLink (retry)="asked.set(asked() + 1)"></section>
      <p style="margin: 0px; color: var(--ds-muted-foreground); font: 13px/20px var(--ds-font-sans);">Tries asked for: {{ asked() }}</p>
    </div>
  `,
})
class SlowStartInvoice {
  protected readonly attempts = FAILED.slice(0, 2);
  protected readonly asked = signal(0);
}

const meta = {
  title: 'Patterns/Retry Timeline',
  decorators: [moduleMetadata({ imports: [DsRetryTimeline, LiveInvoice, SlowStartInvoice] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Retry Timeline** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsRetryTimeline>\` with the same markup and \`ds-retry-timeline\` classes as the React RetryTimeline. Give it the \`[attempts]\` so far; the next one counts down on its own, then \`(retry)\` asks for it. \`[(held)]\` is Hold, \`maxAttempts\`, \`baseDelay\` and \`maxDelay\` set the waits, and \`[remaining]\` takes the clock over. \`fallback\` shows Use fallback after the last try (\`(useFallback)\`), \`stepLink\` shows Open step once one worked (\`(openStep)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsRetryTimeline step="send-invoice · step 4" [attempts]="${s}.attempts" [remaining]="4" [held]="${s}.held" [defaultSelected]="${s}.selected" fallback stepLink></section>`;
const story = (start: SendInvoiceStart): StoryObj => ({
  render: () => ({ props: { a: invoice(start) }, template: `<div style="width: 560px;">${card('a')}</div>` }),
});

/** Resume starts the countdown; hold it, retry now, and see the step recover or give up. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 560px;"><ds-live-invoice /></div>` }),
};

/** Figma's Counting down: the next try starts on its own. */
export const CountingDown = story('counting');

/** Figma's Held: no try starts until Resume or Retry now. */
export const Held = story('held');

/** Figma's Trying: a try runs while an earlier error is open. */
export const Trying = story('trying');

/** Figma's Recovered: the fourth try worked. */
export const Recovered = story('recovered');

/** Figma's Gave up: the tries ran out. */
export const GaveUp = story('gave-up');

/** The countdown ends before the app starts the try: the line waits at 0 s and asks for the try once. */
export const SlowStart: StoryObj = {
  render: () => ({ template: `<div style="width: 560px;"><ds-slow-start-invoice /></div>` }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: invoice('counting'), b: invoice('recovered') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
