import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { experimentBars, experimentLift } from '@helloantek/ds-core';
import { DsBadge, type BadgeColor } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLine, riProgress4Line } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-experiment-card*); this component renders ds-react's ExperimentCard markup.

/** Where the test is: running, too early to tell (still running), done or shipped. */
export type ExperimentPhase = 'running' | 'early' | 'done' | 'shipped';

/** One variant: its letter, its copy, its rate on the metric shown and its lift against the base. */
export interface ExperimentVariant {
  id: string;
  /** "A". */
  letter: string;
  /** "Start free trial". */
  label: string;
  /** Its rate, a number for the bar and as written: 4.2, "4.2%". */
  value: number;
  rate: string;
  /** Its lift against the base, with its sign ("+11.9%", "−4.8%"); the base has none. */
  lift?: string;
  /** Its colour, any CSS colour. */
  color?: string;
}

/** A metric the switch offers. */
export interface ExperimentMetric {
  value: string;
  label: string;
}

export interface ExperimentCardLabels {
  metrics: string;
  base: string;
  running: string;
  done: string;
  shipped: string;
}

const LABELS: ExperimentCardLabels = {
  metrics: 'Metric',
  base: 'Base',
  running: 'Running',
  done: 'Done',
  shipped: 'Shipped',
};

/**
 * Figma pattern "Experiment Card" (`<section dsExperimentCard>`): an A/B test at a glance. Its name, status and day,
 * the leading variant and its lift; a switch between the metrics; a row per variant with its letter, rate, lift
 * against the base (green up, red down) and a bar in its own colour. When the result is clear the winner is marked
 * and can be shipped; early on it says it is too soon and the lifts stay grey.
 *
 *     <section dsExperimentCard name="Signup button copy" phase="done" when="14 of 14 days" leader="B +12.4%" [metrics]="metrics"
 *              [variants]="variants" winner="b" note="B wins with 97% confidence." action="Ship B" (actionClick)="ship()"></section>
 */
@Component({
  selector: 'section[dsExperimentCard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsSpinner, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-experiment-card',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.name]': 'null',
    '[attr.phase]': 'null',
    '[attr.when]': 'null',
    '[attr.leader]': 'null',
    '[attr.metrics]': 'null',
    '[attr.metric]': 'null',
    '[attr.variants]': 'null',
    '[attr.winner]': 'null',
    '[attr.note]': 'null',
    '[attr.action]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-experiment-card__header">
      <span class="ds-experiment-card__tile" aria-hidden="true">${riProgress4Line}</span>
      <div class="ds-experiment-card__heading">
        <h3 class="ds-experiment-card__title" [id]="id + '-title'">{{ name() }}</h3>
        <p [class]="'ds-experiment-card__status ds-experiment-card__status--' + (live() ? 'running' : 'done')">
          @if (live()) {
            <span dsSpinner decorative></span>
          } @else {
            <span class="ds-experiment-card__mark" aria-hidden="true">${riCheckLine}</span>
          }
          <span class="ds-experiment-card__phase">{{ phaseText() }}</span>
          @if (when()) {
            <span>{{ when() }}</span>
          }
        </p>
      </div>
      @if (leader() && phase() !== 'early') {
        <span dsBadge variant="tint" color="green">{{ leader() }}</span>
      }
    </header>
    @if (metrics().length > 0) {
      <div class="ds-experiment-card__metrics">
        <div dsToggleGroup type="single" [attr.aria-label]="t().metrics" [value]="shownMetric()" (valueChange)="setMetric($event)">
          @for (m of metrics(); track m.value) {
            <button dsToggle [value]="m.value">{{ m.label }}</button>
          }
        </div>
      </div>
    }
    <ul class="ds-experiment-card__variants">
      @for (row of rows(); track row.variant.id) {
        <li [class]="row.cls" [attr.data-variant]="row.variant.id" [style.--experiment-color]="row.variant.color">
          <span class="ds-experiment-card__top">
            <span class="ds-experiment-card__letter" aria-hidden="true">{{ row.variant.letter }}</span>
            <span class="ds-experiment-card__label">{{ row.variant.label }}</span>
            <span class="ds-experiment-card__rate">{{ row.variant.rate }}</span>
            <span dsBadge variant="tint" [color]="row.color">{{ row.variant.lift ?? t().base }}</span>
          </span>
          <span class="ds-experiment-card__bar" aria-hidden="true"><span [style.width.%]="row.width"></span></span>
        </li>
      }
    </ul>
    @if (note() || action()) {
      <footer [class]="ship() ? 'ds-experiment-card__footer ds-experiment-card__footer--primary' : 'ds-experiment-card__footer'">
        <p>{{ note() }}</p>
        @if (action()) {
          <button dsButton [variant]="ship() ? 'default' : 'ghost'" size="sm" (click)="actionClick.emit()">{{ action() }}</button>
        }
      </footer>
    }
  `,
})
export class DsExperimentCard {
  /** The test: "Signup button copy". */
  readonly name = input.required<string>();
  readonly phase = input.required<ExperimentPhase>();
  /** When: "Day 9 of 14", "14 of 14 days", "Mar 24". */
  readonly when = input<string>();
  /** The leading variant and its lift, in the header (not shown while it is too early). */
  readonly leader = input<string>();
  readonly metrics = input<ExperimentMetric[]>([]);
  /** The metric shown (two-way bindable; the first by default). */
  readonly metric = model<string | null>(null);
  /** The variants, the base first. */
  readonly variants = input.required<ExperimentVariant[]>();
  /** The variant that won (done or shipped): marked in green. */
  readonly winner = input<string>();
  /** The line in the footer. */
  readonly note = input<string>();
  /** The footer's button (solid to ship a winner). */
  readonly action = input<string>();
  readonly labels = input<Partial<ExperimentCardLabels>>({});
  /** The footer's button. */
  readonly actionClick = output<void>();

  protected readonly id = uniqueId('ds-experiment-card');
  protected readonly t = computed<ExperimentCardLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly live = computed(() => this.phase() === 'running' || this.phase() === 'early');
  protected readonly ship = computed(() => !!this.winner() && this.phase() === 'done');
  protected readonly phaseText = computed(() => (this.live() ? this.t().running : this.phase() === 'shipped' ? this.t().shipped : this.t().done));
  protected readonly shownMetric = computed(() => this.metric() ?? this.metrics()[0]?.value ?? '');
  protected readonly rows = computed(() => {
    const variants = this.variants();
    const bars = experimentBars(variants.map((v) => v.value));
    const early = this.phase() === 'early';
    return variants.map((variant, i) => {
      const way = experimentLift(variant.lift);
      const color: BadgeColor = !variant.lift || early ? 'neutral' : way === 'up' ? 'green' : way === 'down' ? 'red' : 'neutral';
      return {
        variant,
        color,
        width: Math.round(bars[i] * 100000) / 1000,
        cls: variant.id === this.winner() ? 'ds-experiment-card__variant ds-experiment-card__variant--winner' : 'ds-experiment-card__variant',
      };
    });
  });

  protected setMetric(next: string | string[]) {
    if (!next || Array.isArray(next)) return;
    this.metric.set(next);
  }
}
