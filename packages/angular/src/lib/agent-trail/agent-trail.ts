import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, computed, input, model, output, signal, viewChild } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsKbd } from '../kbd/kbd';
import { DsIcon, DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowDownSLineIcon, riArrowUpSLineIcon, riCheckLineHidden, riCloseLineHidden, riCornerDownLeftLine, riRefreshLineLead } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-trail*); this component renders ds-react's AgentTrail markup and
// behaviour.

/** Where a step stands: done, at work, waiting for your OK, failed, or not started. */
export type AgentStepStatus = 'done' | 'running' | 'waiting' | 'failed' | 'pending';

/** A sub-step of the step at work: "Created the refund", "Waiting for the bank". */
export interface AgentSubstep {
  id?: string;
  label: string;
  /** `running` is the one going on: a blue dot and the words in the text colour. */
  status?: 'done' | 'running';
  /** A value in mono after the words: an id, a file. */
  detail?: string;
  /** How long it took, or the live time. */
  time?: string;
}

/** One step of the run. */
export interface AgentStep {
  id?: string;
  label: string;
  status: AgentStepStatus;
  /** What the step at work is doing, in blue: "Issuing". Waiting and failed steps say "Waiting for you" and "Failed". */
  activity?: string;
  /** How long it took, or the live timer of the step at work: "4s", "0:12". */
  time?: string;
  /** A step not started yet that will ask for your OK: a dashed amber ring and "Needs you". */
  needsYou?: boolean;
  /** Under a waiting step, what it will do; under a failed one, what went wrong (red). */
  description?: string;
  /** Sub-steps of the step at work. */
  substeps?: AgentSubstep[];
}

export interface AgentTrailLabels {
  steps: string;
  needsYou: string;
  waiting: string;
  failed: string;
  decline: string;
  approve: string;
  retry: string;
  skip: string;
  earlier: (count: number) => string;
  more: (count: number) => string;
  show: string;
  hide: string;
  status: Record<AgentStepStatus, string>;
}

const LABELS: AgentTrailLabels = {
  steps: 'Steps',
  needsYou: 'Needs you',
  waiting: 'Waiting for you',
  failed: 'Failed',
  decline: 'Decline',
  approve: 'Approve',
  retry: 'Retry step',
  skip: 'Skip',
  earlier: (count) => `${count} earlier step${count === 1 ? '' : 's'}`,
  more: (count) => `${count} more step${count === 1 ? '' : 's'}`,
  show: 'Show steps',
  hide: 'Hide steps',
  status: { done: 'Done', running: 'Running', waiting: 'Waiting for you', failed: 'Failed', pending: 'Not started' },
};

type Row = { kind: 'step'; step: AgentStep; index: number } | { kind: 'earlier'; count: number } | { kind: 'more'; count: number };

// The status circle; `kind` is the step's status, or `waiting` for a step not started that will ask.
const MARK = `
  <span class="ds-agent-trail__status ds-agent-trail__status--{{ kind }}" role="img" [attr.aria-label]="label">
    @switch (kind) {
      @case ('done') { ${riCheckLineHidden} }
      @case ('failed') { ${riCloseLineHidden} }
      @case ('running') { <span dsSpinner decorative></span> }
      @case ('waiting') { <svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.25"></circle></svg> }
    }
  </span>`;

/**
 * Figma pattern "Agent Trail" on a native `<section>`: the steps of one agent run as a quiet trail. Done steps green
 * with their time, the step at work with its sub-steps and a live timer, a step that needs you in amber with Decline
 * (Esc, `(decline)`) and its default button (Enter, `(approve)`), a failure in red with Retry step (`(retry)`) and Skip
 * (`(skip)`). `foldDone` / `foldAhead` fold long runs; `status="done"` folds the trail into one line (`[(open)]`).
 *
 *     <section dsAgentTrail title="Refund Ana Silva’s order" meta="3 / 5" [steps]="steps"></section>
 */
