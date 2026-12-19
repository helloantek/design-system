import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { nextStep, stepsDone, toggleId } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLine, riCheckLine } from '../internal/remix';
import { DsProgress, DsProgressCircle } from '../progress/progress';

// Styles live in @helloantek/ds-css (classes ds-progress-tracker*); this component renders ds-react's ProgressTracker
// markup and behaviour. The count and the next step come from ds-core (onboarding.ts).

export interface ProgressTrackerStep {
  id: string;
  label: string;
}

export interface ProgressTrackerLabels {
  start: string;
  allSet: string;
  dismiss: string;
  progress: (done: number, total: number) => string;
  fold: (title: string) => string;
  unfold: (title: string) => string;
  done: string;
}

const LABELS: ProgressTrackerLabels = {
  start: 'Start',
  allSet: 'You’re all set.',
  dismiss: 'Dismiss',
  progress: (done, total) => `${done} of ${total} steps done`,
  fold: (title) => `Fold ${title}`,
  unfold: (title) => `Open ${title}`,
  done: 'done',
};

/**
 * Figma pattern "Progress Tracker" (`<ds-progress-tracker>`): a short onboarding checklist that shows how far you
 * are. A count and a bar on top, a row per step that ticks and strikes through when done, and Start on the next step
 * (`start` emits it and marks it done). When every step is done it says so and offers Dismiss. The header folds it
 * into a small bar with a ring and the count, which opens it again.
 *
 *     <ds-progress-tracker title="Getting started" [steps]="steps" [(done)]="done" />
 */
@Component({
  selector: 'ds-progress-tracker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsProgress, DsProgressCircle],
  host: { style: 'display: contents', '[attr.title]': 'null', '[attr.steps]': 'null', '[attr.done]': 'null', '[attr.folded]': 'null', '[attr.labels]': 'null' },
  template: `
    @if (folded()) {
      <section class="ds-progress-tracker ds-progress-tracker--folded" [attr.aria-label]="title()">
        <button type="button" class="ds-progress-tracker__folded" aria-expanded="false" [attr.aria-label]="t().unfold(title())" (click)="folded.set(false)">
          <div dsProgressCircle [value]="count().done" [max]="count().total" [attr.aria-label]="t().progress(count().done, count().total)"></div>
          <span class="ds-progress-tracker__title">{{ title() }}</span>
          <span class="ds-progress-tracker__spacer"></span>
          <span class="ds-progress-tracker__fraction">{{ count().done }}/{{ count().total }}</span>
          <span class="ds-progress-tracker__chevron" aria-hidden="true">${riArrowDownSLine}</span>
        </button>
      </section>
    } @else {
      <section class="ds-progress-tracker" [attr.aria-labelledby]="id + '-title'">
        <button type="button" class="ds-progress-tracker__header" aria-expanded="true" [attr.aria-label]="t().fold(title())" (click)="folded.set(true)">
          <span class="ds-progress-tracker__title" [id]="id + '-title'">{{ title() }}</span>
          <span class="ds-progress-tracker__spacer"></span>
          <span class="ds-progress-tracker__count" aria-hidden="true"><span class="ds-progress-tracker__done">{{ count().done }}</span>/{{ count().total }}</span>
        </button>
        <div class="ds-progress-tracker__bar">
          <div dsProgress [value]="count().done" [max]="count().total" [valueLabel]="false" [aria-label]="t().progress(count().done, count().total)"></div>
        </div>
        <ul class="ds-progress-tracker__steps">
          @for (step of steps(); track step.id) {
            <li [class]="stepClass(step.id)">
              <span [class]="isDone(step.id) ? 'ds-progress-tracker__status ds-progress-tracker__status--done' : 'ds-progress-tracker__status'" aria-hidden="true">
                @if (isDone(step.id)) {
                  ${riCheckLine}
                }
              </span>
              <span class="ds-progress-tracker__label">{{ step.label }}@if (isDone(step.id)) {<span class="ds-progress-tracker__hidden">, {{ t().done }}</span>}</span>
              @if (step.id === next()) {
                <button type="button" dsButton variant="outline" size="xs" (click)="begin(step.id)">{{ t().start }}</button>
              }
            </li>
          }
        </ul>
        @if (next() === null) {
          <div class="ds-progress-tracker__separator" aria-hidden="true"></div>
          <div class="ds-progress-tracker__footer">
            <p class="ds-progress-tracker__all-set">{{ t().allSet }}</p>
            <span class="ds-progress-tracker__spacer"></span>
            <button type="button" dsButton variant="ghost" size="sm" (click)="dismiss.emit()">{{ t().dismiss }}</button>
          </div>
        }
      </section>
    }
  `,
})
export class DsProgressTracker {
  /** "Getting started". */
  readonly title = input.required<string>();
  readonly steps = input.required<ProgressTrackerStep[]>();
  /** The steps done (ids), two-way with `[(done)]`. */
  readonly done = model<string[]>([]);
  /** Folded into a small bar, two-way with `[(folded)]`. */
  readonly folded = model(false);
  readonly labels = input<Partial<ProgressTrackerLabels>>({});
  /** Start on the next step (it is then marked done). */
  readonly start = output<string>();
  /** Dismiss, once every step is done. */
  readonly dismiss = output<void>();

  protected readonly t = computed<ProgressTrackerLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-progress-tracker');
  protected readonly count = computed(() => stepsDone(this.steps(), this.done()));
  protected readonly next = computed(() => nextStep(this.steps(), this.done()));

  protected isDone(id: string) {
    return this.done().includes(id);
  }

  protected stepClass(id: string) {
    return ['ds-progress-tracker__step', this.isDone(id) && 'ds-progress-tracker__step--done', id === this.next() && 'ds-progress-tracker__step--next'].filter(Boolean).join(' ');
  }

  protected begin(id: string) {
    this.start.emit(id);
    this.done.set(toggleId(this.done(), id, true));
  }
}
