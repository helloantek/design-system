import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, booleanAttribute, computed, inject, input, model, output, untracked } from '@angular/core';
import { estimateCredits, formatRoughTime, formatTokenAmount } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { counted } from '../internal/counted';
import { uniqueId } from '../internal/ids';
import { riCoinsLineHidden, riErrorWarningLineHidden } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-cost-estimate*); this component renders ds-react's CostEstimate markup
// and counts the figures to their new values when the model changes. The estimates are yours.

/** What the run would take on one model. */
export interface CostEstimateModel {
  id: string;
  /** "Small". */
  name: string;
  tokens: number;
  /** In `currency`. */
  cost: number;
  /** How long it would run, in seconds. */
  seconds: number;
  /** A line under the credits while it is picked: "Small scored 82% on the last eval of this prompt, Large 91%." */
  hint?: string;
}

export interface CostEstimateLabels {
  title: string;
  model: string;
  tokens: string;
  cost: string;
  time: string;
  credits: string;
  left: (cost: string, credits: string) => string;
  missing: (amount: string) => string;
  /** What to do about it. */
  advice: string;
  topUp: string;
  cancel: string;
  /** Run while the price is not known yet. */
  run: string;
  runFor: (cost: string) => string;
  /** Read out when the estimate changes. */
  announce: (model: string, tokens: string, cost: string, time: string) => string;
}

const LABELS: CostEstimateLabels = {
  title: 'Estimate',
  model: 'Model',
  tokens: 'Tokens',
  cost: 'Cost',
  time: 'Time',
  credits: 'Credits',
  left: (cost, credits) => `${cost} of ${credits} left`,
  missing: (amount) => `${amount} more than you have left`,
  advice: 'Top up or pick a smaller model.',
  topUp: 'Top up',
  cancel: 'Cancel',
  run: 'Run',
  runFor: (cost) => `Run for ~${cost}`,
  announce: (model, tokens, cost, time) => `${model}: ${tokens} tokens, ${cost}, about ${time.replace('~', '')}`,
};

/**
 * Figma pattern "Cost Estimate" on a native `<section>`: what a run will cost before it starts. Picking a model
 * (`[(model)]`) counts the tokens, the cost and the time to that model's figures; Run names its price. When it costs
 * more than the `credits` left, Run waits and Top up (`topUpButton`) is offered; once there are enough, focus moves to
 * Run.
 *
 *     <section dsCostEstimate task="Summarise 1,240 support tickets" [models]="models" [credits]="42" (run)="start($event)"></section>
 */
