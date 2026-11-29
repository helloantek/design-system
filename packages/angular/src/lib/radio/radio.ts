import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, computed, forwardRef, inject, input, model, numberAttribute, output, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-radio*, ds-field*, ds-fieldset*); these components render ds-react's Radio
// markup around native radio inputs. Radios in a group share a name, so the browser handles the arrow keys and forms.

/**
 * Figma "Radio Group": radios under a legend, 12 px apart, on a native `<fieldset>`; one of them can be checked.
 *
 *     <fieldset dsRadioGroup label="Streaming quality" caption="Higher quality uses more data." [(value)]="quality">
 *       <ds-radio value="high" label="High · 320 kbps" /> …
 *     </fieldset>
 *     <fieldset dsRadioGroup label="Plan" [formField]="form.plan">…</fieldset>        (Signal Forms)
 *     <fieldset dsRadioGroup label="Plan" formControlName="plan">…</fieldset>          (Reactive Forms, ngModel)
 *
 * The group shares its name, its value and Invalid with its radios. `error` replaces the description and marks every
 * radio invalid; `disabled` disables them all (the native fieldset's); `columns` lays them out in a grid.
 */
@Component({
  selector: 'fieldset[dsRadioGroup]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DsRadioGroup), multi: true }],
  host: {
    class: 'ds-fieldset',
    '[attr.aria-describedby]': 'help() !== undefined ? captionId : null',
    '[attr.disabled]': "isDisabled() ? '' : null",
    '[attr.value]': 'null',
    '[attr.label]': 'null',
    '[attr.caption]': 'null',
    '[attr.error]': 'null',
    '[attr.invalid]': 'null',
    '[attr.touched]': 'null',
    '[attr.name]': 'null',
    '[attr.required]': 'null',
    '[attr.columns]': 'null',
  },
  template: `
    <legend class="ds-fieldset__legend">{{ label() }}</legend>
    @if (help() !== undefined) {
      <p [id]="captionId" class="ds-field__caption" [class.ds-field__caption--error]="hasError()">{{ help() }}</p>
    }
    @if (grid()) {
      <div class="ds-fieldset__fields ds-fieldset__fields--grid" [style.--fieldset-columns]="columns()"><ng-container [ngTemplateOutlet]="fields" /></div>
    } @else {
      <div class="ds-fieldset__fields"><ng-container [ngTemplateOutlet]="fields" /></div>
    }
    <ng-template #fields><ng-content /></ng-template>
  `,
  imports: [NgTemplateOutlet],
})
export class DsRadioGroup implements FormValueControl<string | null>, ControlValueAccessor {
  /** The checked radio's value; `null` checks none. Two-way: `[(value)]`; also the value for Signal Forms. */
  readonly value = model<string | null>(null);
  /** Figma "Field Label" over the group: the fieldset's legend. */
  readonly label = input.required<string>();
  /** Figma Field "Description" under the legend. */
  readonly caption = input<string>();
  /** Figma State=Invalid ("Error"): the message replaces the description and marks every radio invalid. */
  readonly error = input<string>();
  /** Figma State=Invalid without a message. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /**
   * Whether the user has left the group. Signal Forms binds it, so a form's `invalid` waits until then; without a
   * form it stays `true` and `invalid` shows at once.
   */
  readonly touched = input<boolean, unknown>(true, { transform: (value: unknown) => value !== false });
  /** Form field name shared by the radios (generated when left out). */
  readonly name = input<string>('');
  /** Requires a choice before the form submits. */
  readonly required = input(false, { transform: booleanAttribute });
  /** Disables every radio (the native fieldset's `disabled`). */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Lays the radios out in this many columns (Figma's "Grid" demo); one column by default. */
  readonly columns = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });

  /** Signal Forms: marks the field touched when focus leaves a radio. */
  readonly touch = output<void>();
  private readonly autoId = uniqueId('ds-radio-group');
  protected readonly captionId = `${this.autoId}-caption`;
  private readonly formDisabled = signal(false);
  private onChange: (value: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  protected readonly hasError = computed(() => !!this.error());
  protected readonly help = computed(() => (this.hasError() ? this.error() : this.caption()));
  protected readonly grid = computed(() => (this.columns() ?? 1) > 1);
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  /** What the radios read. */
  readonly groupName = computed(() => this.name() || this.autoId);
  readonly isInvalid = computed(() => this.hasError() || (this.invalid() && this.touched()));
  readonly describedBy = computed(() => (this.hasError() ? this.captionId : undefined));

  select(value: string) {
    this.value.set(value);
    this.onChange(value);
  }

  blurred() {
    this.onTouched();
    this.touch.emit();
  }

  writeValue(value: unknown) {
    this.value.set(value == null ? null : String(value));
  }
  registerOnChange(fn: (value: string | null) => void) {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean) {
    this.formDisabled.set(disabled);
  }
}

