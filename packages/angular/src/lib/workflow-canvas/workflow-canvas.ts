import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, computed, contentChildren, inject, input, model, output, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { graphKeyTarget, sameLayout, workflowDrag, workflowLabelAt, workflowLayout, workflowLinkState, workflowPath, workflowRoute, type Point, type WorkflowPosition, type WorkflowStepState } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLine, riCloseLine, riGitBranchLine, riLayoutGridLineLead, riPlayLineLead, riRefreshLineLead } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsSwitch } from '../switch/switch';

// Styles live in @helloantek/ds-css (classes ds-workflow-canvas*); this component renders ds-react's WorkflowCanvas.
// Running it is yours: pass the status and each step's state as the run goes.

export type WorkflowStatus = 'live' | 'running' | 'stopped';

/** A step; its icon is `<ng-template dsWorkflowCanvasIcon="<its id>">`, 14 px. */
export interface WorkflowStep {
  id: string;
  /** What the step is: "Trigger", "AI step", "Condition", "Action". */
  kind: string;
  title: string;
  /** Under the title: "Every 5 minutes", "7 of 12 done". Red when the step failed. */
  description?: string;
  /** What the footer says while the step is selected. */
  detail?: string;
}

/** A link from one step to the next; a condition's links carry the answer that takes them ("Yes", "No"). */
export interface WorkflowLink {
  from: string;
  to: string;
  label?: string;
}

export interface WorkflowCanvasLabels {
  status: Record<WorkflowStatus, string>;
  state: Record<WorkflowStepState, string>;
  tidyUp: string;
  run: string;
  running: string;
  retry: string;
  planB: string;
  steps: string;
  branch: (label: string) => string;
}

const LABELS: WorkflowCanvasLabels = {
  status: { live: 'Live', running: 'Running', stopped: 'Stopped' },
  state: { idle: '', running: 'Running', done: 'Done', failed: 'Failed', skipped: 'Skipped' },
  tidyUp: 'Tidy up',
  run: 'Run',
  running: 'Running',
  retry: 'Retry',
  planB: 'Plan B',
  steps: 'Steps',
  branch: (label) => `if ${label}`,
};

const BADGE = { live: 'green', running: 'blue', stopped: 'red' } as const;
const DRAG_START = 3;

