import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsCostEstimate, type CostEstimateModel } from './cost-estimate';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8136-15990';

const TICKETS: CostEstimateModel[] = [
  { id: 'small', name: 'Small', tokens: 3_200_000, cost: 1.05, seconds: 360, hint: 'Small scored 82% on the last eval of this prompt, Large 91%.' },
  { id: 'medium', name: 'Medium', tokens: 3_200_000, cost: 2.3, seconds: 540, hint: 'Medium scored 87% on the last eval of this prompt, Large 91%.' },
  { id: 'large', name: 'Large', tokens: 3_200_000, cost: 4.4, seconds: 720 },
];
/** Ten times the tickets: the large model costs more than the credits left. */
const MANY = TICKETS.map((m) => ({ ...m, tokens: m.tokens * 10, cost: Math.round(m.cost * 1000) / 100, seconds: m.seconds * 10 }));

const TASK = 'Summarise 1,240 support tickets';
const PROGRESS = 'Counting tokens in 1,240 tickets…';
const LABELS = { advice: 'Top up, pick a smaller model or fewer tickets.' };

type TicketsEstimateState = 'estimating' | 'ready' | 'another' | 'over';

/** Figma's states of the estimate. */
const tickets = (state: TicketsEstimateState) => ({ models: state === 'over' ? MANY : TICKETS, model: state === 'another' ? 'small' : 'large', estimating: state === 'estimating', labels: LABELS });

/** The estimate live: pick a model, ask for ten times the tickets, top up; Run takes its price from the credits. */
@Component({
  selector: 'ds-live-estimate',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsCostEstimate],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px;">
      <section dsCostEstimate [task]="'Summarise ' + count() + ' support tickets'" [models]="models()" [(model)]="model" [credits]="credits()" [estimating]="estimating()" [progress]="'Counting tokens in ' + count() + ' tickets…'" [labels]="labels" topUpButton (run)="run($event)" (cancel)="reset()" (topUp)="credits.set(credits() + 50)"></section>
      <div style="display: flex; gap: 8px;">
        <button dsButton variant="outline" size="sm" (click)="change()">{{ many() ? 'Back to 1,240 tickets' : 'Ten times the tickets' }}</button>
        <button dsButton variant="ghost" size="sm" (click)="reset()">Start over</button>
      </div>
    </div>
  `,
})
class LiveEstimate {
  protected readonly labels = LABELS;
  protected readonly many = signal(false);
  protected readonly estimating = signal(false);
  protected readonly credits = signal(42);
  protected readonly model = signal<string | undefined>('large');
  protected readonly models = computed(() => (this.many() ? MANY : TICKETS));
  protected readonly count = computed(() => (this.many() ? '12,400' : '1,240'));

  constructor() {
    effect((onCleanup) => {
      if (!this.estimating()) return;
      const timer = setTimeout(() => this.estimating.set(false), 1500);
      onCleanup(() => clearTimeout(timer));
    });
  }

  protected run(id: string) {
    this.credits.update((left) => Math.round((left - this.models().find((m) => m.id === id)!.cost) * 100) / 100);
  }

  protected change() {
    this.many.update((many) => !many);
    this.estimating.set(true);
  }

  protected reset() {
    this.many.set(false);
    this.estimating.set(false);
    this.credits.set(42);
  }
}

const meta = {
  title: 'Patterns/Cost Estimate',
  decorators: [moduleMetadata({ imports: [DsCostEstimate, LiveEstimate] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Cost Estimate** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsCostEstimate>\` with the same markup and \`ds-cost-estimate\` classes as the React CostEstimate. Give it an estimate per model in \`[models]\`; \`[(model)]\` is the picked one, and \`(run)\` sends its id. \`[credits]\` shows how much of what is left the run takes; with \`topUpButton\` a run that costs more offers Top up (\`(topUp)\`). \`estimating\` dims the figures while you work them out.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsCostEstimate task="${TASK}" [models]="${s}.models" [model]="${s}.model" [credits]="42" [estimating]="${s}.estimating" progress="${PROGRESS}" [labels]="${s}.labels" topUpButton></section>`;
const story = (state: TicketsEstimateState): StoryObj => ({
  render: () => ({ props: { a: tickets(state) }, template: `<div style="width: 500px;">${card('a')}</div>` }),
});

/** Pick a model to see the figures count, ask for ten times the tickets, then top up; Run takes its price from the credits. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 500px;"><ds-live-estimate /></div>` }),
};

/** Figma's Estimating: the figures dim and Run waits. */
export const Estimating = story('estimating');

/** Figma's Ready: Run names its price. */
export const Ready = story('ready');

/** Figma's Another model: its own figures and a hint. */
export const AnotherModel = story('another');

/** Figma's Over the credits left: amber, with Top up. */
export const OverTheCredits = story('over');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: tickets('ready'), b: tickets('over') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