/**
 * Figma "Radio" on a native `<input type="radio">`, with Figma "Field" Orientation=Horizontal when it has a `label`
 * and "Choice Card" with `card`:
 *
 *     <ds-radio value="yearly" label="Yearly" caption="$120 a year — two months free." card control="end" />
 *     <ds-radio name="size" value="s" aria-label="Small" [(checked)]="small" />      (outside a group)
 *
 * The element itself takes no space (`display: contents`). Inside a `fieldset[dsRadioGroup]`, its name, `checked`,
 * `required` and Invalid come from the group. Without `label`, `aria-label` or `aria-labelledby` is required.
 */
@Component({
  selector: 'ds-radio',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    style: 'display: contents',
    '[attr.value]': 'null',
    '[attr.label]': 'null',
    '[attr.caption]': 'null',
    '[attr.control]': 'null',
    '[attr.card]': 'null',
    '[attr.fieldClass]': 'null',
    '[attr.invalid]': 'null',
    '[attr.disabled]': 'null',
    '[attr.name]': 'null',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
  template: `
    <ng-template #box>
      <span [class]="label() === undefined && fieldClass() ? 'ds-radio ' + fieldClass() : 'ds-radio'">
        <input
          [attr.name]="inputName() ?? null"
          [required]="group?.required() ?? false"
          [checked]="isChecked()"
          [disabled]="disabled()"
          [id]="inputId()"
          type="radio"
          [value]="value()"
          class="ds-radio__input"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.aria-labelledby]="ariaLabelledby() ?? null"
          [attr.aria-invalid]="isInvalid() || null"
          [attr.aria-describedby]="describedBy()"
          (change)="changed($event)"
          (blur)="group?.blurred()"
        />
        <span class="ds-radio__dot" aria-hidden="true"></span>
      </span>
    </ng-template>
    @if (label() !== undefined) {
      <div class="ds-field ds-field--horizontal" [class.ds-field--control-end]="control() === 'end'" [class.ds-field--card]="card()" [class]="fieldClass() ?? ''">
        <span class="ds-field__control"><ng-container [ngTemplateOutlet]="box" /></span>
        <div class="ds-field__content">
          <label class="ds-field__label" [for]="inputId()">{{ label() }}</label>
          @if (caption() !== undefined) {
            <p [id]="captionId()" class="ds-field__caption">{{ caption() }}</p>
          }
        </div>
      </div>
    } @else {
      <ng-container [ngTemplateOutlet]="box" />
    }
  `,
})
export class DsRadio {
  /** The value submitted, and the one the group's `value` refers to. */
  readonly value = input.required<string>();
  /** Checked, outside a group (inside one, the group's `value` decides). Two-way: `[(checked)]`. */
  readonly checked = model(false);
  /** Figma "Field Label" (Choice Card "Title"). Without it the radio is bare and needs `aria-label`. */
  readonly label = input<string>();
  /** Figma Field "Description". */
  readonly caption = input<string>();
  /** Figma Field "Control": the radio before (`start`, default) or after (`end`) the label. */
  readonly control = input<'start' | 'end'>('start');
  /** Figma "Choice Card": the field in a bordered card, filled when checked; a click anywhere selects it. */
  readonly card = input(false, { transform: booleanAttribute });
  /** Extra classes on the field (the element React's Radio puts `className` on). */
  readonly fieldClass = input<string>();
  /** Figma State=Invalid; a group with `error` or `invalid` sets it on every radio. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The form name, outside a group (inside one, the group's). */
  readonly name = input<string>();
  readonly id = input<string>();
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });

  protected readonly group = inject(DsRadioGroup, { optional: true });
  private readonly autoId = uniqueId('ds-radio');
  protected readonly inputId = computed(() => this.id() ?? this.autoId);
  protected readonly captionId = computed(() => `${this.inputId()}-caption`);
  protected readonly inputName = computed(() => this.name() ?? this.group?.groupName());
  protected readonly isChecked = computed(() => (this.group ? this.group.value() === this.value() : this.checked()));
  protected readonly isInvalid = computed(() => this.invalid() || (this.group?.isInvalid() ?? false));
  protected readonly describedBy = computed(() => [this.caption() !== undefined ? this.captionId() : null, this.ariaDescribedby(), this.group?.describedBy()].filter(Boolean).join(' ') || null);

  protected changed(event: Event) {
    if (!(event.target as HTMLInputElement).checked) return;
    if (this.group) this.group.select(this.value());
    else this.checked.set(true);
  }
}
