import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, booleanAttribute, computed, contentChild, inject, input } from '@angular/core';
import { uniqueId } from '../internal/ids';
import { DS_FIELD, type DsFieldState } from './field-context';

// Styles live in @helloantek/ds-css (ds-field*, ds-fieldset*, ds-field-separator*); these components render
// ds-react's Field markup.

/** Figma "Orientation": label above the control, beside it, or beside it until the row is too narrow ("Responsive" demo). */
export type FieldOrientation = 'vertical' | 'horizontal' | 'responsive';

/** Figma Field Label "label-addon" (Trail addon), e.g. `<span dsBadge dsFieldAddon variant="soft">Beta</span>`. */
@Directive({ selector: '[dsFieldAddon]' })
export class DsFieldAddon {}

/**
 * Figma "Field Label", Variant=Label: the label row of a Field on its own.
 *
 *     <ds-field-label for="email" required helper="(Optional)">Email<span dsBadge dsFieldAddon>Beta</span></ds-field-label>
 */
@Component({
  selector: 'ds-field-label',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents', '[attr.for]': 'null', '[attr.required]': 'null', '[attr.helper]': 'null' },
  template: `
    <ng-template #lbl><label class="ds-field__label" [attr.for]="htmlFor() ?? null"><ng-content />@if (required()) {<span class="ds-field__required" aria-hidden="true">*</span>}@if (helper() !== undefined) {<span class="ds-field__helper">{{ helper() }}</span>}</label></ng-template>
    @if (addon()) {
      <div class="ds-field__label-row"><ng-container [ngTemplateOutlet]="lbl" /><span class="ds-field__addon"><ng-content select="[dsFieldAddon]" /></span></div>
    } @else {
      <ng-container [ngTemplateOutlet]="lbl" />
    }
  `,
})
export class DsFieldLabel {
  /** The control's id (`<label for>`). */
  readonly htmlFor = input<string | undefined>(undefined, { alias: 'for' });
  /** Figma "Required": a red asterisk; screen readers learn it from the control's `required`. */
  readonly required = input(false, { transform: booleanAttribute });
  /** Figma "Helper": muted text after the label, e.g. "(Optional)". */
  readonly helper = input<string>();
  protected readonly addon = contentChild(DsFieldAddon);
}

/**
 * Figma "Field": a label, a control and a description or error, wired for screen readers.
 *
 *     <div dsField label="Email" description="We never share it." error="…" required>
 *       <ds-input placeholder="ada@example.com" />
 *     </div>
 *     <div dsField label="Audio quality"><select dsFieldControl>…</select></div>
 *
 * `<ds-input>`, `<ds-select>` and `<ds-textarea>` take the ids and the state from the Field (as React's do through
 * `useField()`); a native element marked `dsFieldControl` gets them as attributes, and a custom control can inject
 * `DS_FIELD`. Checkbox, Radio and Switch draw their own horizontal Field (`label`, `caption`, `card`).
 */
@Component({
  selector: 'div[dsField]',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: DS_FIELD, useFactory: () => inject(DsField).state }],
  host: {
    class: 'ds-field',
    '[class.ds-field--horizontal]': "orientation() === 'horizontal'",
    '[class.ds-field--control-end]': "orientation() === 'horizontal' && control() === 'end'",
    '[class.ds-field--responsive]': "orientation() === 'responsive'",
    '[class.ds-field--invalid]': 'isInvalid()',
    '[class.ds-field--disabled]': 'disabled()',
    '[attr.label]': 'null',
    '[attr.description]': 'null',
    '[attr.error]': 'null',
    '[attr.invalid]': 'null',
    '[attr.disabled]': 'null',
    '[attr.required]': 'null',
    '[attr.helper]': 'null',
    '[attr.orientation]': 'null',
    '[attr.control]': 'null',
    '[attr.for]': 'null',
  },
  template: `
    <ng-template #lbl><label class="ds-field__label" [id]="labelId" [for]="controlId()" (click)="focusControl($event)">{{ label() }}@if (required()) {<span class="ds-field__required" aria-hidden="true">*</span>}@if (helper() !== undefined) {<span class="ds-field__helper">{{ helper() }}</span>}</label></ng-template>
    <ng-template #labelRow>
      @if (addon()) {
        <div class="ds-field__label-row"><ng-container [ngTemplateOutlet]="lbl" /><span class="ds-field__addon"><ng-content select="[dsFieldAddon]" /></span></div>
      } @else {
        <ng-container [ngTemplateOutlet]="lbl" />
      }
    </ng-template>
    <ng-template #content><ng-content /></ng-template>
    <ng-template #caption>
      @if (description() !== undefined) {
        <p [id]="descriptionId" class="ds-field__caption">{{ description() }}</p>
      }
      @if (hasError()) {
        <p [id]="errorId" class="ds-field__caption ds-field__caption--error">{{ error() }}</p>
      }
    </ng-template>
    @if (orientation() === 'vertical') {
      <ng-container [ngTemplateOutlet]="labelRow" /><ng-container [ngTemplateOutlet]="content" /><ng-container [ngTemplateOutlet]="caption" />
    } @else {
      <div class="ds-field__content"><ng-container [ngTemplateOutlet]="labelRow" /><ng-container [ngTemplateOutlet]="caption" /></div>
      <div class="ds-field__control"><ng-container [ngTemplateOutlet]="content" /></div>
    }
  `,
})
export class DsField {
  /** Figma Field Label. */
  readonly label = input.required<string>();
  /** Figma "Description". */
  readonly description = input<string>();
  /** Figma "Error" (State=Invalid): shown under the description, and marks the control invalid. */
  readonly error = input<string>();
  /** Figma State=Invalid without a message. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Figma State=Disabled: disables the control and fades the label. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Figma Field Label "Required": the asterisk, and `required` on the control. */
  readonly required = input(false, { transform: booleanAttribute });
  /** Figma Field Label "Helper". */
  readonly helper = input<string>();
  readonly orientation = input<FieldOrientation>('vertical');
  /** Figma "Control" (horizontal): the control before (`start`) or after (`end`) the label. */
  readonly control = input<'start' | 'end'>('start');
  /** The control's id; generated when not given. */
  readonly htmlFor = input<string | undefined>(undefined, { alias: 'for' });

