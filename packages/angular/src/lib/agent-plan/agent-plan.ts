import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, input, linkedSignal, model, output, signal } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { DsKbd, DsKbdGroup } from '../kbd/kbd';
import { DsIcon, DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { uniqueId } from '../internal/ids';
import {
  riAddLineHidden,
  riCheckLineHidden,
  riCloseLineHidden,
  riCommandLine,
  riCornerDownLeftLine,
  riDeleteBinLineIcon,
  riDraggable,
  riDraggableHidden,
  riPauseLineLead,
  riPencilLineLead,
  riRefreshLineLead,
} from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-plan*); this component renders ds-react's AgentPlan markup and
// behaviour.

/** Where the plan stands: to review before it starts, running, stopped by a failed step, or done. */
export type AgentPlanStatus = 'review' | 'running' | 'failed' | 'done';

/** Where a step stands while the plan runs. */
export type AgentPlanStepStatus = 'pending' | 'running' | 'done' | 'failed';

/** One step of the plan. */
export interface AgentPlanStep {
  id: string;
  /** What it does: "Export every article". */
  label: string;
  /** What it covers: "312 articles with their images". */
  description?: string;
  /** The tool it uses, in a badge: "drive.export". */
  tool?: string;
  /** While the plan runs; "pending" by default. */
  status?: AgentPlanStepStatus;
  /** Next to the name while it runs: "Importing" (failed: "Failed" by default). */
  activity?: string;
  /** How long it took, or has run: "48s". */
  time?: string;
  /** Failed: why, in words. */
  error?: string;
}

export interface AgentPlanLabels {
  plan: (steps: number) => string;
  steps: string;
  reorder: string;
  renaming: string;
  drop: (position: number) => string;
  progress: (done: number, total: number) => string;
  allDone: (total: number) => string;
  move: (position: number) => string;
  moved: (position: number) => string;
  rename: (position: number) => string;
  remove: (position: number) => string;
  add: string;
  newStep: string;
  cancel: string;
  run: string;
  pause: string;
  edit: string;
  runAgain: string;
  retry: string;
  failed: string;
}

const LABELS: AgentPlanLabels = {
  plan: (n) => `Plan · ${n} ${n === 1 ? 'step' : 'steps'}`,
  steps: 'Steps',
  reorder: 'Drag to reorder',
  renaming: 'Enter to save · Esc to cancel',
  drop: (n) => `Drop to move step ${n}`,
  progress: (done, total) => `${done} of ${total} done`,
  allDone: (n) => `All ${n} steps done`,
  move: (n) => `Move step ${n}`,
  moved: (n) => `Moved to step ${n}`,
  rename: (n) => `Rename step ${n}`,
  remove: (n) => `Remove step ${n}`,
  add: 'Add step',
  newStep: 'New step',
  cancel: 'Cancel',
  run: 'Run plan',
  pause: 'Pause',
  edit: 'Edit plan',
  runAgain: 'Run again',
  retry: 'Retry from here',
  failed: 'Failed',
};

interface Drag {
  id: string;
  over: number;
  top: number;
}

// A step's name and what it is doing, then what it covers and the tool, or (failed) why with Retry from here.
const TEXT = `
  <div class="ds-agent-plan__text">
    <div class="ds-agent-plan__row">
      @if (review() && !lifted) {
        <button type="button" class="ds-agent-plan__label" [attr.aria-label]="step.label + ', ' + t().rename(position)" (dblclick)="startRename(step.id)" (click)="$event.detail === 0 && startRename(step.id)">{{ step.label }}</button>
      } @else {
        <span class="ds-agent-plan__label">{{ step.label }}</span>
      }
      @if (!review() && (step.status ?? 'pending') !== 'pending' && step.status !== 'done' && activity(step) !== undefined) {
        <span class="ds-agent-plan__activity">{{ activity(step) }}</span>
      }
      @if (!review() && step.time !== undefined) {
        <span class="ds-agent-plan__time">{{ step.time }}</span>
      }
    </div>
    @if (step.status === 'failed' && !review()) {
      @if (step.error !== undefined) {
        <p class="ds-agent-plan__error">{{ step.error }}</p>
      }
      <div class="ds-agent-plan__actions">
        <button dsButton variant="outline" size="xs" (click)="retry.emit(step.id)">${riRefreshLineLead}{{ t().retry }}</button>
        @if (stepAction() !== undefined) {
          <button dsButton variant="ghost" size="xs" (click)="stepActionClick.emit(step.id)">{{ stepAction() }}</button>
        }
      </div>
    } @else if (status() !== 'done' && (step.description !== undefined || step.tool !== undefined)) {
      <div class="ds-agent-plan__detail">
        <span class="ds-agent-plan__description">{{ step.description }}</span>
        @if (step.tool !== undefined) {
          <span dsBadge variant="tint" color="neutral">{{ step.tool }}</span>
        }
      </div>
    }
  </div>`;

