import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, effect, inject, input, model, output, untracked } from '@angular/core';
import { agentDockOrder, agentDockRings, agentDockSummary, livePillProgress, progressRing, type AgentDockStatus, type LivePillState, type LivePillStepState } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import {
  riArrowDownSLineHidden,
  riArrowDownSLineIcon,
  riArrowGoBackLineLead,
  riArrowUpSLineHidden,
  riCheckLine,
  riCloseLine,
  riExternalLinkLineTrail,
  riProgress1LineHidden,
  riProgress2LineHidden,
  riProgress3LineHidden,
  riProgress4LineHidden,
  riProgress5LineHidden,
  riProgress6LineHidden,
  riProgress7LineHidden,
  riProgress8LineHidden,
  riRefreshLineLead,
  riStopLine,
  riStopLineLead,
} from '../internal/remix';
import { DsIcon, DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-agent-dock*, ds-live-pill*); these components render ds-react's
// AgentDock and LivePill. Running the agents is yours: pass where each one is as it changes.

export type { AgentDockStatus, LivePillState, LivePillStepState };

const WAITING = '<svg class="ds-agent-dock__waiting" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="7.25" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2"></circle></svg>';

export interface AgentDockAgent {
  id: string;
  name: string;
  status: AgentDockStatus;
  /** What it does now, what it asks while it waits, or what it ended with. */
  step: string;
  /** 0–1, while it runs: its ring and percentage. */
  progress?: number;
  /** When it last changed ("now", "2 min ago"); shown unless it runs. */
  time?: string;
  /** The step just changed: it shimmers on a blue tint. */
  shimmer?: boolean;
}

export interface AgentDockLabels {
  title: string;
  clearDone: string;
  collapse: string;
  needsYou: string;
  approve: string;
  deny: string;
  open: string;
  retry: string;
}

const DOCK_LABELS: AgentDockLabels = {
  title: 'Background agents',
  clearDone: 'Clear done',
  collapse: 'Collapse',
  needsYou: 'Needs you',
  approve: 'Approve',
  deny: 'Deny',
  open: 'Open',
  retry: 'Retry',
};

/**
 * Figma pattern "Agent Dock" on a native `<div>`: background agents gathered in a corner. Folded, a pill with a ring
 * per agent that needs you or runs and a count; open (`[(open)]`), a card with a row per agent, what needs you first:
 * its step, Approve and Deny for its question, Open once done, Retry once failed, and Clear done. Escape folds it.
 *
 *     <div dsAgentDock [agents]="agents" (approve)="approve($event)" (retry)="retry($event)" (clearDone)="clear()"></div>
 */
