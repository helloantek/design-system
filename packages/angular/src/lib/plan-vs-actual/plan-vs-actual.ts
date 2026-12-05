import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { formatClock, formatGap, planTimeline } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsSpinner } from '../spinner/spinner';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-plan-vs-actual*); this component renders ds-react's PlanVsActual
// markup.

/** Where a step stands: done, at work, or not started. */
export type PlanVsActualStepStatus = 'done' | 'running' | 'pending';

/** One step of the run, with its times in seconds. */
export interface PlanVsActualStep {
  id: string;
  label: string;
  status: PlanVsActualStepStatus;
  /** Seconds the plan gave it. */
  planned: number;
  /** Seconds it took, once done. */
  actual?: number;
}

export interface PlanVsActualLabels {
  title: string;
  steps: string;
  step: string;
  time: string;
  cost: string;
  plan: string;
  actual: string;
  over: string;
  eta: string;
  finished: string;
  planned: string;
  behind: (gap: string) => string;
  ahead: (gap: string) => string;
  overPlan: (gap: string) => string;
  underPlan: (gap: string) => string;
  onPlan: string;
  status: Record<PlanVsActualStepStatus, string>;
}

const LABELS: PlanVsActualLabels = {
  title: 'Plan vs actual',
  steps: 'Steps',
  step: 'Step',
  time: 'Time',
  cost: 'Cost',
  plan: 'Plan',
  actual: 'Actual',
  over: 'Over plan',
  eta: 'ETA',
  finished: 'Finished',
  planned: 'planned',
  behind: (gap) => `${gap} behind`,
  ahead: (gap) => `${gap} ahead`,
  overPlan: (gap) => `${gap} over plan`,
  underPlan: (gap) => `${gap} under plan`,
  onPlan: 'On plan',
  status: { done: 'Done', running: 'Running', pending: 'Not started' },
};

const pct = (seconds: number, scale: number) => `${Math.round((seconds / scale) * 1e6) / 1e4}%`;

/**
 * Figma pattern "Plan vs Actual" on a native `<section>`: a run's steps on a timeline, the plan as dashed bars and
 * what each step took in blue, time over plan in amber; lines for now, the planned finish and the ETA.
 *
 *     <section dsPlanVsActual task="Migrate the billing tables" [steps]="steps" [now]="108"
 *       [cost]="{ spent: '$0.21', budget: '$0.60' }"></section>
 */
