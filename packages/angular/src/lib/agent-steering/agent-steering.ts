import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, afterRenderEffect, computed, input, model, output, viewChild } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsKbd, DsKbdGroup } from '../kbd/kbd';
import { DsIcon, DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineIcon, riCornerDownLeftLine, riPauseLineHidden, riPauseLineIcon, riPlayLineLead, riQuestionAnswerLineHidden, riRobotLine } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-steering*); this component renders ds-react's AgentSteering
// markup and behaviour.

/** Where the run stands: at work, replanning after an interrupt, paused, or done. */
export type AgentSteeringStatus = 'running' | 'replanning' | 'paused' | 'done';

/** Where a step stands: done, at work, paused, stopped by an interrupt, or not started. */
export type AgentSteeringStepStatus = 'done' | 'running' | 'paused' | 'stopped' | 'pending';

/** One step of the run. */
export interface AgentSteeringStep {
  id: string;
  label: string;
  status: AgentSteeringStepStatus;
  /** What the step is doing, or why it is not: "Drafting", "Paused", "Stopped". */
  activity?: string;
  /** How long it took, or the live timer: "6s", "0:41". */
  time?: string;
  /** A line under the title: "Your note, sent as an interrupt". */
  description?: string;
  /** A note of yours this step took in: `picked-up` while it works on it, `used` once it is done. */
  note?: { text: string; state: 'picked-up' | 'used' };
}

/** A note queued for the next step. */
export interface AgentSteeringNote {
  id: string;
  text: string;
}

export interface AgentSteeringLabels {
  steps: string;
  pause: string;
  resume: string;
  done: string;
  field: string;
  placeholder: string;
  pausedPlaceholder: string;
  interrupt: string;
  queue: string;
  joins: string;
  now: string;
  remove: string;
  pickedUp: string;
  yourNote: string;
  withNote: string;
  status: Record<AgentSteeringStepStatus, string>;
  runStatus: Record<Exclude<AgentSteeringStatus, 'done'>, string>;
}

const LABELS: AgentSteeringLabels = {
  steps: 'Steps',
  pause: 'Pause',
  resume: 'Resume',
  done: 'Done',
  field: 'Note for the agent',
  placeholder: 'Add a note for the agent…',
  pausedPlaceholder: 'Notes wait until you resume',
  interrupt: 'Interrupt now',
  queue: 'Queue for next step',
  joins: 'Joins the next step',
  now: 'Now',
  remove: 'Remove note',
  pickedUp: 'Picked up',
  yourNote: 'Your note:',
  withNote: 'With your note:',
  status: { done: 'Done', running: 'Running', paused: 'Paused', stopped: 'Stopped', pending: 'Not started' },
  runStatus: { running: 'Running', replanning: 'Replanning', paused: 'Paused' },
};

/**
 * Figma pattern "Agent Steering" on a native `<section>`: steer an agent while it works. Write a note and queue it for
 * the next step (Enter, `(queue)`) or interrupt now (Ctrl+Enter or ⌘+Enter, `(interrupt)`); a queued note (`queued`)
 * waits under the step it will join, with Now (`(sendNow)`) and Remove (`(remove)`). Pause and Resume sit in the header.
 *
 *     <section dsAgentSteering title="Update the pricing page" meta="Sonnet · step 2 of 5" statusText="Running · 1:24"
 *       [steps]="steps" [queued]="queued" (queue)="queue($event)" (interrupt)="interrupt($event)"></section>
 */
