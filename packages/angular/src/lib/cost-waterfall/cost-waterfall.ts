import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model } from '@angular/core';
import { amountAxis, costRows, costSum, costTop, costTotals, costValue, formatCount, formatDuration, formatMoney, type CostView } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowRightSLineHidden, riBankCardLineHidden } from '../internal/remix';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-cost-waterfall*); this component renders ds-react's CostWaterfall markup.

export type { CostView };
export type CostStepStatus = 'done' | 'running' | 'waiting' | 'failed';

/** An LLM call, a tool call or an agent with the steps it ran. */
export interface CostStep {
  id: string;
  name: string;
  /** The model, or what the tool did ("Opus 5.5", "31 links"). */
  detail?: string;
  /** Its 11 px logo: the name of an `<ng-template dsCostWaterfallIcon>`. */
  icon?: string;
  status?: CostStepStatus;
  /** Dollars it cost itself (an agent's row adds its steps). */
  cost?: number;
  tokensIn?: number;
  tokensOut?: number;
  /** Seconds it took. */
  duration?: number;
  /** What it was asked and what it answered: the row opens to them. */
  prompt?: string;
  response?: string;
  children?: CostStep[];
}

export interface CostWaterfallLabels {
  title: string;
  views: string;
  cost: string;
  tokens: string;
  done: string;
  running: string;
  failed: string;
  totalCost: string;
  totalTokens: string;
  costSoFar: string;
  tokensSoFar: string;
  mostExpensive: string;
  mostTokens: string;
  /** Tokens in and out: "115k in · 10.4k out". */
  inOut: (tokensIn: string, tokensOut: string) => string;
  step: string;
  steps: string;
  in: string;
  out: string;
  time: string;
  top: string;
  waiting: string;
  prompt: string;
  response: string;
  /** The fold toggle's name: "Researcher: 4 steps". */
  fold: (name: string, count: number) => string;
  none: string;
  money: (amount: number) => string;
}

const LABELS: CostWaterfallLabels = {
  title: 'Run cost',
  views: 'Show',
  cost: 'Cost',
  tokens: 'Tokens',
  done: 'Done',
  running: 'Running',
  failed: 'Failed',
  totalCost: 'Total cost',
  totalTokens: 'Total tokens',
  costSoFar: 'Cost so far',
  tokensSoFar: 'Tokens so far',
  mostExpensive: 'Most expensive',
  mostTokens: 'Most tokens',
  inOut: (tokensIn, tokensOut) => `${tokensIn} in · ${tokensOut} out`,
  step: 'Step',
  steps: 'Steps',
  in: 'In',
  out: 'Out',
  time: 'Time',
  top: 'Top',
  waiting: 'waiting',
  prompt: 'Prompt',
  response: 'Response',
  fold: (name, count) => `${name}: ${count === 1 ? '1 step' : `${count} steps`}`,
  none: '–',
  money: formatMoney,
};

const frac = (value: number, scale: number) => String(Math.round((value / scale) * 1e5) / 1e5);