@Component({
  selector: 'section[dsPlanVsActual]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsSpinner],
  host: {
    '[class]': "'ds-plan-vs-actual ds-plan-vs-actual--' + state()",
    '[attr.aria-labelledby]': "task() === undefined ? id + '-title' : id + '-title ' + id + '-task'",
    '[attr.title]': 'null',
    '[attr.task]': 'null',
    '[attr.steps]': 'null',
    '[attr.now]': 'null',
    '[attr.cost]': 'null',
    '[attr.scale]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-plan-vs-actual__header">
      <div class="ds-plan-vs-actual__heading">
        <h3 class="ds-plan-vs-actual__title" [id]="id + '-title'">{{ title() ?? t().title }}</h3>
        @if (task() !== undefined) {
          <p class="ds-plan-vs-actual__task" [id]="id + '-task'">{{ task() }}</p>
        }
      </div>
      <p class="ds-plan-vs-actual__figure">
        <span>{{ t().time }}</span><span class="ds-plan-vs-actual__value">{{ clock(tl().finished ? tl().eta : now()) }}</span><span>/ {{ clock(tl().plan) }}</span>
      </p>
      @if (cost(); as cost) {
        <p class="ds-plan-vs-actual__figure">
          <span>{{ t().cost }}</span><span class="ds-plan-vs-actual__value">{{ cost.spent }}</span><span>/ {{ cost.budget }}</span>
        </p>
      }
      <span dsBadge variant="tint" [color]="gap() > 0 ? 'amber' : 'green'">{{ badge() }}</span>
    </header>
    <div class="ds-plan-vs-actual__chart">
      <div class="ds-plan-vs-actual__grid" aria-hidden="true">
        @for (s of lines(); track s) {
          <span class="ds-plan-vs-actual__gridline" [style.left]="at(s)"></span>
        }
      </div>
      <div class="ds-plan-vs-actual__axis" aria-hidden="true">
        <span class="ds-plan-vs-actual__step-head">{{ t().step }}</span>
        <div class="ds-plan-vs-actual__ticks">
          @for (s of ticks(); track s) {
            <span class="ds-plan-vs-actual__tick" [style.left]="at(s)">{{ clock(s) }}</span>
          }
        </div>
      </div>
      <ol class="ds-plan-vs-actual__rows" [attr.aria-label]="t().steps">
        @for (step of steps(); track step.id; let index = $index) {
          @let row = tl().rows[index];
          <li [attr.data-step]="step.id" [class]="'ds-plan-vs-actual__row ds-plan-vs-actual__row--' + step.status">
            <span class="ds-plan-vs-actual__step">
              <span [class]="'ds-plan-vs-actual__mark ds-plan-vs-actual__mark--' + step.status" role="img" [attr.aria-label]="t().status[step.status]">
                @if (step.status === 'done') {
                  ${riCheckLineHidden}
                }
                @if (step.status === 'running') {
                  <span dsSpinner decorative></span>
                }
              </span>
              <span class="ds-plan-vs-actual__label">{{ step.label }}</span>
            </span>
            <span class="ds-plan-vs-actual__track">
              <span class="ds-plan-vs-actual__planned" [style.left]="at(row.start)" [style.width]="at(row.planned)"></span>
              @if (row.actual !== undefined) {
                <span class="ds-plan-vs-actual__actual" [style.left]="at(row.start)" [style.width]="row.over > 0 ? 'calc(' + at(row.planned) + ' - 2px)' : at(row.actual)"></span>
              }
              @if (row.over > 0) {
                <span class="ds-plan-vs-actual__over" [style.left]="at(row.start + row.planned)" [style.width]="at(row.over)"></span>
              }
              <span class="ds-plan-vs-actual__figures" [style.left]="at(row.end)">
                <span class="ds-plan-vs-actual__time">{{ clock(row.actual ?? row.planned) }}</span>
                <span class="ds-plan-vs-actual__hidden">{{ row.actual === undefined ? t().planned : t().planned + ' ' + clock(row.planned) }}</span>
                @if (row.delta !== undefined) {
                  <span [class]="'ds-plan-vs-actual__delta ds-plan-vs-actual__delta--' + (row.delta > 0 ? 'over' : 'under')">{{ gapText(row.delta) }}</span>
                }
              </span>
            </span>
          </li>
        }
      </ol>
      <div class="ds-plan-vs-actual__lines" aria-hidden="true">
        <span class="ds-plan-vs-actual__plan-line" [style.left]="at(tl().plan)"></span>
        @if (!tl().finished) {
          <span class="ds-plan-vs-actual__eta-line" [style.left]="at(tl().eta)"></span>
          <span class="ds-plan-vs-actual__now" [style.left]="at(now())"></span>
        }
      </div>
    </div>
    <footer class="ds-plan-vs-actual__legend">
      <span class="ds-plan-vs-actual__key"><span class="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--plan"></span>{{ t().plan }}</span>
      <span class="ds-plan-vs-actual__key"><span class="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--actual"></span>{{ t().actual }}</span>
      <span class="ds-plan-vs-actual__key"><span class="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--over"></span>{{ t().over }}</span>
      @if (tl().finished) {
        <span class="ds-plan-vs-actual__key ds-plan-vs-actual__key--finished">{{ t().finished }} {{ clock(tl().eta) }}</span>
      } @else {
        <span class="ds-plan-vs-actual__key ds-plan-vs-actual__key--eta"><span class="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--eta"></span>{{ t().eta }} {{ clock(tl().eta) }}</span>
      }
      <span class="ds-plan-vs-actual__key"><span class="ds-plan-vs-actual__swatch ds-plan-vs-actual__swatch--finish"></span>{{ t().plan }} {{ clock(tl().plan) }}</span>
    </footer>
  `,
})
export class DsPlanVsActual {
  /** What it compares: defaults to "Plan vs actual". */
  readonly title = input<string>();
  /** The run: "Migrate the billing tables". */
  readonly task = input<string>();
  readonly steps = input<PlanVsActualStep[]>([]);
  /** Seconds since the run started. */
  readonly now = input(0);
  /** Spent against the budget, already formatted. */
  readonly cost = input<{ spent: string; budget: string }>();
  /** Seconds the timeline spans; by default a round tick past the plan and the ETA. */
  readonly scale = input<number>();
  readonly labels = input<Partial<PlanVsActualLabels>>({});

  protected readonly id = uniqueId('ds-plan-vs-actual');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly tl = computed(() => planTimeline(this.steps(), this.now(), this.scale()));
  protected readonly gap = computed(() => this.tl().eta - this.tl().plan);
  protected readonly state = computed(() => (this.tl().finished ? 'finished' : this.gap() > 0 ? 'behind' : 'ahead'));
  protected readonly badge = computed(() => {
    const gap = this.gap();
    const t = this.t();
    if (gap === 0) return t.onPlan;
    return (this.tl().finished ? (gap > 0 ? t.overPlan : t.underPlan) : gap > 0 ? t.behind : t.ahead)(formatGap(gap));
  });
  protected readonly lines = computed(() => {
    const { scale, tick } = this.tl();
    return Array.from({ length: Math.floor(scale / tick) + 1 }, (_, i) => i * tick);
  });
  protected readonly ticks = computed(() => this.lines().slice(1, -1));

  protected at(seconds: number) {
    return pct(seconds, this.tl().scale);
  }

  protected clock(seconds: number) {
    return formatClock(seconds);
  }

  protected gapText(seconds: number) {
    return formatGap(seconds, true);
  }
}