/**
 * Figma pattern "Agent Plan" on a native `<section>`: the steps an agent means to take, to review before it starts and
 * to follow while it runs. In review (`status="review"`) a double-click (or Enter) on a step's name renames it, its
 * grip moves it (drag it, or ArrowUp / ArrowDown on it), Remove takes it out and Add step adds one, all through
 * `[(steps)]`; Run plan (⌘↵) emits `(run)` with the steps. Running, each step is done, running or still to do, with its
 * time; failed, the step that stopped it says why, with Retry from here (`(retry)`, its id) and `stepAction`
 * (`(stepActionClick)`); the footer emits `(cancel)`, `(pause)`, `(edit)` and `(runAgain)`.
 *
 *     <section dsAgentPlan title="Move the help center" summary="~6 min" [(steps)]="steps" (run)="start($event)"></section>
 */
@Component({
  selector: 'section[dsAgentPlan]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsInput, DsKbd, DsKbdGroup, DsIcon, DsLeadingIcon, DsTrailingIcon, DsSpinner],
  host: {
    '[class]': "'ds-agent-plan ds-agent-plan--' + status()",
    '[attr.aria-labelledby]': "id + '-title'",
    '(keydown)': 'key($event)',
    '[attr.title]': 'null',
    '[attr.steps]': 'null',
    '[attr.status]': 'null',
    '[attr.summary]': 'null',
    '[attr.renaming]': 'null',
    '[attr.stepAction]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-agent-plan__header">
      <p class="ds-agent-plan__meta">
        <span>{{ t().plan(steps().length) }}</span>
        @if (summary() !== undefined) {
          <span class="ds-agent-plan__summary">{{ summary() }}</span>
        }
      </p>
      <h3 class="ds-agent-plan__title" [id]="id + '-title'">{{ title() }}</h3>
    </header>
    <ol class="ds-agent-plan__steps" [attr.aria-label]="t().steps">
      @for (step of listed(); track step.id; let index = $index) {
        @let position = index + 1;
        @let lifted = false;
        @if (drag()?.over === index) {
          <li class="ds-agent-plan__drop" aria-hidden="true"></li>
        }
        @if (review() && editing() === step.id) {
          <li class="ds-agent-plan__step" [attr.data-step]="step.id">
            <span class="ds-agent-plan__number" aria-hidden="true">{{ position }}</span>
            <ds-input [aria-label]="t().rename(position)" [value]="step.label" (keydown)="renameKey($event, step.id)" (focusout)="editing() === step.id && rename(step.id, $any($event.target).value)" />
          </li>
        } @else {
          <li [class]="review() ? 'ds-agent-plan__step' : 'ds-agent-plan__step ds-agent-plan__step--' + (step.status ?? 'pending')" [attr.data-step]="step.id">
            @if (review()) {
              <button type="button" class="ds-agent-plan__grip" [attr.aria-label]="t().move(position)" aria-keyshortcuts="ArrowUp ArrowDown" (pointerdown)="startDrag($event, step)" (keydown)="gripKey($event, index)">${riDraggableHidden}</button>
              <span class="ds-agent-plan__number" aria-hidden="true">{{ position }}</span>
            } @else {
              <span class="ds-agent-plan__mark">
                @switch (step.status) {
                  @case ('done') { ${riCheckLineHidden} }
                  @case ('failed') { ${riCloseLineHidden} }
                  @case ('running') { <span dsSpinner decorative></span> }
                }
              </span>
            }
            ${TEXT}
            @if (review()) {
              <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().remove(position)" class="ds-agent-plan__remove" (click)="remove(index)">${riDeleteBinLineIcon}</button>
            }
          </li>
        }
      }
      @if (drag()?.over === listed().length) {
        <li class="ds-agent-plan__drop" aria-hidden="true"></li>
      }
      @if (review()) {
        <li>
          <button type="button" class="ds-agent-plan__add" (click)="add()">${riAddLineHidden}{{ t().add }}</button>
        </li>
      }
    </ol>
    <footer class="ds-agent-plan__footer">
      <span class="ds-agent-plan__hint" role="status">{{ hint() }}</span>
      @if (review()) {
        <button dsButton variant="ghost" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
        <button dsButton size="sm" aria-keyshortcuts="Meta+Enter Control+Enter" (click)="run.emit(steps())">
          {{ t().run }}<kbd dsKbdGroup dsTrailingIcon><kbd dsKbd size="sm" variant="inverted" label="Command">${riCommandLine}</kbd><kbd dsKbd size="sm" variant="inverted" label="Enter">${riCornerDownLeftLine}</kbd></kbd>
        </button>
      }
      @if (status() === 'running') {
        <button dsButton variant="ghost" size="sm" (click)="pause.emit()">${riPauseLineLead}{{ t().pause }}</button>
      }
      @if (status() === 'failed') {
        <button dsButton variant="ghost" size="sm" (click)="edit.emit()">${riPencilLineLead}{{ t().edit }}</button>
      }
      @if (status() === 'running' || status() === 'failed') {
        <button dsButton variant="outline" size="sm" (click)="cancel.emit()">{{ t().cancel }}</button>
      }
      @if (status() === 'done') {
        <button dsButton variant="ghost" size="sm" (click)="runAgain.emit()">${riRefreshLineLead}{{ t().runAgain }}</button>
      }
    </footer>
    @if (dragged(); as step) {
      @let position = steps().indexOf(step) + 1;
      @let lifted = true;
      <div class="ds-agent-plan__step ds-agent-plan__step--lifted" aria-hidden="true" [style.top.px]="drag()!.top">
        <span class="ds-agent-plan__grip">${riDraggable}</span>
        <span class="ds-agent-plan__number">{{ position }}</span>
        ${TEXT}
      </div>
    }
  `,
})
export class DsAgentPlan {
  /** What the plan is for: "Move the help center to the new domain". */
  readonly title = input.required<string>();
  /** The steps, in order, two-way with `[(steps)]`: renamed, moved, removed or added in review. */
  readonly steps = model<AgentPlanStep[]>([]);
  readonly status = input<AgentPlanStatus>('review');
  /** Top right: "~6 min" in review, "Running · 2:02", "Stopped at step 4", "Done in 5:13" (in the status's colour). */
  readonly summary = input<string>();
  /** In review: the step (id) whose name starts in an Input. */
  readonly renaming = input<string>();
  /** Failed: a second button on the failed step, e.g. "Show links"; emits `(stepActionClick)`. */
  readonly stepAction = input<string>();
  /** Texts, for other languages. */
  readonly labels = input<Partial<AgentPlanLabels>>({});
  /** Review: Run plan (⌘↵), with the steps. */
  readonly run = output<AgentPlanStep[]>();
  /** Cancel (review, running, failed). */
  readonly cancel = output<void>();
  readonly pause = output<void>();
  /** Failed: Retry from here, with the failed step's id. */
  readonly retry = output<string>();
  readonly stepActionClick = output<string>();
  readonly edit = output<void>();
  readonly runAgain = output<void>();

  protected readonly id = uniqueId('ds-agent-plan');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly review = computed(() => this.status() === 'review');
  /** The step whose name is in an Input. */
  protected readonly editing = linkedSignal<string | null>(() => this.renaming() ?? null);
  protected readonly drag = signal<Drag | null>(null);
  protected readonly moved = signal<number | null>(null);
  protected readonly dragged = computed(() => {
    const drag = this.drag();
    return drag ? this.steps().find((s) => s.id === drag.id) : undefined;
  });
  protected readonly listed = computed(() => {
    const dragged = this.dragged();
    return dragged ? this.steps().filter((s) => s !== dragged) : this.steps();
  });
  protected readonly hint = computed(() => {
    const t = this.t();
    const steps = this.steps();
    const drag = this.drag();
    const done = steps.filter((s) => s.status === 'done').length;
    if (this.editing() !== null && this.review()) return t.renaming;
    if (drag) return t.drop(drag.over + 1);
    if (this.review()) return this.moved() !== null ? t.moved(this.moved()!) : t.reorder;
    return done === steps.length ? t.allDone(steps.length) : t.progress(done, steps.length);
  });

  protected activity(step: AgentPlanStep) {
    return step.activity ?? (step.status === 'failed' ? this.t().failed : undefined);
  }

  /** After a move, a removal or a rename, focus goes back to the step's grip (or name), or to Add step. */
  private focusAfterRender(selector: string) {
    afterNextRender(() => this.host.querySelector<HTMLElement>(selector)?.focus(), { injector: this.injector });
  }

  private move(from: number, to: number) {
    const steps = this.steps();
    if (to < 0 || to >= steps.length || to === from) return;
    const next = [...steps];
    const [step] = next.splice(from, 1);
    next.splice(to, 0, step);
    this.steps.set(next);
    this.moved.set(to + 1);
    this.focusAfterRender(`[data-step="${CSS.escape(step.id)}"] .ds-agent-plan__grip`);
  }

  protected remove(index: number) {
    const next = this.steps().filter((_, i) => i !== index);
    this.steps.set(next);
    const after = next[index] ?? next[index - 1];
    this.focusAfterRender(after ? `[data-step="${CSS.escape(after.id)}"] .ds-agent-plan__label` : '.ds-agent-plan__add');
  }

  protected startRename(stepId: string) {
    this.editing.set(stepId);
    this.focusAfterRender(`[data-step="${CSS.escape(stepId)}"] .ds-input__native`);
  }

  protected rename(stepId: string, label: string) {
    this.editing.set(null);
    const trimmed = label.trim();
    if (trimmed && this.steps().some((s) => s.id === stepId && s.label !== trimmed)) this.steps.set(this.steps().map((s) => (s.id === stepId ? { ...s, label: trimmed } : s)));
    this.focusAfterRender(`[data-step="${CSS.escape(stepId)}"] .ds-agent-plan__label`);
  }

  protected renameKey(event: KeyboardEvent, stepId: string) {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.rename(stepId, (event.target as HTMLInputElement).value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.editing.set(null);
      this.focusAfterRender(`[data-step="${CSS.escape(stepId)}"] .ds-agent-plan__label`);
    }
  }

  protected add() {
    const step: AgentPlanStep = {
      id: `${this.id}-${Date.now().toString(36)}`,
      label: this.t().newStep,
    };
    this.steps.set([...this.steps(), step]);
    this.startRename(step.id);
  }

  protected gripKey(event: KeyboardEvent, index: number) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.move(index, index + (event.key === 'ArrowUp' ? -1 : 1));
    }
  }

  /** Pointer drag on a grip: the step lifts, follows the pointer and lands where the blue line is. */
  protected startDrag(event: PointerEvent, step: AgentPlanStep) {
    const grip = event.currentTarget as HTMLButtonElement;
    const row = grip.closest('li');
    if (event.button !== 0 || !row) return;
    event.preventDefault();
    const card = this.host.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    const offset = event.clientY - box.top;
    // The other steps' middles, measured once: the lifted step leaves its place.
    const middles = [...this.host.querySelectorAll<HTMLElement>('.ds-agent-plan__steps > [data-step]')]
      .filter((li) => li !== row)
      .map((li) => {
        const r = li.getBoundingClientRect();
        return r.top + r.height / 2;
      });
    const index = this.steps().indexOf(step);
    this.drag.set({ id: step.id, over: index, top: box.top - card.top });
    const onMove = (e: PointerEvent) =>
      this.drag.set({
        id: step.id,
        over: middles.filter((m) => m < e.clientY).length,
        top: e.clientY - offset - card.top,
      });
    const finish = (commit: boolean) => (e: PointerEvent | KeyboardEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', esc, true);
      this.drag.set(null);
      if (commit && 'clientY' in e) this.move(index, middles.filter((m) => m < e.clientY).length);
      else this.focusAfterRender(`[data-step="${CSS.escape(step.id)}"] .ds-agent-plan__grip`);
    };
    const up = finish(true);
    const cancel = finish(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      cancel(e);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', esc, true);
  }

  /** ⌘↵ (Ctrl+Enter) runs the plan from anywhere in the card, unless a name is being edited. */
  protected key(event: KeyboardEvent) {
    if (event.defaultPrevented || !this.review() || this.editing() !== null) return;
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      this.run.emit(this.steps());
    }
  }
}
