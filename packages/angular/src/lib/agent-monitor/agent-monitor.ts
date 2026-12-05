import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, linkedSignal, model, output } from '@angular/core';
import { DsBadge, type BadgeColor } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsKbd } from '../kbd/kbd';
import { DsPopover, DsPopoverTrigger } from '../popover/popover';
import { DsIcon, DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { uniqueId } from '../internal/ids';
import {
  riArrowDownSLineIcon,
  riArrowRightSLineTrail,
  riCheckLineHidden,
  riCloseLineLead,
  riCornerDownLeftLine,
  riErrorWarningLineHidden,
  riPauseLineHidden,
  riPauseLineLead,
  riPlayLineLead,
  riRefreshLineLead,
  riRobotLine,
} from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-monitor*); this component renders ds-react's AgentMonitor markup
// and behaviour.

/** Where the agent stands. */
export type AgentMonitorStatus = 'running' | 'needs-you' | 'paused' | 'finished' | 'failed';

/** A finished step: the tool it used, what it did, how long it took; a click opens its details. */
export interface AgentMonitorStep {
  id?: string;
  label: string;
  /** The tool's name, the title of the details: "GitHub". Its logo: an `<ng-template dsAgentMonitorIcon="GitHub">`. */
  tool?: string;
  /** How long it took: "1.9s". */
  time?: string;
  /** The same in seconds, for its length on the time strip. */
  seconds?: number;
  /** In the details: what it did. */
  description?: string;
  /** In the details, in mono: the value it worked on. */
  detail?: string;
}

/** What the well shows: the step it is on and its clock; paused, where it stopped; finished, the outcome; failed, why. */
export interface AgentMonitorNow {
  label: string;
  /** The tool it uses while it runs, for its logo (the tile shows pause, check or warning in the other states). */
  tool?: string;
  /** "0:42"; paused, how long it has waited. */
  clock?: string;
  /** How long the step has run, for the current segment of the time strip. */
  seconds?: number;
}

/** What it asks your OK for: "Ready to publish v4.2.0" and the exact command. */
export interface AgentMonitorAsk {
  title: string;
  /** The tool, for its logo. */
  tool?: string;
  command: string;
}

export interface AgentMonitorLabels {
  status: Record<AgentMonitorStatus, string>;
  steps: string;
  fold: string;
  unfold: string;
  decline: string;
  allow: string;
  pause: string;
  resume: string;
  cancel: string;
  retry: string;
  runAgain: string;
  log: string;
}

const LABELS: AgentMonitorLabels = {
  status: { running: 'Running', 'needs-you': 'Needs you', paused: 'Paused', finished: 'Finished', failed: 'Failed' },
  steps: 'Finished steps',
  fold: 'Fold',
  unfold: 'Unfold',
  decline: 'Decline',
  allow: 'Allow',
  pause: 'Pause',
  resume: 'Resume',
  cancel: 'Cancel',
  retry: 'Retry',
  runAgain: 'Run again',
  log: 'Log',
};

const BADGE: Record<AgentMonitorStatus, BadgeColor> = { running: 'blue', 'needs-you': 'amber', paused: 'neutral', finished: 'green', failed: 'red' };

/** A tool's logo, in `currentColor`: `<ng-template dsAgentMonitorIcon="GitHub"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentMonitorIcon]' })
export class DsAgentMonitorIcon {
  /** The `tool` it belongs to. */
  readonly tool = input.required<string>({ alias: 'dsAgentMonitorIcon' });
  readonly template = inject(TemplateRef);
}

// The tile's icon in the states that are not running.
const STATUS_ICON = `
  @switch (status()) {
    @case ('paused') { ${riPauseLineHidden} }
    @case ('finished') { ${riCheckLineHidden} }
    @case ('failed') { ${riErrorWarningLineHidden} }
    @case ('needs-you') { ${riErrorWarningLineHidden} }
  }`;