@Component({
  selector: 'section[dsAgentTrail]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsKbd, DsIcon, DsLeadingIcon, DsTrailingIcon, DsSpinner],
  host: {
    '[class]': 'classes()',
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.tabindex]': 'waiting() ? -1 : null',
    '(keydown)': 'key($event)',
    '[attr.title]': 'null',
    '[attr.meta]': 'null',
    '[attr.status]': 'null',
    '[attr.steps]': 'null',
    '[attr.foldDone]': 'null',
    '[attr.foldAhead]': 'null',
    '[attr.approveLabel]': 'null',
    '[attr.open]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #mark let-kind="kind" let-label="label">${MARK}</ng-template>
    @if (done()) {
      <div class="ds-agent-trail__summary">
        <ng-container *ngTemplateOutlet="mark; context: { kind: 'done', label: t().status.done }" />
        <h3 class="ds-agent-trail__title" [id]="id + '-title'">{{ title() }}</h3>
        @if (meta() !== undefined) {
          <span class="ds-agent-trail__meta">{{ meta() }}</span>
        }
        <button dsButton variant="ghost" size="xs" [attr.aria-label]="isOpen() ? t().hide : t().show" [attr.aria-expanded]="isOpen()" [attr.aria-controls]="id + '-steps'" (click)="open.set(!isOpen())">
          @if (isOpen()) {
            ${riArrowUpSLineIcon}
          } @else {
            ${riArrowDownSLineIcon}
          }
        </button>
      </div>
    } @else {
      <header class="ds-agent-trail__header">
        <h3 class="ds-agent-trail__title" [id]="id + '-title'">{{ title() }}</h3>
        @if (status() === 'needs-you') {
          <span dsBadge variant="tint" color="amber">{{ t().needsYou }}</span>
        } @else if (status() === 'failed') {
          <span dsBadge variant="tint" color="red">{{ t().failed }}</span>
        } @else if (meta() !== undefined) {
          <span class="ds-agent-trail__meta">{{ meta() }}</span>
        }
      </header>
    }
    <ol #list class="ds-agent-trail__steps" [id]="id + '-steps'" [attr.aria-label]="t().steps" tabindex="-1" [hidden]="!isOpen()">
      @for (row of rows(); track $index) {
        @if (row.kind === 'step') {
          <li [class]="stepClass(row.step)">
            <div class="ds-agent-trail__rail">
              <ng-container *ngTemplateOutlet="mark; context: { kind: markKind(row.step), label: markLabel(row.step) }" />
              <span class="ds-agent-trail__connector" aria-hidden="true"></span>
            </div>
            <div class="ds-agent-trail__body">
              <div class="ds-agent-trail__row">
                <span class="ds-agent-trail__label">{{ row.step.label }}</span>
                @if (activity(row.step); as text) {
                  <span class="ds-agent-trail__activity">{{ text }}</span>
                }
                @if (row.step.status === 'pending' && row.step.needsYou) {
                  <span dsBadge variant="tint" color="amber">{{ t().needsYou }}</span>
                }
                @if (row.step.time !== undefined) {
                  <span class="ds-agent-trail__time">{{ row.step.time }}</span>
                }
              </div>
              @if (row.step.substeps?.length) {
                <ul class="ds-agent-trail__substeps">
                  @for (sub of row.step.substeps; track $index) {
                    <li [class]="sub.status === 'running' ? 'ds-agent-trail__substep ds-agent-trail__substep--running' : 'ds-agent-trail__substep'">
                      <span class="ds-agent-trail__dot" aria-hidden="true"></span>
                      <span class="ds-agent-trail__label">{{ sub.label }}</span>
                      @if (sub.detail !== undefined) {
                        <code class="ds-agent-trail__detail">{{ sub.detail }}</code>
                      }
                      @if (sub.time !== undefined) {
                        <span class="ds-agent-trail__time">{{ sub.time }}</span>
                      }
                    </li>
                  }
                </ul>
              }
              @if (row.step.description !== undefined) {
                <p class="ds-agent-trail__description">{{ row.step.description }}</p>
              }
              @if (row.step.status === 'waiting') {
                <div class="ds-agent-trail__actions">
                  <button dsButton variant="outline" size="sm" aria-keyshortcuts="Escape" (click)="decline.emit()">{{ t().decline }}<kbd dsKbd dsTrailingIcon size="sm">Esc</kbd></button>
                  <button dsButton size="sm" aria-keyshortcuts="Enter" (click)="approve.emit()">{{ approveLabel() ?? t().approve }}<kbd dsKbd dsTrailingIcon size="sm" variant="inverted" label="Enter">${riCornerDownLeftLine}</kbd></button>
                </div>
              }
              @if (row.step.status === 'failed') {
                <div class="ds-agent-trail__actions">
                  <button dsButton variant="outline" size="sm" (click)="retry.emit()">${riRefreshLineLead}{{ t().retry }}</button>
                  <button dsButton variant="ghost" size="sm" (click)="skip.emit()">{{ t().skip }}</button>
                </div>
              }
            </div>
          </li>
        } @else {
          <li [class]="row.kind === 'earlier' ? 'ds-agent-trail__step ds-agent-trail__step--done ds-agent-trail__step--earlier' : 'ds-agent-trail__step ds-agent-trail__step--pending ds-agent-trail__step--more'">
            <div class="ds-agent-trail__rail">
              <ng-container *ngTemplateOutlet="mark; context: { kind: row.kind === 'earlier' ? 'done' : 'pending', label: row.kind === 'earlier' ? t().status.done : t().status.pending }" />
              <span class="ds-agent-trail__connector" aria-hidden="true"></span>
            </div>
            <div class="ds-agent-trail__body">
              @if (row.kind === 'earlier') {
                <button type="button" class="ds-agent-trail__fold" aria-expanded="false" (click)="showEarlierSteps()">{{ t().earlier(row.count) }}${riArrowDownSLineHidden}</button>
              } @else {
                <div class="ds-agent-trail__row">
                  <span class="ds-agent-trail__label">{{ t().more(row.count) }}</span>
                </div>
              }
            </div>
          </li>
        }
      }
    </ol>
  `,
})
export class DsAgentTrail {
  /** What the run is for: "Refund Ana Silva’s order". Done, what it did: "Refunded Ana Silva’s order". */
  readonly title = input.required<string>();
  /** On the right of the title: "3 / 5", "Planning…"; done, "5 steps · 1:32". */
  readonly meta = input<string>();
  /** `needs-you` and `failed` put a badge on the right instead of `meta`; `done` folds the trail into one line. */
  readonly status = input<'working' | 'needs-you' | 'failed' | 'done'>('working');
  readonly steps = input.required<AgentStep[]>();
  /** Shows only the last this many done steps; the earlier ones fold into a row that opens them. */
  readonly foldDone = input<number>();
  /** Shows only this many steps after the step at work; the rest become "2 more steps". */
  readonly foldAhead = input<number>();
  /** The waiting step's default button: "Send email". Defaults to "Approve". */
  readonly approveLabel = input<string>();
  /** Done, open state, two-way with `[(open)]`; it starts folded. */
  readonly open = model(false);
  /** Texts, for other languages. */
  readonly labels = input<Partial<AgentTrailLabels>>({});
  /** The waiting step's Decline (Esc) and default button (Enter). */
  readonly decline = output<void>();
  readonly approve = output<void>();
  /** The failed step's Retry step and Skip. */
  readonly retry = output<void>();
  readonly skip = output<void>();

  protected readonly id = uniqueId('ds-agent-trail');
  private readonly list = viewChild<ElementRef<HTMLOListElement>>('list');
  private readonly showEarlier = signal(false);
  protected readonly t = computed(() => {
    const l = this.labels();
    return { ...LABELS, ...l, status: { ...LABELS.status, ...l.status } };
  });
  protected readonly done = computed(() => this.status() === 'done');
  protected readonly isOpen = computed(() => !this.done() || this.open());
  protected readonly waiting = computed(() => this.steps().some((s) => s.status === 'waiting'));
  protected readonly classes = computed(() =>
    ['ds-agent-trail', this.done() && 'ds-agent-trail--done', this.done() && this.open() && 'ds-agent-trail--open'].filter(Boolean).join(' '),
  );

  /** The rows shown: earlier done steps folded into one, the steps after the shown ones into "N more steps". */
  protected readonly rows = computed<Row[]>(() => {
    const steps = this.steps();
    const foldDone = this.foldDone();
    const foldAhead = this.foldAhead();
    const rows: Row[] = steps.map((step, index) => ({ kind: 'step', step, index }));
    let current = steps.findIndex((s) => s.status !== 'done');
    if (current === -1) current = steps.length;
    let tail: Row[] = [];
    if (foldAhead !== undefined && steps.length - current - 1 > foldAhead + 1) {
      const keep = current + 1 + foldAhead;
      tail = [{ kind: 'more', count: steps.length - keep }];
      rows.splice(keep);
    }
    if (!this.showEarlier() && foldDone !== undefined && current > foldDone + 1) {
      rows.splice(0, current - foldDone, { kind: 'earlier', count: current - foldDone });
    }
    return [...rows, ...tail];
  });

  protected stepClass(step: AgentStep) {
    const current = step.status === 'running' || step.status === 'waiting' || step.status === 'failed';
    return ['ds-agent-trail__step', `ds-agent-trail__step--${step.status}`, current && 'ds-agent-trail__step--current'].filter(Boolean).join(' ');
  }

  protected markKind(step: AgentStep): AgentStepStatus {
    return step.status === 'pending' && step.needsYou ? 'waiting' : step.status;
  }

  protected markLabel(step: AgentStep) {
    return step.status === 'pending' && step.needsYou ? this.t().needsYou : this.t().status[step.status];
  }

  protected activity(step: AgentStep) {
    if (step.status === 'waiting') return step.activity ?? this.t().waiting;
    if (step.status === 'failed') return step.activity ?? this.t().failed;
    return step.status === 'running' ? step.activity : undefined;
  }

  protected showEarlierSteps() {
    this.showEarlier.set(true);
    // The row goes away with the steps it held: focus stays in the trail.
    requestAnimationFrame(() => this.list()?.nativeElement.focus());
  }

  // Esc declines and Enter approves while a step waits and focus is in the trail, except on other controls.
  protected key(event: KeyboardEvent) {
    if (event.defaultPrevented || !this.waiting()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.decline.emit();
    } else if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button, a, input, textarea, select, [contenteditable="true"]')) {
      event.preventDefault();
      this.approve.emit();
    }
  }
}
