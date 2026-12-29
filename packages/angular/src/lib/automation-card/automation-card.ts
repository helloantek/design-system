import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { automationLinkState, automationStepStates } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riHistoryLineLead, riPencilLineLead } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsSwitch } from '../switch/switch';

// Styles live in @helloantek/ds-css (classes ds-automation-card*); this component renders ds-react's AutomationCard.
// Running it, pausing it and reconnecting an app are yours: pass the status and the step that runs or broke.

export type AutomationStatus = 'on' | 'running' | 'paused' | 'error';

/** A step; its app's logo is `<ng-template dsAutomationCardIcon="<its id>">`. */
export interface AutomationStep {
  id: string;
  kind: 'when' | 'then';
  title: string;
  description?: string;
  /** Why the step broke: shown in its place when the step is the `failed` one. */
  error?: string;
}

export interface AutomationCardLabels {
  status: Record<AutomationStatus, string>;
  when: string;
  then: string;
  done: string;
  running: string;
  viewRuns: string;
  edit: string;
}

const LABELS: AutomationCardLabels = {
  status: { on: 'On', running: 'Running', paused: 'Paused', error: 'Error' },
  when: 'When',
  then: 'Then',
  done: 'Done',
  running: 'Running',
  viewRuns: 'View runs',
  edit: 'Edit',
};

const BADGE = {
  on: { variant: 'tint', color: 'green' },
  running: { variant: 'tint', color: 'blue' },
  paused: { variant: 'soft', color: 'neutral' },
  error: { variant: 'tint', color: 'red' },
} as const;

/** A step's app logo (by the step's id), or the Reconnect button's (`dsAutomationCardIcon="reconnect"`), 16 px. */
@Directive({ selector: 'ng-template[dsAutomationCardIcon]' })
export class DsAutomationCardIcon {
  readonly name = input.required<string>({ alias: 'dsAutomationCardIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Automation Card" on a native `<section>`: one When / Then automation. Its name and who made it, a
 * switch to pause it, how often it ran, and its steps with the app of each, linked on a rail. While it runs, the
 * current step pulses and the link to it turns blue; a broken step turns red and says why, and Reconnect is the way back.
 *
 *     <section dsAutomationCard name="Invoice collector" status="running" [running]="1" [steps]="steps">
 *       <ng-template dsAutomationCardIcon="mail"><svg …/></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAutomationCard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon, DsSpinner, DsSwitch, NgTemplateOutlet],
  host: {
    class: 'ds-automation-card',
    '[attr.aria-labelledby]': 'id + "-name"',
    '[attr.aria-busy]': 'status() === "running" || null',
    '[attr.name]': 'null',
    '[attr.subtitle]': 'null',
    '[attr.status]': 'null',
    '[attr.statusText]': 'null',
    '[attr.steps]': 'null',
    '[attr.running]': 'null',
    '[attr.failed]': 'null',
    '[attr.reconnectLabel]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-automation-card__header">
      <div class="ds-automation-card__heading">
        <h3 [id]="id + '-name'" class="ds-automation-card__name">{{ name() }}</h3>
        @if (subtitle() !== undefined) {
          <span class="ds-automation-card__subtitle">{{ subtitle() }}</span>
        }
      </div>
      <ds-switch [aria-labelledby]="id + '-name'" [checked]="isOn()" (checkedChange)="on.set($event)" />
    </div>
    <div class="ds-automation-card__body">
      <p class="ds-automation-card__status">
        <span dsBadge [variant]="badge().variant" [color]="badge().color">{{ t().status[status()] }}</span>
        @if (statusText() !== undefined) {
          <span class="ds-automation-card__status-text">{{ statusText() }}</span>
        }
      </p>
      <ol class="ds-automation-card__steps">
        @for (step of steps(); track step.id; let i = $index, last = $last) {
          <li [class]="'ds-automation-card__step ds-automation-card__step--' + states()[i]" [attr.aria-current]="states()[i] === 'running' ? 'step' : null">
            <span class="ds-automation-card__rail" aria-hidden="true">
              <span class="ds-automation-card__tile">
                @if (icons().get(step.id); as icon) {
                  <ng-container [ngTemplateOutlet]="icon" />
                }
                @if (states()[i] === 'running') {
                  <span class="ds-automation-card__pulse"></span>
                  <span class="ds-automation-card__pulse ds-automation-card__pulse--outer"></span>
                }
              </span>
              @if (!last) {
                <span [class]="'ds-automation-card__link ds-automation-card__link--' + link(i)"></span>
              }
            </span>
            <span class="ds-automation-card__text">
              <span class="ds-automation-card__top">
                <span class="ds-automation-card__kind">{{ step.kind === 'when' ? t().when : t().then }}</span>
                @if (states()[i] === 'done') {
                  <span class="ds-automation-card__done" role="img" [attr.aria-label]="t().done">${riCheckLineHidden}</span>
                }
                @if (states()[i] === 'running') {
                  <span dsSpinner size="sm" [label]="t().running"></span>
                }
              </span>
              <span class="ds-automation-card__title">{{ step.title }}</span>
              @if (states()[i] === 'failed' && step.error !== undefined) {
                <span class="ds-automation-card__error">{{ step.error }}</span>
              } @else if (step.description !== undefined) {
                <span class="ds-automation-card__description">{{ step.description }}</span>
              }
            </span>
          </li>
        }
      </ol>
    </div>
    <div class="ds-automation-card__footer">
      <button dsButton variant="ghost" size="sm" (click)="viewRuns.emit()">${riHistoryLineLead}{{ t().viewRuns }}</button>
      @if (status() === 'error') {
        <button dsButton size="sm" (click)="reconnect.emit()">
          @if (icons().get('reconnect'); as icon) {
            <ng-container dsLeadingIcon [ngTemplateOutlet]="icon" />
          }{{ reconnectLabel() }}</button>
      } @else if (status() !== 'paused') {
        <button dsButton variant="outline" size="sm" (click)="edit.emit()">${riPencilLineLead}{{ t().edit }}</button>
      }
    </div>
  `,
})
export class DsAutomationCard {
  readonly name = input.required<string>();
  /** Where it runs and who made it: "Acme Books · made by Riley Park". */
  readonly subtitle = input<string>();
  readonly status = input.required<AutomationStatus>();
  /** Next to the badge: "14 runs today · last at 09:42". */
  readonly statusText = input<string>();
  readonly steps = input<AutomationStep[]>([]);
  /** While running: the step that runs now. */
  readonly running = input<number>();
  /** On error: the step that broke. */
  readonly failed = input<number>();
  /** The switch: on unless paused. */
  readonly on = model<boolean>();
  /** On error, the footer's main button: "Reconnect Slack". */
  readonly reconnectLabel = input<string>();
  readonly labels = input<Partial<AutomationCardLabels>>({});

  readonly viewRuns = output<void>();
  readonly edit = output<void>();
  readonly reconnect = output<void>();

  protected readonly id = uniqueId('ds-automation-card');
  private readonly iconTemplates = contentChildren(DsAutomationCardIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((i) => [i.name(), i.template])));
  protected readonly t = computed<AutomationCardLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, status: { ...LABELS.status, ...labels.status } };
  });
  protected readonly isOn = computed(() => this.on() ?? this.status() !== 'paused');
  protected readonly badge = computed(() => BADGE[this.status()]);
  protected readonly states = computed(() =>
    automationStepStates(this.steps().length, {
      running: this.status() === 'running' ? this.running() : undefined,
      failed: this.status() === 'error' ? this.failed() : undefined,
    }),
  );

  protected link(i: number) {
    return automationLinkState(this.states(), i);
  }
}