/** A step's icon, by the step's id. */
@Directive({ selector: 'ng-template[dsWorkflowCanvasIcon]' })
export class DsWorkflowCanvasIcon {
  readonly name = input.required<string>({ alias: 'dsWorkflowCanvasIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Workflow Canvas" on a native `<section>`: an automation drawn as steps linked left to right, a
 * condition branching into Yes and No. While it runs, the current step pulses and the link to it turns blue; done steps
 * and their links turn green, a broken one red, and a branch the run did not take fades with dashed links. Steps can be
 * dragged; Tidy up puts them back in columns. Clicking a step selects it and the footer tells what it did; arrow keys
 * move between steps.
 *
 *     <section dsWorkflowCanvas name="Ticket replies" status="running" [steps]="steps" [links]="links" [states]="states">
 *       <ng-template dsWorkflowCanvasIcon="trig"><svg …/></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsWorkflowCanvas]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon, DsSpinner, DsSwitch, NgTemplateOutlet],
  host: {
    class: 'ds-workflow-canvas',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.aria-busy]': 'status() === "running" || null',
    '[attr.name]': 'null',
    '[attr.description]': 'null',
    '[attr.status]': 'null',
    '[attr.steps]': 'null',
    '[attr.links]': 'null',
    '[attr.states]': 'null',
    '[attr.statusText]': 'null',
    '[attr.positions]': 'null',
    '[attr.selected]': 'null',
    '[attr.planB]': 'null',
    '[attr.retryLabel]': 'null',
    '[attr.height]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-workflow-canvas__header">
      <span class="ds-workflow-canvas__icon" aria-hidden="true">${riGitBranchLine}</span>
      <h3 [id]="id + '-name'" class="ds-workflow-canvas__name">{{ name() }}</h3>
      @if (description() !== undefined) {
        <span class="ds-workflow-canvas__description">{{ description() }}</span>
      }
      <span dsBadge variant="tint" [color]="badge()">{{ t().status[status()] }}</span>
      <span class="ds-workflow-canvas__actions">
        <button dsButton variant="ghost" size="sm" (click)="tidyUp()">${riLayoutGridLineLead}{{ t().tidyUp }}</button>
        @if (status() === 'stopped') {
          <button dsButton size="sm" (click)="retry.emit()">${riRefreshLineLead}{{ retryLabel() ?? t().retry }}</button>
        } @else {
          <button dsButton size="sm" [disabled]="status() === 'running'" (click)="run.emit()">${riPlayLineLead}{{ status() === 'running' ? t().running : t().run }}</button>
        }
      </span>
    </div>
    <div #canvas class="ds-workflow-canvas__canvas" [style.height.px]="height()" (keydown)="onKeyDown($event)">
      <svg class="ds-workflow-canvas__links" aria-hidden="true">
        @for (link of drawn(); track link.key) {
          <path [attr.class]="'ds-workflow-canvas__link ds-workflow-canvas__link--' + link.state" [attr.d]="link.d" />
        }
      </svg>
      @for (link of drawn(); track link.key) {
        @if (link.label) {
          <span [class]="'ds-workflow-canvas__label' + (link.state === 'skipped' ? ' ds-workflow-canvas__label--skipped' : '')" [style.left.px]="link.at.x" [style.top.px]="link.at.y" aria-hidden="true"><span dsBadge [variant]="link.state === 'done' ? 'tint' : 'soft'" [color]="link.state === 'done' ? 'green' : 'neutral'">{{ link.label }}</span></span>
        }
      }
      <ul class="ds-workflow-canvas__steps" [attr.aria-label]="t().steps">
        @for (step of steps(); track step.id) {
          @let state = stateOf(step.id);
          @let branch = branchOf(step.id);
          <li [class]="'ds-workflow-canvas__item ds-workflow-canvas__item--' + state" [style.left.px]="at(step.id).x" [style.top.px]="at(step.id).y">
            @if (state === 'running') {
              <span class="ds-workflow-canvas__pulse" aria-hidden="true"></span>
              <span class="ds-workflow-canvas__pulse ds-workflow-canvas__pulse--outer" aria-hidden="true"></span>
            }
            <button
              type="button"
              [class]="'ds-workflow-canvas__step ds-workflow-canvas__step--' + state"
              [attr.data-step]="step.id"
              [attr.aria-pressed]="step.id === selected()"
              [attr.aria-current]="state === 'running' ? 'step' : null"
              (click)="onClick(step.id)"
              (pointerdown)="onPointerDown($event, step.id)"
              (pointermove)="onPointerMove($event)"
              (pointerup)="onPointerUp()"
              (pointercancel)="onPointerUp()"
            >
              <span class="ds-workflow-canvas__kind"><span class="ds-workflow-canvas__kind-icon" aria-hidden="true">@if (icons().get(step.id); as icon) {<ng-container [ngTemplateOutlet]="icon" />}</span><span class="ds-workflow-canvas__kind-text">{{ step.kind }}</span>@if (state === 'done') {<span class="ds-workflow-canvas__mark ds-workflow-canvas__mark--done" aria-hidden="true">${riCheckLine}</span>} @else if (state === 'failed') {<span class="ds-workflow-canvas__mark ds-workflow-canvas__mark--failed" aria-hidden="true">${riCloseLine}</span>} @else if (state === 'running') {<span dsSpinner size="sm" decorative></span>}</span>
              <span class="ds-workflow-canvas__title">{{ step.title }}</span>
              @if (step.description !== undefined) {
                <span class="ds-workflow-canvas__step-description">{{ step.description }}</span>
              }
              @if (branch !== undefined) {
                <span class="ds-workflow-canvas__sr">, {{ t().branch(branch) }}</span>
              }
              @if (state !== 'idle') {
                <span class="ds-workflow-canvas__sr">, {{ t().state[state] }}</span>
              }
            </button>
          </li>
        }
      </ul>
    </div>
    <div class="ds-workflow-canvas__footer">
      <p [class]="'ds-workflow-canvas__status' + (status() === 'stopped' && !open() ? ' ds-workflow-canvas__status--stopped' : '')" aria-live="polite">{{ open()?.detail ?? statusText() }}</p>
      <span [id]="id + '-planb'" class="ds-workflow-canvas__plan-b">{{ t().planB }}</span>
      <ds-switch size="sm" [aria-labelledby]="id + '-planb'" [checked]="planB()" (checkedChange)="planB.set($event)" />
    </div>
  `,
})
export class DsWorkflowCanvas {
  readonly name = input.required<string>();
  /** Next to the name: "Answers new support tickets". */
  readonly description = input<string>();
  readonly status = input.required<WorkflowStatus>();
  readonly steps = input<WorkflowStep[]>([]);
  readonly links = input<WorkflowLink[]>([]);
  /** Each step's state in this run; a step left out is idle. */
  readonly states = input<Readonly<Record<string, WorkflowStepState | undefined>>>({});
  /** The footer: how the last run went, or how this one goes. Red when stopped. */
  readonly statusText = input<string>();
  /** Where each step sits (its top left corner); undefined = Tidy up's columns. */
  readonly positions = model<Readonly<Record<string, WorkflowPosition>> | undefined>(undefined);
  /** The selected step (an id), or null. */
  readonly selected = model<string | null>(null);
  /** The Plan B switch: a backup path when the main one fails. */
  readonly planB = model(false);
  /** When stopped, the main button: "Retry 5 tickets". */
  readonly retryLabel = input<string>();
  /** The canvas's height (300). */
  readonly height = input(300);
  readonly labels = input<Partial<WorkflowCanvasLabels>>({});

  readonly run = output<void>();
  readonly retry = output<void>();

  protected readonly id = uniqueId('ds-workflow-canvas');
  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas');
  private readonly iconTemplates = contentChildren(DsWorkflowCanvasIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly t = computed<WorkflowCanvasLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, status: { ...LABELS.status, ...labels.status }, state: { ...LABELS.state, ...labels.state } };
  });
  protected readonly badge = computed(() => BADGE[this.status()]);
  // Figma's 300 px canvas puts the middle row 117 px down, leaving room above for the labels of a top branch.
  private readonly tidy = computed(() =>
    workflowLayout(
      this.steps().map((step) => step.id),
      this.links(),
      { top: Math.round(117 + (this.height() - 300) / 2) },
    ),
  );
  private readonly placed = computed(() => this.positions() ?? this.tidy());
  protected readonly open = computed(() => this.steps().find((step) => step.id === this.selected() && step.detail !== undefined));
  protected readonly drawn = computed(() =>
    this.links().flatMap((link) => {
      const from = this.at(link.from);
      const to = this.at(link.to);
      if (!from || !to) return [];
      const route = workflowRoute(from, to);
      return [{ key: `${link.from}-${link.to}`, label: link.label, state: workflowLinkState(this.states(), link.to), d: workflowPath(route), at: workflowLabelAt(route) }];
    }),
  );

  protected at(step: string): WorkflowPosition {
    return this.placed()[step] ?? this.tidy()[step];
  }

  protected stateOf(step: string): WorkflowStepState {
    return this.states()[step] ?? 'idle';
  }

  protected branchOf(step: string) {
    return this.links().find((link) => link.to === step && link.label)?.label;
  }

  protected tidyUp() {
    if (!sameLayout(this.placed(), this.tidy())) this.positions.set(this.tidy());
  }

  private drag: { step: string; x: number; y: number; from: WorkflowPosition; moved: boolean } | null = null;
  private dragged = false;

  protected onPointerDown(event: PointerEvent, step: string) {
    if (event.button !== 0) return;
    this.drag = { step, x: event.clientX, y: event.clientY, from: this.at(step), moved: false };
    this.dragged = false;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  }

  protected onPointerMove(event: PointerEvent) {
    const d = this.drag;
    if (!d) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_START) return;
    d.moved = true;
    const box = this.canvas().nativeElement;
    const next = workflowDrag(d.from, dx, dy, { width: box.clientWidth, height: box.clientHeight });
    this.positions.set({ ...Object.fromEntries(this.steps().map((step) => [step.id, this.at(step.id)])), [d.step]: next });
  }

  protected onPointerUp() {
    this.dragged = this.drag?.moved ?? false;
    this.drag = null;
  }

  protected onClick(step: string) {
    if (this.dragged) {
      this.dragged = false;
      return;
    }
    this.selected.set(step === this.selected() ? null : step);
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.selected() !== null) {
      event.preventDefault();
      this.selected.set(null);
      return;
    }
    const ids = this.steps().map((step) => step.id);
    const current = ids.indexOf((event.target as HTMLElement).getAttribute?.('data-step') ?? '');
    if (current < 0) return;
    const next = graphKeyTarget(
      ids.map((step) => [this.at(step).x, this.at(step).y] as Point),
      current,
      event.key,
    );
    if (next === null) return;
    event.preventDefault();
    this.canvas()
      .nativeElement.querySelector<HTMLElement>(`[data-step="${CSS.escape(ids[next])}"]`)
      ?.focus();
  }
}