@Component({
  selector: 'div[dsAgentDock]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsIcon, DsLeadingIcon, DsTrailingIcon],
  host: {
    '[class]': '"ds-agent-dock " + (open() ? "ds-agent-dock--open" : "ds-agent-dock--folded")',
    '(keydown)': 'onKeyDown($event)',
    '[attr.agents]': 'null',
    '[attr.open]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (open()) {
      <section class="ds-agent-dock__panel" [attr.aria-labelledby]="id + '-title'">
        <div class="ds-agent-dock__header">
          <h3 [id]="id + '-title'" class="ds-agent-dock__title">{{ t().title }}</h3>
          @if (summary().done + summary().failed > 0) {
            <button dsButton variant="ghost" size="xs" (click)="clear()">{{ t().clearDone }}</button>
          }
          <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().collapse" aria-expanded="true" (click)="toggle(false)">${riArrowDownSLineIcon}</button>
        </div>
        <ul class="ds-agent-dock__agents">
          @for (agent of rows(); track agent.id) {
            <li [class]="'ds-agent-dock__agent ds-agent-dock__agent--' + agent.status">
              <span class="ds-agent-dock__status">
                @switch (agent.status) {
                  @case ('waiting') {
                    ${WAITING}
                  }
                  @case ('running') {
                    @switch (ring(agent.progress ?? 0)) {
                      @case (1) { ${riProgress1LineHidden} }
                      @case (2) { ${riProgress2LineHidden} }
                      @case (3) { ${riProgress3LineHidden} }
                      @case (4) { ${riProgress4LineHidden} }
                      @case (5) { ${riProgress5LineHidden} }
                      @case (6) { ${riProgress6LineHidden} }
                      @case (7) { ${riProgress7LineHidden} }
                      @case (8) { ${riProgress8LineHidden} }
                    }
                  }
                  @case ('done') {
                    <span class="ds-agent-dock__done" aria-hidden="true">${riCheckLine}</span>
                  }
                  @default {
                    <span class="ds-agent-dock__failed" aria-hidden="true">${riCloseLine}</span>
                  }
                }
              </span>
              <div class="ds-agent-dock__text">
                <div class="ds-agent-dock__top">
                  <span class="ds-agent-dock__name">{{ agent.name }}</span>
                  @if (agent.status === 'waiting') {
                    <span dsBadge variant="tint" color="amber">{{ t().needsYou }}</span>
                  }
                  <span class="ds-agent-dock__meta">{{ agent.status === 'running' ? percent(agent.progress) : agent.time }}</span>
                </div>
                <p [class]="agent.shimmer ? 'ds-agent-dock__step ds-agent-dock__step--shimmer' : 'ds-agent-dock__step'">{{ agent.step }}</p>
                @switch (agent.status) {
                  @case ('waiting') {
                    <div class="ds-agent-dock__actions">
                      <button dsButton size="xs" (click)="approve.emit(agent.id)">{{ t().approve }}</button>
                      <button dsButton variant="outline" size="xs" (click)="deny.emit(agent.id)">{{ t().deny }}</button>
                    </div>
                  }
                  @case ('done') {
                    <div class="ds-agent-dock__actions">
                      <button dsButton variant="outline" size="xs" (click)="openAgent.emit(agent.id)">{{ t().open }}${riExternalLinkLineTrail}</button>
                    </div>
                  }
                  @case ('failed') {
                    <div class="ds-agent-dock__actions">
                      <button dsButton variant="outline" size="xs" (click)="retry.emit(agent.id)">${riRefreshLineLead}{{ t().retry }}</button>
                    </div>
                  }
                }
              </div>
            </li>
          }
        </ul>
      </section>
    } @else {
      <button type="button" class="ds-agent-dock__pill" aria-expanded="false" [attr.aria-label]="t().title + ': ' + summary().label" (click)="toggle(true)">
        <span class="ds-agent-dock__rings" aria-hidden="true">
          @for (agent of rings(); track agent.id) {
            <span class="ds-agent-dock__ring">
              @if (agent.status === 'waiting') {
                ${WAITING}
              } @else {
                @switch (ring(agent.progress ?? 0)) {
                  @case (1) { ${riProgress1LineHidden} }
                  @case (2) { ${riProgress2LineHidden} }
                  @case (3) { ${riProgress3LineHidden} }
                  @case (4) { ${riProgress4LineHidden} }
                  @case (5) { ${riProgress5LineHidden} }
                  @case (6) { ${riProgress6LineHidden} }
                  @case (7) { ${riProgress7LineHidden} }
                  @case (8) { ${riProgress8LineHidden} }
                }
              }
            </span>
          }
        </span>
        @if (summary().lead) {
          <span class="ds-agent-dock__count">{{ summary().lead }}</span>
        }
        @if (summary().needs) {
          <span class="ds-agent-dock__needs">{{ summary().lead ? '· ' + summary().needs : summary().needs }}</span>
        }
        ${riArrowUpSLineHidden}
      </button>
    }
    <span class="ds-agent-dock__live" role="status">{{ summary().needs ?? '' }}</span>
  `,
})
export class DsAgentDock {
  readonly agents = input.required<AgentDockAgent[]>();
  /** Whether the list shows (default: folded to the pill). */
  readonly open = model(false);
  readonly labels = input<Partial<AgentDockLabels>>({});

  readonly approve = output<string>();
  readonly deny = output<string>();
  /** Open on a done agent. */
  readonly openAgent = output<string>();
  readonly retry = output<string>();
  /** Clear done: remove the finished rows. */
  readonly clearDone = output<void>();

  protected readonly id = uniqueId('ds-agent-dock');
  protected readonly t = computed<AgentDockLabels>(() => ({ ...DOCK_LABELS, ...this.labels() }));
  protected readonly summary = computed(() => agentDockSummary(this.agents()));
  protected readonly rows = computed(() => agentDockOrder(this.agents()));
  protected readonly rings = computed(() => agentDockRings(this.agents()));
  protected readonly ring = progressRing;
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected percent(progress?: number) {
    return `${Math.round((progress ?? 0) * 100)}%`;
  }

  // Opening moves focus to Collapse; folding gives it back to the pill.
  protected toggle(next: boolean) {
    this.open.set(next);
    afterNextRender(() => this.host.querySelector<HTMLElement>(next ? '.ds-agent-dock__header > button:last-child' : '.ds-agent-dock__pill')?.focus(), { injector: this.injector });
  }

  // The button goes with the finished rows: focus stays in the dock, on Collapse.
  protected clear() {
    this.clearDone.emit();
    afterNextRender(() => this.host.querySelector<HTMLElement>('.ds-agent-dock__header > button:last-child')?.focus(), { injector: this.injector });
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.open()) {
      event.stopPropagation();
      this.toggle(false);
    }
  }
}

export interface LivePillLabels {
  stop: string;
  hide: string;
  openRun: string;
  undo: string;
  step: (step: number, count: number) => string;
  progress: (step: number, count: number) => string;
  states: Record<LivePillStepState, string>;
}

const PILL_LABELS: LivePillLabels = {
  stop: 'Stop',
  hide: 'Hide',
  openRun: 'Open run',
  undo: 'Undo',
  step: (s, n) => `Step ${s} of ${n}`,
  progress: (s, n) => `${s} of ${n}`,
  states: { done: 'Done', running: 'Running', upcoming: 'Upcoming' },
};

/**
 * Figma pattern "Agent Dock", Live Pill, on a native `<div>`: one agent's run in an app header, a dark pill with the
 * agent, what it does and how far it got. It opens a card (`[(expanded)]`) with the steps, a progress bar, Stop, Hide
 * and Open run (Escape, Hide or a press outside closes it); when the run ends the pill shows the result, with Undo.
 * The pill's glyph is its content.
 *
 *     <div dsLivePill agent="Front Desk" activity="Moving 3 visits" task="Move Thursday's visits to Friday" [steps]="steps" [current]="1"><svg …></svg></div>
 */
@Component({
  selector: 'div[dsLivePill]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsLeadingIcon, DsSpinner, DsTrailingIcon, NgTemplateOutlet],
  host: {
    '[class]': 'classes()',
    '(keydown)': 'onKeyDown($event)',
    '[attr.agent]': 'null',
    '[attr.activity]': 'null',
    '[attr.task]': 'null',
    '[attr.steps]': 'null',
    '[attr.current]': 'null',
    '[attr.started]': 'null',
    '[attr.state]': 'null',
    '[attr.result]': 'null',
    '[attr.expanded]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (running()) {
      <button type="button" class="ds-live-pill__pill" [attr.aria-expanded]="shown()" [attr.aria-controls]="id + '-card'" (click)="expanded.set(!shown())">
        <span class="ds-live-pill__icon" aria-hidden="true"><ng-container *ngTemplateOutlet="glyph" /></span>
        <span class="ds-live-pill__text">
          <span class="ds-live-pill__top">
            <span class="ds-live-pill__agent">{{ agent() }}</span>
            @if (activity() !== undefined) {
              <span class="ds-live-pill__activity">{{ activity() }}</span>
            }
          </span>
          <span class="ds-live-pill__step">
            <span class="ds-live-pill__track" aria-hidden="true"><span class="ds-live-pill__fill" [style.width.%]="progress().share * 100"></span></span>
            <span>{{ stepText() }}</span>
          </span>
        </span>
        @if (shown()) {
          ${riArrowUpSLineHidden}
        } @else {
          ${riArrowDownSLineHidden}
        }
      </button>
    } @else {
      <div class="ds-live-pill__pill">
        <span class="ds-live-pill__icon" aria-hidden="true">
          @if (state() === 'done') {
            ${riCheckLine}
          } @else {
            ${riStopLine}
          }
        </span>
        <span class="ds-live-pill__text">
          <span class="ds-live-pill__top"><span class="ds-live-pill__agent">{{ result() }}</span></span>
        </span>
        <button dsButton variant="outline" (click)="undo.emit()">${riArrowGoBackLineLead}{{ t().undo }}</button>
      </div>
    }
    @if (shown()) {
      <section [id]="id + '-card'" class="ds-live-pill__card" [attr.aria-labelledby]="id + '-task'">
        <div class="ds-live-pill__header">
          <div class="ds-live-pill__name">
            <span [id]="id + '-task'" class="ds-live-pill__task">{{ task() }}</span>
            @if (started() !== undefined) {
              <span class="ds-live-pill__started">{{ started() }}</span>
            }
          </div>
          <button dsButton variant="outline" size="xs" (click)="stop.emit()">${riStopLineLead}{{ t().stop }}</button>
        </div>
        <ol class="ds-live-pill__steps">
          @for (step of steps(); track $index; let i = $index) {
            <li [class]="'ds-live-pill__card-step ds-live-pill__card-step--' + progress().states[i]">
              @switch (progress().states[i]) {
                @case ('done') {
                  <span class="ds-live-pill__done" aria-hidden="true">${riCheckLine}</span>
                }
                @case ('running') {
                  <span dsSpinner size="lg" decorative></span>
                }
                @default {
                  <span class="ds-live-pill__upcoming" aria-hidden="true"></span>
                }
              }
              <span><span class="ds-live-pill__live">{{ t().states[progress().states[i]] }}: </span>{{ step }}</span>
            </li>
          }
        </ol>
        <div class="ds-live-pill__progress" role="progressbar" [attr.aria-label]="task()" aria-valuemin="0" [attr.aria-valuemax]="progress().count" [attr.aria-valuenow]="progress().step" [attr.aria-valuetext]="stepText()">
          <span class="ds-live-pill__bar"><span class="ds-live-pill__bar-fill" [style.width.%]="progress().share * 100"></span></span>
          <span>{{ t().progress(progress().step, progress().count) }}</span>
        </div>
        <div class="ds-live-pill__footer">
          <button dsButton variant="ghost" size="sm" (click)="close()">{{ t().hide }}</button>
          <button dsButton variant="outline" size="sm" (click)="openRun.emit()">{{ t().openRun }}${riExternalLinkLineTrail}</button>
        </div>
      </section>
    }
    <span class="ds-live-pill__live" role="status">{{ running() ? stepText() + ': ' + (steps()[progress().step - 1] ?? '') : result() }}</span>
    <ng-template #glyph><ng-content /></ng-template>
  `,
})
export class DsLivePill {
  /** Who works: "Front Desk". */
  readonly agent = input.required<string>();
  /** What it does (it gives way first in a tight slot). */
  readonly activity = input<string>();
  /** The card's heading. */
  readonly task = input.required<string>();
  readonly steps = input<string[]>([]);
  /** The step it works on (0-based; the ones before it are done). */
  readonly current = input(0);
  readonly started = input<string>();
  readonly state = input<LivePillState>('running');
  /** Once it ends: "3 visits moved". */
  readonly result = input<string>();
  /** Whether the card shows. */
  readonly expanded = model(false);
  readonly labels = input<Partial<LivePillLabels>>({});