/**
 * Figma pattern "Agent Monitor" on a native `<section>`: one agent at work, as a compact card. Who it is, the bill so
 * far and its status; the step it is on and its clock (`now`), or the outcome, or why it failed; a time strip; the last
 * `shownSteps` finished steps, each opening its details. When it needs your OK (`ask`) it shows the exact command with
 * Decline (Esc, `(decline)`) and Allow (Enter, `(allow)`). The footer emits `(pause)`, `(resume)`, `(cancel)`,
 * `(retry)`, `(runAgain)` and `(log)`. The chevron folds it into one bar (`[(open)]`).
 *
 *     <section dsAgentMonitor name="Release agent" cost="$0.04" [now]="now" [steps]="steps" progress="4 / 6">
 *       <ng-template dsAgentMonitorIcon="GitHub"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentMonitor]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsKbd, DsIcon, DsLeadingIcon, DsTrailingIcon, DsSpinner, DsPopover, DsPopoverTrigger],
  host: {
    '[class]': 'classes()',
    '[attr.aria-labelledby]': "id + '-name'",
    '[attr.tabindex]': 'asking() ? -1 : null',
    '(keydown)': 'key($event)',
    '[attr.name]': 'null',
    '[attr.description]': 'null',
    '[attr.cost]': 'null',
    '[attr.status]': 'null',
    '[attr.now]': 'null',
    '[attr.ask]': 'null',
    '[attr.allowLabel]': 'null',
    '[attr.steps]': 'null',
    '[attr.shownSteps]': 'null',
    '[attr.openStep]': 'null',
    '[attr.progress]': 'null',
    '[attr.open]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (open()) {
      <header class="ds-agent-monitor__header">
        <span class="ds-agent-monitor__avatar" aria-hidden="true">${riRobotLine}</span>
        <div class="ds-agent-monitor__agent">
          <h3 class="ds-agent-monitor__name" [id]="id + '-name'">{{ name() }}</h3>
          @if (description() !== undefined) {
            <p class="ds-agent-monitor__model">{{ description() }}</p>
          }
        </div>
        @if (cost() !== undefined) {
          <span class="ds-agent-monitor__cost">{{ cost() }}</span>
        }
        <span dsBadge variant="tint" [color]="badge()">{{ t().status[status()] }}</span>
        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().fold" aria-expanded="true" (click)="open.set(false)">${riArrowDownSLineIcon}</button>
      </header>
      <div class="ds-agent-monitor__body">
        @if (asking()) {
          <div class="ds-agent-monitor__ask" role="group" [attr.aria-labelledby]="id + '-ask'">
            <p class="ds-agent-monitor__ask-title" [id]="id + '-ask'">
              @if (icons().get(ask()!.tool ?? ''); as icon) {
                <span class="ds-agent-monitor__logo" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon" /></span>
              }
              {{ ask()!.title }}
            </p>
            <code class="ds-agent-monitor__command">{{ ask()!.command }}</code>
            <div class="ds-agent-monitor__actions">
              <button dsButton variant="outline" size="sm" aria-keyshortcuts="Escape" (click)="decline.emit()">{{ t().decline }}<kbd dsKbd dsTrailingIcon size="sm">Esc</kbd></button>
              <button dsButton size="sm" aria-keyshortcuts="Enter" (click)="allow.emit()">{{ allowLabel() ?? t().allow }}<kbd dsKbd dsTrailingIcon size="sm" variant="inverted" label="Enter">${riCornerDownLeftLine}</kbd></button>
            </div>
          </div>
        } @else if (now(); as now) {
          <div class="ds-agent-monitor__well" role="status">
            <span class="ds-agent-monitor__tile" aria-hidden="true">
              @if (status() === 'running') {
                @if (icons().get(now.tool ?? ''); as icon) {
                  <ng-container [ngTemplateOutlet]="icon" />
                }
              } @else {
                ${STATUS_ICON}
              }
            </span>
            <span class="ds-agent-monitor__now">{{ now.label }}</span>
            @if (now.clock !== undefined) {
              <span class="ds-agent-monitor__clock">{{ now.clock }}</span>
            }
          </div>
        }
        <div class="ds-agent-monitor__strip" aria-hidden="true">
          @for (step of steps(); track $index) {
            <span [class]="selected() === $index ? 'ds-agent-monitor__segment ds-agent-monitor__segment--selected' : 'ds-agent-monitor__segment'" [style.--grow]="grow(step.seconds)" (click)="$index >= first() && selected.set($index)"></span>
          }
          @if (status() !== 'finished') {
            <span class="ds-agent-monitor__segment ds-agent-monitor__segment--current" [style.--grow]="grow(now()?.seconds)"></span>
          }
        </div>
        @if (steps().length) {
          <ul class="ds-agent-monitor__steps" [attr.aria-label]="t().steps">
            @for (step of shown(); track $index) {
              <li>
                <div dsPopover panelClass="ds-agent-monitor__details" [aria-label]="step.tool ?? step.label" [open]="selected() === first() + $index" (openChange)="selected.set($event ? first() + $index : null)">
                  <button type="button" class="ds-agent-monitor__step" dsPopoverTrigger>
                    @if (icons().get(step.tool ?? ''); as icon) {
                      <span class="ds-agent-monitor__logo" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon" /></span>
                    }
                    <span class="ds-agent-monitor__label">{{ step.label }}</span>
                    @if (step.time !== undefined) {
                      <span class="ds-agent-monitor__time">{{ step.time }}</span>
                    }
                  </button>
                  <div class="ds-agent-monitor__tool">
                    @if (icons().get(step.tool ?? ''); as icon) {
                      <span class="ds-agent-monitor__logo" aria-hidden="true"><ng-container [ngTemplateOutlet]="icon" /></span>
                    }
                    <span class="ds-agent-monitor__tool-name">{{ step.tool ?? step.label }}</span>
                    @if (step.time !== undefined) {
                      <span class="ds-agent-monitor__time">{{ step.time }}</span>
                    }
                  </div>
                  @if (step.description !== undefined) {
                    <p class="ds-agent-monitor__description">{{ step.description }}</p>
                  }
                  @if (step.detail !== undefined) {
                    <code class="ds-agent-monitor__detail">{{ step.detail }}</code>
                  }
                </div>
              </li>
            }
          </ul>
        }
      </div>
      <footer class="ds-agent-monitor__footer">
        @if (status() === 'running') {
          <button dsButton variant="ghost" size="xs" (click)="pause.emit()">${riPauseLineLead}{{ t().pause }}</button>
        }
        @if (status() === 'paused') {
          <button dsButton variant="ghost" size="xs" (click)="resume.emit()">${riPlayLineLead}{{ t().resume }}</button>
        }
        @if (status() === 'running' || status() === 'needs-you' || status() === 'paused') {
          <button dsButton variant="ghost" size="xs" (click)="cancel.emit()">${riCloseLineLead}{{ t().cancel }}</button>
        }
        @if (status() === 'finished') {
          <button dsButton variant="ghost" size="xs" (click)="runAgain.emit()">${riRefreshLineLead}{{ t().runAgain }}</button>
        }
        @if (status() === 'failed') {
          <button dsButton variant="ghost" size="xs" (click)="retry.emit()">${riRefreshLineLead}{{ t().retry }}</button>
        }
        @if (progress() !== undefined) {
          <span class="ds-agent-monitor__progress">{{ progress() }}</span>
        }
        <button dsButton variant="ghost" size="xs" class="ds-agent-monitor__log" (click)="log.emit()">{{ t().log }}${riArrowRightSLineTrail}</button>
      </footer>
    } @else {
      <div class="ds-agent-monitor__bar">
        <h3 class="ds-agent-monitor__hidden" [id]="id + '-name'">{{ name() }}</h3>
        @if (status() === 'running') {
          <span dsSpinner size="sm" decorative></span>
        } @else {
          <span class="ds-agent-monitor__mark" aria-hidden="true">${STATUS_ICON}</span>
        }
        <span class="ds-agent-monitor__now">{{ asking() ? ask()!.title : now()?.label }}</span>
        @if (status() !== 'running') {
          <span class="ds-agent-monitor__hidden">{{ t().status[status()] }}</span>
        }
        @if (tools().length) {
          <span class="ds-agent-monitor__tools" aria-hidden="true">
            @for (icon of tools(); track $index) {
              <span class="ds-agent-monitor__logo"><ng-container [ngTemplateOutlet]="icon" /></span>
            }
          </span>
        }
        @if (now()?.clock !== undefined) {
          <span class="ds-agent-monitor__clock">{{ now()!.clock }}</span>
        }
        @if (cost() !== undefined) {
          <span class="ds-agent-monitor__cost">{{ cost() }}</span>
        }
        <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().unfold" aria-expanded="false" (click)="open.set(true)">${riArrowDownSLineIcon}</button>
      </div>
    }
  `,
})
export class DsAgentMonitor {
  /** The agent: "Release agent". */
  readonly name = input.required<string>();
  /** Under the name: the model and where it works, "Sonnet · design-system". */
  readonly description = input<string>();
  /** The bill so far: "$0.04". */
  readonly cost = input<string>();
  readonly status = input<AgentMonitorStatus>('running');
  /** The well (and the folded bar). */
  readonly now = input<AgentMonitorNow>();
  /** Needs you: what it asks for, in place of the well. */
  readonly ask = input<AgentMonitorAsk>();
  /** Allow's words: "Publish". */
  readonly allowLabel = input<string>();
  /** The finished steps, in the order they ran; the time strip shows them all, the list the last `shownSteps`. */
  readonly steps = input<AgentMonitorStep[]>([]);
  /** Default 3. */
  readonly shownSteps = input(3);
  /** The step (index in `steps`) whose details start open. */
  readonly openStep = input<number>();
  /** How far it is: "4 / 6". */
  readonly progress = input<string>();
  /** Open (the card) or folded (one bar), two-way with `[(open)]`. */
  readonly open = model(true);
  /** Texts, for other languages. */
  readonly labels = input<Partial<AgentMonitorLabels>>({});
  /** Needs you: Decline (Esc) and Allow (Enter). */
  readonly decline = output<void>();
  readonly allow = output<void>();
  /** The footer's buttons. */
  readonly pause = output<void>();
  readonly resume = output<void>();
  readonly cancel = output<void>();
  readonly retry = output<void>();
  readonly runAgain = output<void>();
  readonly log = output<void>();

  protected readonly id = uniqueId('ds-agent-monitor');
  private readonly iconTemplates = contentChildren(DsAgentMonitorIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.tool(), icon.template])));
  /** The step whose details are open. */
  protected readonly selected = linkedSignal<number | null>(() => this.openStep() ?? null);
  protected readonly t = computed(() => {
    const l = this.labels();
    return { ...LABELS, ...l, status: { ...LABELS.status, ...l.status } };
  });
  protected readonly asking = computed(() => this.status() === 'needs-you' && this.ask() !== undefined);
  protected readonly badge = computed(() => BADGE[this.status()]);
  protected readonly first = computed(() => Math.max(0, this.steps().length - this.shownSteps()));
  protected readonly shown = computed(() => this.steps().slice(this.first()));
  /** The logos of the tools used, once each, for the folded bar. */
  protected readonly tools = computed(() => {
    const icons = this.icons();
    const seen = new Map<string, TemplateRef<unknown>>();
    for (const step of this.steps()) {
      const icon = step.tool !== undefined ? icons.get(step.tool) : undefined;
      if (step.tool !== undefined && icon && !seen.has(step.tool)) seen.set(step.tool, icon);
    }
    return [...seen.values()];
  });
  protected readonly classes = computed(() => ['ds-agent-monitor', `ds-agent-monitor--${this.status()}`, !this.open() && 'ds-agent-monitor--folded'].filter(Boolean).join(' '));

  protected grow(seconds: number | undefined) {
    return Math.sqrt(Math.max(seconds ?? 1, 0.01)).toFixed(2);
  }

  /** Esc declines and Enter allows while it asks and focus is in the card, except on other controls. */
  protected key(event: KeyboardEvent) {
    if (event.defaultPrevented || !this.asking() || !this.open()) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.decline.emit();
    } else if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button, a, input, textarea, select, [contenteditable="true"]')) {
      event.preventDefault();
      this.allow.emit();
    }
  }
}