@Component({
  selector: 'section[dsAgentSteering]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsKbd, DsKbdGroup, DsIcon, DsLeadingIcon, DsTrailingIcon, DsSpinner],
  host: {
    '[class]': "'ds-agent-steering ds-agent-steering--' + status()",
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.title]': 'null',
    '[attr.meta]': 'null',
    '[attr.status]': 'null',
    '[attr.statusText]': 'null',
    '[attr.steps]': 'null',
    '[attr.queued]': 'null',
    '[attr.note]': 'null',
    '[attr.doneAction]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-agent-steering__header">
      <span class="ds-agent-steering__avatar" aria-hidden="true">${riRobotLine}</span>
      <div class="ds-agent-steering__task">
        <h3 class="ds-agent-steering__title" [id]="id + '-title'">{{ title() }}</h3>
        @if (meta() !== undefined) {
          <p class="ds-agent-steering__meta">{{ meta() }}</p>
        }
      </div>
      @if (status() === 'done') {
        <span dsBadge variant="tint" color="green">{{ t().done }}</span>
        @if (doneAction() !== undefined) {
          <button dsButton variant="outline" size="xs" (click)="doneActionClick.emit()">{{ doneAction() }}</button>
        }
      } @else {
        <p class="ds-agent-steering__status" role="status"><span class="ds-agent-steering__dot"></span>{{ statusText() ?? runStatus() }}</p>
        @if (status() === 'paused') {
          <button dsButton variant="outline" size="xs" (click)="resume.emit()">${riPlayLineLead}{{ t().resume }}</button>
        } @else {
          <button dsButton variant="outline" size="xs" [attr.aria-label]="t().pause" (click)="pause.emit()">${riPauseLineIcon}</button>
        }
      }
    </header>
    <ol class="ds-agent-steering__steps" [attr.aria-label]="t().steps">
      @for (step of steps(); track step.id; let index = $index) {
        <li [attr.data-step]="step.id" [class]="'ds-agent-steering__step ds-agent-steering__step--' + step.status">
          <div class="ds-agent-steering__rail">
            <span [class]="'ds-agent-steering__mark ds-agent-steering__mark--' + step.status" role="img" [attr.aria-label]="t().status[step.status]">
              @switch (step.status) {
                @case ('done') {
                  ${riCheckLineHidden}
                }
                @case ('paused') {
                  ${riPauseLineHidden}
                }
                @case ('stopped') {
                  ${riPauseLineHidden}
                }
                @case ('running') {
                  <span dsSpinner decorative></span>
                }
              }
            </span>
            <span class="ds-agent-steering__connector" aria-hidden="true"></span>
          </div>
          <div class="ds-agent-steering__body">
            <div class="ds-agent-steering__row">
              <span class="ds-agent-steering__label">{{ step.label }}</span>
              @if (step.activity !== undefined) {
                <span class="ds-agent-steering__activity">{{ step.activity }}</span>
              }
              @if (step.time !== undefined) {
                <span class="ds-agent-steering__time">{{ step.time }}</span>
              }
            </div>
            @if (step.description !== undefined) {
              <p class="ds-agent-steering__description">{{ step.description }}</p>
            }
            @if (step.note?.state === 'picked-up') {
              <p class="ds-agent-steering__picked">${riQuestionAnswerLineHidden}<span>{{ t().yourNote }} {{ step.note!.text }}</span>&ngsp;<span class="ds-agent-steering__activity">{{ t().pickedUp }}</span></p>
            }
            @if (step.note?.state === 'used') {
              <p class="ds-agent-steering__used">{{ t().withNote }} {{ step.note!.text }}</p>
            }
            @if (index === joins()) {
              @for (item of queued(); track item.id) {
                <div class="ds-agent-steering__queued" role="group" [attr.aria-labelledby]="id + '-' + item.id" [attr.data-note]="item.id">
                  <div class="ds-agent-steering__queued-head">
                    <p class="ds-agent-steering__queued-label" [id]="id + '-' + item.id">${riQuestionAnswerLineHidden}{{ t().joins }}</p>
                    <button dsButton variant="ghost" size="xs" (click)="sendNow.emit(item.id)">{{ t().now }}</button>
                    <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().remove" (click)="remove.emit(item.id)">${riCloseLineIcon}</button>
                  </div>
                  <p class="ds-agent-steering__queued-text">{{ item.text }}</p>
                </div>
              }
            }
          </div>
        </li>
      }
    </ol>
    @if (status() !== 'done') {
      <div class="ds-agent-steering__steer">
        <div class="ds-agent-steering__field">
          <textarea
            #field
            class="ds-agent-steering__input"
            rows="1"
            [attr.aria-label]="t().field"
            [placeholder]="status() === 'paused' ? t().pausedPlaceholder : t().placeholder"
            [value]="note()"
            (input)="note.set($any($event.target).value)"
            (keydown)="onKeyDown($event)"
          ></textarea>
          <div class="ds-agent-steering__actions">
            <button dsButton variant="ghost" size="xs" aria-keyshortcuts="Control+Enter Meta+Enter" (click)="send('interrupt')">
              {{ t().interrupt }}<kbd dsKbdGroup dsTrailingIcon><kbd dsKbd size="sm">Ctrl</kbd><kbd dsKbd size="sm" label="Enter">${riCornerDownLeftLine}</kbd></kbd>
            </button>
            <button dsButton size="xs" aria-keyshortcuts="Enter" (click)="send('queue')">
              {{ t().queue }}<kbd dsKbd dsTrailingIcon size="sm" variant="inverted" label="Enter">${riCornerDownLeftLine}</kbd>
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class DsAgentSteering {
  /** What the agent works on: "Update the pricing page". */
  readonly title = input.required<string>();
  /** Under it: the model and where it is, "Sonnet · step 2 of 5". */
  readonly meta = input<string>();
  readonly status = input<AgentSteeringStatus>('running');
  /** The status in words, with the clock: "Running · 1:24". Defaults to the status's name. */
  readonly statusText = input<string>();
  readonly steps = input<AgentSteeringStep[]>([]);
  /** Notes waiting for the next step; they show under the first step not started yet. */
  readonly queued = input<AgentSteeringNote[]>([]);
  /** The note being written. */
  readonly note = model('');
  /** Done: an Outline button in the header, "Open pull request". */
  readonly doneAction = input<string>();
  readonly labels = input<Partial<AgentSteeringLabels>>({});

  /** Queue for next step (Enter) and Interrupt now (Ctrl+Enter or ⌘+Enter), with the note; the field then empties. */
  readonly queue = output<string>();
  readonly interrupt = output<string>();
  /** A queued note's Now and Remove, with its id. */
  readonly sendNow = output<string>();
  readonly remove = output<string>();
  readonly pause = output<void>();
  readonly resume = output<void>();
  readonly doneActionClick = output<void>();

  protected readonly id = uniqueId('ds-agent-steering');
  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly runStatus = computed(() => {
    const status = this.status();
    return status === 'done' ? '' : this.t().runStatus[status];
  });
  /** Queued notes join the first step not started yet. */
  protected readonly joins = computed(() => (this.queued().length > 0 ? Math.max(0, this.steps().findIndex((step) => step.status === 'pending')) : -1));
  private readonly field = viewChild<ElementRef<HTMLTextAreaElement>>('field');

  constructor() {
    // The first note is also the textarea's text content (its default value), as React renders it.
    afterNextRender(() => {
      const field = this.field()?.nativeElement;
      if (field) field.defaultValue = this.note();
    });
    // As Textarea: keeps the field in step with the note, also when a note is typed and sent before a render.
    afterRenderEffect(() => {
      const note = this.note();
      const field = this.field()?.nativeElement;
      if (field && field.value !== note) field.value = note;
    });
  }

  protected send(how: 'queue' | 'interrupt') {
    const text = this.note().trim();
    this.field()?.nativeElement.focus();
    if (!text) return;
    (how === 'queue' ? this.queue : this.interrupt).emit(text);
    this.note.set('');
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    this.send(event.ctrlKey || event.metaKey ? 'interrupt' : 'queue');
  }
}