  readonly stop = output<void>();
  readonly openRun = output<void>();
  readonly undo = output<void>();

  protected readonly id = uniqueId('ds-live-pill');
  protected readonly t = computed<LivePillLabels>(() => ({ ...PILL_LABELS, ...this.labels() }));
  protected readonly running = computed(() => this.state() === 'running');
  protected readonly shown = computed(() => this.running() && this.expanded());
  protected readonly progress = computed(() => livePillProgress(this.steps().length, this.current(), this.state()));
  protected readonly stepText = computed(() => this.t().step(this.progress().step, this.progress().count));
  protected readonly classes = computed(() => `ds-live-pill ds-live-pill--${this.state()}${this.shown() ? ' ds-live-pill--open' : ''}`);
  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  constructor() {
    // The card closes when the run ends; if focus was in it, it moves to Undo.
    let wasRunning = true;
    effect(() => {
      const running = this.running();
      untracked(() => {
        if (wasRunning && !running) {
          const inside = this.host.contains(document.activeElement);
          if (this.expanded()) this.expanded.set(false);
          if (inside) afterNextRender(() => this.host.querySelector<HTMLElement>('.ds-live-pill__pill > button')?.focus(), { injector: this.injector });
        }
        wasRunning = running;
      });
    });
    // A press outside closes the card.
    const onDown = (event: PointerEvent) => {
      if (this.shown() && !this.host.contains(event.target as Node)) this.expanded.set(false);
    };
    document.addEventListener('pointerdown', onDown);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('pointerdown', onDown));
  }

  protected close() {
    const inside = this.host.contains(document.activeElement);
    this.expanded.set(false);
    if (inside) afterNextRender(() => this.host.querySelector<HTMLElement>('.ds-live-pill__pill')?.focus(), { injector: this.injector });
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.shown()) {
      event.stopPropagation();
      this.close();
    }
  }
}
