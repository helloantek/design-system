import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChildren, Directive, input, model, output, TemplateRef, inject } from '@angular/core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowLeftSLineLead, riCheckLine } from '../internal/remix';
import { DsLeadingIcon } from '../slots/slots';
import { DsStepper, DsStepperItem } from '../stepper/stepper';

// Styles live in @helloantek/ds-css (classes ds-stepper-form*); these components render ds-react's StepperForm markup.

export interface StepperFormLabels {
  steps: string;
  back: string;
  continue: string;
}

const LABELS: StepperFormLabels = { steps: 'Steps', back: 'Back', continue: 'Continue' };

/**
 * One step of a `form[dsStepperForm]`: its fields inside an `<ng-template dsStepperFormStep>` with the step's name
 * in the Stepper (`label`), its heading (`title`, `description`) and what its footer says (`continueLabel`, `extra`).
 */
@Directive({ selector: 'ng-template[dsStepperFormStep]' })
export class DsStepperFormStep {
  readonly template = inject(TemplateRef);
  /** The step's name in the Stepper ("Workspace"). */
  readonly label = input.required<string>();
  /** The heading over the step ("Name your workspace"). */
  readonly title = input.required<string>();
  readonly description = input<string>();
  /** The main button's label on this step (default "Continue"). */
  readonly continueLabel = input<string>();
  /** Another way on, before the main button: an `<ng-template>` with a Ghost sm Button ("Skip for now"). */
  readonly extra = input<TemplateRef<unknown>>();
}

/**
 * Figma pattern "Stepper Form" (`<form dsStepperForm>`): a long setup split into steps you go through one at a time.
 * A Stepper (Style=Bar) on top fills in as you go, each step asks only for what it needs and checks it in place
 * (`canContinue` returns `false` to stay), Back keeps what was typed, the last step reviews everything before anything
 * is created (`created`), and then you show a `section[dsStepperFormResult]` in its place.
 *
 *     <form dsStepperForm [(step)]="step" [canContinue]="check" (created)="done.set(true)">
 *       <ng-template dsStepperFormStep label="Workspace" title="Name your workspace">…fields…</ng-template>…
 *     </form>
 */
@Component({
  selector: 'form[dsStepperForm]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsButton, DsLeadingIcon, DsStepper, DsStepperItem],
  host: {
    class: 'ds-stepper-form',
    novalidate: '',
    '[attr.aria-labelledby]': 'headingId',
    '[attr.step]': 'null',
    '[attr.labels]': 'null',
    '(submit)': 'submit($event)',
  },
  template: `
    <div class="ds-stepper-form__steps">
      <ol dsStepper variant="bar" [attr.aria-label]="t().steps">
        @for (s of steps(); track $index) {
          <li dsStepperItem [state]="$index < at() ? 'complete' : $index === at() ? 'current' : 'upcoming'" [label]="s.label()"></li>
        }
      </ol>
    </div>
    <div class="ds-stepper-form__body">
      <div class="ds-stepper-form__heading">
        <h3 class="ds-stepper-form__title" [id]="headingId">{{ current()?.title() }}</h3>
        @if (current()?.description() !== undefined) {
          <p class="ds-stepper-form__description">{{ current()?.description() }}</p>
        }
      </div>
      @if (current(); as c) {
        <ng-container [ngTemplateOutlet]="c.template" />
      }
    </div>
    <div class="ds-stepper-form__separator"></div>
    <div class="ds-stepper-form__footer">
      @if (at() > 0) {
        <button type="button" dsButton variant="ghost" size="sm" (click)="back()">${riArrowLeftSLineLead}{{ t().back }}</button>
      }
      <span class="ds-stepper-form__spacer"></span>
      @if (current()?.extra(); as extra) {
        <ng-container [ngTemplateOutlet]="extra" />
      }
      <button type="submit" dsButton size="sm">{{ current()?.continueLabel() ?? t().continue }}</button>
    </div>
  `,
})
export class DsStepperForm {
  /** The step shown (0-based), two-way with `[(step)]`. */
  readonly step = model(0);
  /** Asked by Continue with the step it was pressed on; `false` stays (the step shows what is wrong in place). */
  readonly canContinue = input<(step: number) => boolean>();
  readonly labels = input<Partial<StepperFormLabels>>({});
  /** Back, with the step it left; what was typed stays. */
  readonly backed = output<number>();
  /** Continue on the last step: create the thing, then show the result. */
  readonly created = output<void>();

  protected readonly steps = contentChildren(DsStepperFormStep);
  protected readonly t = computed<StepperFormLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly headingId = uniqueId('ds-stepper-form');
  protected readonly at = computed(() => Math.min(Math.max(this.step(), 0), Math.max(this.steps().length - 1, 0)));
  protected readonly current = computed(() => this.steps()[this.at()]);

  protected submit(event: Event) {
    event.preventDefault();
    const at = this.at();
    if (this.canContinue()?.(at) === false) return;
    if (at < this.steps().length - 1) this.step.set(at + 1);
    else this.created.emit();
  }

  protected back() {
    this.backed.emit(this.at());
    this.step.set(this.at() - 1);
  }
}

export interface StepperFormReviewRow {
  label: string;
  value: string;
  /** The Edit button's accessible name (default "Edit" and the label). */
  editLabel?: string;
}

/** Figma "Summary" (`<dl dsStepperFormReview>`): the review step's rows, each with Edit (`edit` emits the row's index). */
@Component({
  selector: 'dl[dsStepperFormReview]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton],
  host: { class: 'ds-stepper-form__summary', '[attr.rows]': 'null' },
  template: `
    @for (row of rows(); track $index) {
      <div class="ds-stepper-form__row">
        <dt class="ds-stepper-form__key">{{ row.label }}</dt>
        <dd class="ds-stepper-form__value">{{ row.value }}</dd>
        <dd class="ds-stepper-form__edit">
          <button type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="row.editLabel ?? 'Edit ' + row.label.toLowerCase()" (click)="edit.emit($index)">{{ editText() }}</button>
        </dd>
      </div>
    }
  `,
})
export class DsStepperFormReview {
  readonly rows = input.required<StepperFormReviewRow[]>();
  /** The visible word on the Edit buttons. */
  readonly editText = input('Edit');
  readonly edit = output<number>();
}

/**
 * Figma "Done" (`<section dsStepperFormResult>`): what the card becomes once everything is created. A green check,
 * `title`, `description`, and the projected action (a Default sm Button).
 */
@Component({
  selector: 'section[dsStepperFormResult]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-stepper-form ds-stepper-form--done', '[attr.title]': 'null', '[attr.description]': 'null' },
  template: `
    <div class="ds-stepper-form__result" role="status">
      <span class="ds-stepper-form__check" aria-hidden="true">${riCheckLine}</span>
      <h3 class="ds-stepper-form__title">{{ title() }}</h3>
      @if (description() !== undefined) {
        <p class="ds-stepper-form__description">{{ description() }}</p>
      }
      <ng-content />
    </div>
  `,
})
export class DsStepperFormResult {
  readonly title = input.required<string>();
  readonly description = input<string>();
}