/** A logo, in `currentColor`: `<ng-template dsCostWaterfallIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsCostWaterfallIcon]' })
export class DsCostWaterfallIcon {
  /** The name steps give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsCostWaterfallIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Cost Waterfall" (`<section dsCostWaterfall>`): where the money and tokens of an agent run go. Each
 * step's bar starts where the one before it ended, so the run adds up to its total, with tokens in and out, cost and
 * time in columns. The step that weighs most is marked Top; a step with a prompt opens to it and its response; a
 * switch shows the same run in tokens. Logos are named templates.
 *
 *     <section dsCostWaterfall [task]="task" [steps]="steps" [(view)]="view" [(folded)]="folded" [(opened)]="opened">
 *       <ng-template dsCostWaterfallIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsCostWaterfall]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsToggle, DsToggleGroup],
  host: {
    '[class]': "'ds-cost-waterfall ds-cost-waterfall--' + view() + (totals().running ? ' ds-cost-waterfall--running' : '')",
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.task]': 'null',
    '[attr.steps]': 'null',
    '[attr.view]': 'null',
    '[attr.scale]': 'null',
    '[attr.folded]': 'null',
    '[attr.opened]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #name let-step>
      <span class="ds-cost-waterfall__text">{{ step.name }}</span>
      @if (step.detail) {
        <span class="ds-cost-waterfall__detail">{{ step.detail }}</span>
      }
    </ng-template>

    <header class="ds-cost-waterfall__header">
      ${riBankCardLineHidden}
      <h3 class="ds-cost-waterfall__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (task() !== undefined) {
        <p class="ds-cost-waterfall__task">{{ task() }}</p>
      }
      <div dsToggleGroup type="single" [attr.aria-label]="t().views" class="ds-cost-waterfall__views" [value]="view()" (valueChange)="setView($event)">
        <button dsToggle [value]="'cost'">{{ t().cost }}</button>
        <button dsToggle [value]="'tokens'">{{ t().tokens }}</button>
      </div>
      <span dsBadge variant="tint" [color]="totals().running ? 'blue' : failed() ? 'red' : 'green'">{{
        totals().running ? t().running : failed() ? t().failed : t().done
      }}</span>
    </header>
    <dl class="ds-cost-waterfall__stats">
      @for (stat of stats(); track stat[0]) {
        <div class="ds-cost-waterfall__stat">
          <dt>{{ stat[0] }}</dt>
          <dd>
            <span class="ds-cost-waterfall__value">{{ stat[1] }}</span>
            @if (stat[2]) {
              <span class="ds-cost-waterfall__sub">{{ stat[2] }}</span>
            }
          </dd>
        </div>
      }
    </dl>
    <div class="ds-cost-waterfall__table">
      <div class="ds-cost-waterfall__grid" aria-hidden="true">
        @for (value of ticks(); track value) {
          <span class="ds-cost-waterfall__gridline" [style.--cost-at]="at(value)"></span>
        }
      </div>
      <div class="ds-cost-waterfall__columns" aria-hidden="true">
        <span class="ds-cost-waterfall__step-head">{{ t().step }}</span>
        <span class="ds-cost-waterfall__ticks">
          @for (value of ticks(); track value) {
            <span class="ds-cost-waterfall__tick" [style.--cost-at]="at(value)">{{ tickLabel(value) }}</span>
          }
        </span>
        <span class="ds-cost-waterfall__number">{{ t().in }}</span>
        <span class="ds-cost-waterfall__number">{{ t().out }}</span>
        <span class="ds-cost-waterfall__number">{{ t().cost }}</span>
        <span class="ds-cost-waterfall__number">{{ t().time }}</span>
      </div>
      <ul class="ds-cost-waterfall__rows" [attr.aria-label]="t().steps">
        @for (row of rows(); track row.step.id) {
          <li [attr.data-step]="row.step.id" [class]="stepClass(row.step)" [style.--cost-depth]="row.depth">
            <div class="ds-cost-waterfall__row">
              <span class="ds-cost-waterfall__label">
                @if (row.step.children?.length) {
                  <button
                    type="button"
                    class="ds-cost-waterfall__toggle"
                    [attr.aria-expanded]="!isFolded(row.step)"
                    [attr.aria-label]="t().fold(row.step.name, row.step.children.length)"
                    (click)="toggle(row.step.id)"
                  >
                    @if (isFolded(row.step)) {
                      ${riArrowRightSLineHidden}
                    } @else {
                      ${riArrowDownSLineHidden}
                    }
                  </button>
                } @else {
                  <span class="ds-cost-waterfall__toggle" aria-hidden="true"></span>
                }
                <span class="ds-cost-waterfall__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(row.step.icon ?? '') ?? null" /></span>
                @if (hasDetail(row.step)) {
                  <button
                    type="button"
                    class="ds-cost-waterfall__name"
                    [attr.aria-expanded]="isOpen(row.step)"
                    [attr.aria-controls]="isOpen(row.step) ? id + '-' + row.step.id : null"
                    (click)="setOpened(isOpen(row.step) ? null : row.step.id)"
                  >
                    <ng-container [ngTemplateOutlet]="name" [ngTemplateOutletContext]="{ $implicit: row.step }" />
                  </button>
                } @else {
                  <span class="ds-cost-waterfall__name"><ng-container [ngTemplateOutlet]="name" [ngTemplateOutletContext]="{ $implicit: row.step }" /></span>
                }
                @if (isFolded(row.step)) {
                  <span dsBadge variant="tint" class="ds-cost-waterfall__count">+{{ row.step.children?.length }}</span>
                }
                @if (row.step.id === top()) {
                  <span dsBadge variant="tint" color="amber" class="ds-cost-waterfall__top">{{ t().top }}</span>
                }
              </span>
              <span class="ds-cost-waterfall__lane">
                @if (row.step.status === 'waiting') {
                  <span class="ds-cost-waterfall__waiting" [style.--cost-at]="at(row.start)">{{ t().waiting }}</span>
                } @else {
                  <span [class]="barClass(row.step, row.depth)" [style.--cost-at]="at(row.start)" [style.--cost-width]="at(row.value)"></span>
                }
              </span>
              @for (cell of cells(row.step); track $index; let last = $last) {
                <span [class]="'ds-cost-waterfall__number' + ($index === 2 ? ' ds-cost-waterfall__cost' : '') + (last && row.step.status === 'failed' ? ' ds-cost-waterfall__number--failed' : '')">@if (cell === null) {<span class="ds-cost-waterfall__none">{{ t().none }}</span>} @else {<ng-container>{{ cell }}</ng-container>}</span>
              }
            </div>
            @if (isOpen(row.step)) {
              <div class="ds-cost-waterfall__panel" [id]="id + '-' + row.step.id">
                @if (row.step.prompt !== undefined) {
                  <div class="ds-cost-waterfall__message">
                    <span class="ds-cost-waterfall__message-label">{{ t().prompt }}</span>
                    <p>{{ row.step.prompt }}</p>
                  </div>
                }
                @if (row.step.response !== undefined) {
                  <div class="ds-cost-waterfall__message">
                    <span class="ds-cost-waterfall__message-label">{{ t().response }}</span>
                    <p>{{ row.step.response }}</p>
                  </div>
                }
              </div>
            }
          </li>
        }
      </ul>
    </div>
  `,
})
export class DsCostWaterfall {
  /** What the run was asked to do: "Report on LLM API prices". */
  readonly task = input<string>();
  readonly steps = input.required<CostStep[]>();
  /** What the bars measure. Two-way: `[(view)]`. */
  readonly view = model<CostView>('cost');
  /** Where each axis ends (dollars, tokens); by default a round number past the total. Pass the estimate while it runs. */
  readonly scale = input<Partial<Record<CostView, number>>>({});
  /** The folded steps. Two-way: `[(folded)]`. */
  readonly folded = model<string[]>([]);
  /** The step opened to its prompt and response, or null. Two-way: `[(opened)]`. */
  readonly opened = model<string | null>(null);
  readonly labels = input<Partial<CostWaterfallLabels>>({});

  protected readonly id = uniqueId('ds-cost-waterfall');
  private readonly iconTemplates = contentChildren(DsCostWaterfallIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<CostWaterfallLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly totals = computed(() => costTotals(this.steps()));
  protected readonly failed = computed(() => !this.totals().running && this.steps().some((step) => step.status === 'failed'));
  protected readonly rows = computed(() => costRows(this.steps(), this.folded(), this.view()));
  private readonly axis = computed(() => {
    const totals = this.totals();
    return amountAxis(this.view() === 'cost' ? totals.cost : totals.tokensIn + totals.tokensOut, this.scale()[this.view()]);
  });
  protected readonly ticks = computed(() => {
    const { scale, tick } = this.axis();
    return Array.from({ length: Math.ceil(scale / tick - 1e-9) }, (_, i) => Math.round(i * tick * 1e9) / 1e9);
  });
  protected readonly top = computed(() => costTop(this.steps(), this.view()));
  protected readonly stats = computed(() => {
    const t = this.t();
    const totals = this.totals();
    const top = this.steps().find((step) => step.id === this.top());
    const tokens = formatCount(totals.tokensIn + totals.tokensOut);
    const inOut = t.inOut(formatCount(totals.tokensIn), formatCount(totals.tokensOut));
    const cost = [totals.running ? t.costSoFar : t.totalCost, t.money(totals.cost)];
    const tokenStat = [totals.running ? t.tokensSoFar : t.totalTokens, tokens, inOut];
    return this.view() === 'cost'
      ? [cost, tokenStat, [t.mostExpensive, top?.name ?? t.none, top && t.money(costValue(top, 'cost'))]]
      : [tokenStat, cost, [t.mostTokens, top?.name ?? t.none, top && formatCount(costValue(top, 'tokens'))]];
  });

  protected at(value: number) {
    return frac(value, this.axis().scale);
  }

  protected tickLabel(value: number) {
    return this.view() === 'cost' ? (value === 0 ? '$0' : formatMoney(value)) : value === 0 ? '0' : formatCount(value).replace('.0k', 'k');
  }

  protected setView(next: string | string[]) {
    if (next === 'cost' || next === 'tokens') this.view.set(next);
  }

  protected setOpened(next: string | null) {
    this.opened.set(next);
  }

  protected isFolded(step: CostStep) {
    return (step.children?.length ?? 0) > 0 && this.folded().includes(step.id);
  }

  protected hasDetail(step: CostStep) {
    return step.prompt !== undefined || step.response !== undefined;
  }

  protected isOpen(step: CostStep) {
    return this.hasDetail(step) && step.id === this.opened();
  }

  protected toggle(step: string) {
    const now = this.folded();
    this.folded.set(now.includes(step) ? now.filter((f) => f !== step) : [...now, step]);
  }

  protected stepClass(step: CostStep) {
    return [
      'ds-cost-waterfall__step',
      step.children?.length && 'ds-cost-waterfall__step--group',
      step.id === this.top() && 'ds-cost-waterfall__step--top',
      this.isOpen(step) && 'ds-cost-waterfall__step--open',
      `ds-cost-waterfall__step--${step.status ?? 'done'}`,
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected barClass(step: CostStep, depth: number) {
    return `ds-cost-waterfall__bar ds-cost-waterfall__bar--${step.status ?? 'done'}${depth > 0 ? ' ds-cost-waterfall__bar--sub' : ''}`;
  }

  /** In, Out, Cost and Time; null for a missing figure. */
  protected cells(step: CostStep): (string | null)[] {
    const sum = costSum(step);
    return [
      sum.tokensIn ? formatCount(sum.tokensIn) : null,
      sum.tokensOut ? formatCount(sum.tokensOut) : null,
      sum.cost ? this.t().money(sum.cost) : null,
      step.duration !== undefined ? formatDuration(step.duration) : null,
    ];
  }
}