  private readonly autoId = uniqueId('ds-field');
  protected readonly labelId = `${this.autoId}-label`;
  protected readonly descriptionId = `${this.autoId}-description`;
  protected readonly errorId = `${this.autoId}-error`;
  protected readonly addon = contentChild(DsFieldAddon);
  protected readonly controlId = computed(() => this.htmlFor() ?? `${this.autoId}-control`);
  protected readonly hasError = computed(() => !!this.error());
  protected readonly isInvalid = computed(() => this.hasError() || this.invalid());

  /** What the control inside reads (DS_FIELD). */
  readonly state: DsFieldState = {
    id: this.controlId,
    labelId: computed(() => this.labelId),
    describedBy: computed(() => [this.description() !== undefined ? this.descriptionId : null, this.hasError() ? this.errorId : null].filter(Boolean).join(' ') || undefined),
    invalid: this.isInvalid,
    disabled: this.disabled,
    required: this.required,
  };

  // A <label for> cannot focus a role="combobox" element (Select), so a click on the label focuses the control itself.
  protected focusControl(event: MouseEvent) {
    const target = document.getElementById(this.controlId());
    if (target && !target.matches('input, select, textarea, button')) {
      event.preventDefault();
      target.focus();
    }
  }
}

/**
 * Marks a native element as a Field's control: `<select dsFieldControl>` gets the id, the description and the state
 * as attributes (ds-react passes them to a lone native child). Its own `aria-describedby` is kept, after the Field's.
 */
@Directive({
  selector: 'input[dsFieldControl], select[dsFieldControl], textarea[dsFieldControl]',
  host: {
    '[id]': 'field?.id() ?? null',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'field?.invalid() || null',
    '[attr.disabled]': "field?.disabled() ? '' : null",
    '[attr.required]': "field?.required() ? '' : null",
  },
})
export class DsFieldControl {
  protected readonly field = inject(DS_FIELD, { optional: true });
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });
  protected readonly describedBy = computed(() => [this.field?.describedBy(), this.ariaDescribedby()].filter(Boolean).join(' ') || null);
}

/** Figma "Field Group": fields stacked 20 px apart. */
@Directive({ selector: 'div[dsFieldGroup]', host: { class: 'ds-field-group' } })
export class DsFieldGroup {}

/**
 * Figma "Field Set": related fields under a legend and a description, on a native `<fieldset>` (`disabled` disables
 * them all): `<fieldset dsFieldSet legend="Profile" description="How others see you.">…</fieldset>`.
 */
@Component({
  selector: 'fieldset[dsFieldSet]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-fieldset ds-fieldset--set',
    '[attr.aria-describedby]': 'description() !== undefined ? descriptionId : null',
    '[attr.legend]': 'null',
    '[attr.description]': 'null',
  },
  template: `
    <legend class="ds-fieldset__legend">{{ legend() }}</legend>
    @if (description() !== undefined) {
      <p [id]="descriptionId" class="ds-field__caption">{{ description() }}</p>
    }
    <div class="ds-fieldset__fields"><ng-content /></div>
  `,
})
export class DsFieldSet {
  /** Figma Field Label, Variant=Legend: the set's name. */
  readonly legend = input.required<string>();
  /** Figma "Description". */
  readonly description = input<string>();
  protected readonly descriptionId = `${uniqueId('ds-fieldset')}-description`;
}

/**
 * Figma "Field Separator": a line between groups of fields, decorative; `text` puts words in the middle (Content=Text):
 * `<div dsFieldSeparator text="or"></div>`.
 */
@Component({
  selector: 'div[dsFieldSeparator]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-field-separator', role: 'none', '[attr.text]': 'null' },
  template: `
    @if (text() !== undefined) {
      <span class="ds-field-separator__content">{{ text() }}</span>
    }
  `,
})
export class DsFieldSeparator {
  readonly text = input<string>();
}