@Component({
  selector: 'section[dsCostEstimate]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsSpinner, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-cost-estimate',
    '[class.ds-cost-estimate--estimating]': 'estimating()',
    '[class.ds-cost-estimate--over]': 'over()',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.task]': 'null',
    '[attr.models]': 'null',
    '[attr.model]': 'null',
    '[attr.credits]': 'null',
    '[attr.estimating]': 'null',
    '[attr.progress]': 'null',
    '[attr.currency]': 'null',
    '[attr.topUpButton]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-cost-estimate__header">
      ${riCoinsLineHidden}
      <h3 class="ds-cost-estimate__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (task() !== undefined) {
        <span class="ds-cost-estimate__task">{{ task() }}</span>
      }
    </div>
    <div class="ds-cost-estimate__body" [attr.aria-busy]="estimating() || null">
      <div class="ds-cost-estimate__model">
        <span class="ds-cost-estimate__label">{{ t().model }}</span>
        <div dsToggleGroup type="single" size="sm" [allowEmpty]="false" [attr.aria-label]="t().model" [value]="current().id" (valueChange)="pick($event)">
          @for (m of models(); track m.id) {
            <button dsToggle [value]="m.id">{{ m.name }}</button>
          }
        </div>
      </div>
      <dl class="ds-cost-estimate__figures">
        @for (f of figures(); track f.name) {
          <div class="ds-cost-estimate__figure">
            <dt class="ds-cost-estimate__name">
              {{ f.name }}
              @if ($first && estimating()) {
                <span dsSpinner size="sm" decorative></span>
              }
            </dt>
            <dd class="ds-cost-estimate__value">
              <span aria-hidden="true">{{ f.shown }}</span>
              <span class="ds-cost-estimate__hidden">{{ f.value }}</span>
            </dd>
          </div>
        }
      </dl>
      @if (left(); as text) {
        <div class="ds-cost-estimate__credits">
          <div class="ds-cost-estimate__credits-row">
            <span class="ds-cost-estimate__label">{{ t().credits }}</span>
            <span class="ds-cost-estimate__left">{{ text }}</span>
          </div>
          <div role="meter" [attr.aria-label]="t().credits" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="percent()" [attr.aria-valuetext]="text" class="ds-cost-estimate__bar">
            <span class="ds-cost-estimate__used" [style.--used]="need().share"></span>
          </div>
        </div>
      }
      @if (current().hint !== undefined && !over() && !estimating()) {
        <p class="ds-cost-estimate__hint">{{ current().hint }}</p>
      }
      <div role="status" class="ds-cost-estimate__alert">
        @if (over()) {
          <div class="ds-cost-estimate__warning">
            ${riErrorWarningLineHidden}
            <div class="ds-cost-estimate__warning-text">
              <p class="ds-cost-estimate__warning-title">{{ t().missing(money(need().missing)) }}</p>
              <p>{{ t().advice }}</p>
            </div>
            @if (topUpButton()) {
              <button dsButton variant="outline" size="sm" (click)="askTopUp()">{{ t().topUp }}</button>
            }
          </div>
        }
      </div>
    </div>
    <div class="ds-cost-estimate__footer">
      <span class="ds-cost-estimate__note">{{ estimating() ? progress() : '' }}</span>
      <button dsButton variant="ghost" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
      <button dsButton size="sm" [disabled]="estimating() || over()" (click)="run.emit(current().id)">{{ estimating() ? t().run : t().runFor(price()) }}</button>
    </div>
    <span role="status" class="ds-cost-estimate__hidden">{{ announcement() }}</span>
  `,
})
export class DsCostEstimate {
  /** What is about to run: "Summarise 1,240 support tickets". */
  readonly task = input<string | undefined>(undefined);
  readonly models = input.required<CostEstimateModel[]>();
  /** The picked model's id; two-way with `[(model)]`. The first one by default. */
  readonly model = model<string | undefined>(undefined);
  /** The credits left, in `currency`; shows how much of them the run takes, and stops a run that takes more. */
  readonly credits = input<number | undefined>(undefined);
  /** While the estimate is being worked out: the figures dim and Run waits. */
  readonly estimating = input(false, { transform: booleanAttribute });
  /** What the estimate waits for: "Counting tokens in 1,240 tickets…". */
  readonly progress = input<string | undefined>(undefined);
  /** An ISO code. */
  readonly currency = input('USD');
  /** Shows Top up when the run costs more than the credits left (`(topUp)`). */
  readonly topUpButton = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<CostEstimateLabels>>({});

  /** Run, with the picked model's id. */
  readonly run = output<string>();
  readonly cancel = output<void>();
  readonly topUp = output<void>();

  protected readonly id = uniqueId('ds-cost-estimate');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly t = computed<CostEstimateLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly current = computed(() => this.models().find((m) => m.id === this.model()) ?? this.models()[0]);
  private readonly shown = counted(computed(() => [this.current().tokens, this.current().cost, this.current().seconds]));
  protected readonly need = computed(() => estimateCredits(this.current().cost, this.credits() ?? Infinity));
  protected readonly percent = computed(() => Math.round(this.need().share * 100));
  protected readonly over = computed(() => this.need().missing > 0 && !this.estimating());
  protected readonly price = computed(() => this.money(this.current().cost));
  protected readonly left = computed(() => {
    const credits = this.credits();
    return credits === undefined ? undefined : this.t().left(this.price(), this.money(credits));
  });
  protected readonly figures = computed(() => {
    const t = this.t();
    const [tokens, cost, seconds] = this.shown();
    const current = this.current();
    return [
      { name: t.tokens, shown: formatTokenAmount(tokens), value: formatTokenAmount(current.tokens) },
      { name: t.cost, shown: this.money(cost), value: this.price() },
      { name: t.time, shown: formatRoughTime(seconds), value: formatRoughTime(current.seconds) },
    ];
  });
  protected readonly announcement = computed(() => {
    const { name, tokens, seconds } = this.current();
    return this.estimating() ? '' : this.t().announce(name, formatTokenAmount(tokens), this.price(), formatRoughTime(seconds));
  });
  private toppedUp = false;

  constructor() {
    // Top up goes away once there are credits enough: focus moves on to Run.
    afterRenderEffect(() => {
      if (this.over() || !this.toppedUp) return;
      this.toppedUp = false;
      if (document.activeElement === document.body) untracked(() => this.host.querySelector<HTMLElement>('.ds-cost-estimate__footer .ds-button:last-child')?.focus());
    });
  }

  protected money(amount: number) {
    return amount.toLocaleString('en-US', { style: 'currency', currency: this.currency() });
  }

  protected pick(value: string | string[]) {
    if (typeof value === 'string' && value) this.model.set(value);
  }

  protected askTopUp() {
    this.toppedUp = true;
    this.topUp.emit();
  }
}
