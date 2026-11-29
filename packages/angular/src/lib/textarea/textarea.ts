import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, afterRenderEffect, booleanAttribute, computed, forwardRef, inject, input, model, output, signal, viewChild } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { DS_FIELD } from '../field/field-context';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-field*, ds-textarea*, ds-progress-circle*); this component renders ds-react's
// Textarea markup.

/** As Input and Select: Sort UI 2.0 has one field style (`default`); `shadow` adds Shadow/xs, `soft` is a borderless tinted field. */
export type TextareaVariant = 'default' | 'shadow' | 'soft';

/**
 * Figma "Textarea": a multi-line text field, 64 px tall at least, growing with its text, in a Field for `label`,
 * `caption` and `error`:
 *
 *     <ds-textarea label="Summary" caption="Shown at the top of the release notes." [(value)]="summary" />
 *     <ds-textarea label="Post" [maxlength]="280" showCount [formField]="form.post" />      (Signal Forms)
 *     <ds-textarea label="Bio" formControlName="bio" />                                       (Reactive Forms, ngModel)
 *
 * The element itself takes no space (`display: contents`). `showCount` with `maxlength` (or a soft `limit`, which lets
 * typing go over and turns red) adds the "Character limit" demo's count and Progress circle to the label row. Inside a
 * `div[dsField]` it takes the Field's id, description and state.
 */
@Component({
  selector: 'ds-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DsTextarea), multi: true }],
  host: {
    style: 'display: contents',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.label]': 'null',
    '[attr.caption]': 'null',
    '[attr.error]': 'null',
    '[attr.invalid]': 'null',
    '[attr.touched]': 'null',
    '[attr.showCount]': 'null',
    '[attr.limit]': 'null',
    '[attr.maxlength]': 'null',
    '[attr.variant]': 'null',
    '[attr.resizable]': 'null',
    '[attr.fieldClass]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.name]': 'null',
    '[attr.rows]': 'null',
    '[attr.disabled]': 'null',
    '[attr.readonly]': 'null',
    '[attr.required]': 'null',
    '[attr.id]': 'null',
  },
  template: `
    <div [class]="fieldClass() ? 'ds-field ' + fieldClass() : 'ds-field'">
      @if (label() !== undefined || counting()) {
        <div class="ds-field__label-row">
          @if (label() !== undefined) {
            <label class="ds-field__label" [for]="textareaId()">{{ label() }}</label>
          }
          @if (counting()) {
            <span [id]="countId()" class="ds-field__addon ds-textarea__count" [class.ds-textarea__count--over]="over()"
              ><span aria-hidden="true">{{ left() }}</span
              ><span class="ds-textarea__count-label">{{ countLabel() }}</span
              ><div
                role="progressbar"
                aria-valuemin="0"
                [attr.aria-valuemax]="maxChars()"
                [attr.aria-valuenow]="current()"
                aria-hidden="true"
                class="ds-progress-circle ds-textarea__progress"
                [style]="progressStyle()"
              ><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="ds-progress-circle__track" cx="50" cy="50" r="45" /><circle class="ds-progress-circle__indicator" cx="50" cy="50" r="45" pathLength="100" /></svg></div
            ></span>
          }
        </div>
      }
      <textarea
        #native
        [id]="textareaId()"
        [class]="textareaClasses()"
        [disabled]="isDisabled()"
        [readOnly]="readonly()"
        [required]="isRequired()"
        [attr.placeholder]="placeholder() ?? null"
        [attr.name]="name() || null"
        [attr.rows]="rows() ?? null"
        [attr.maxlength]="maxlength() ?? null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledby() ?? null"
        [attr.aria-invalid]="isInvalid() || null"
        [attr.aria-describedby]="describedBy()"
        (input)="edit($event)"
        (blur)="blurred()"
      ></textarea>
      @if (help() !== undefined) {
        <p [id]="captionId()" class="ds-field__caption" [class.ds-field__caption--error]="hasError()">{{ help() }}</p>
      }
    </div>
  `,
})
export class DsTextarea implements FormValueControl<string>, ControlValueAccessor {
  /** The text. Two-way: `[(value)]`; also the value for Signal Forms (`[formField]`). */
  readonly value = model('');
  /** Figma "Field Label": a `<label>` tied to the textarea. */
  readonly label = input<string>();
  /** Figma Field "Description": help text under the textarea. */
  readonly caption = input<string>();
  /** Figma State=Invalid (Field "Error"): the message replaces the description and marks the textarea invalid. */
  readonly error = input<string>();
  /** Figma State=Invalid without a message. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /**
   * Whether the user has left the field. Signal Forms binds it, so a form's `invalid` waits until then; without a
   * form it stays `true` and `invalid` shows at once.
   */
  readonly touched = input<boolean, unknown>(true, { transform: (value: unknown) => value !== false });
  /** Figma "Character limit" demo: the characters left and a Progress circle. Needs `maxlength` or `limit`. */
  readonly showCount = input(false, { transform: booleanAttribute });
  /** A soft limit for `showCount`: past it the count goes negative and red, and the textarea is marked invalid. */
  readonly limit = input<number>();
  /** The native `maxlength`: the browser stops typing at it. */
  readonly maxlength = input<number>();
  readonly variant = input<TextareaVariant>('default');
  /** Lets the user drag the height (off by default: the box grows with its text, as in Figma). */
  readonly resizable = input(false, { transform: booleanAttribute });
  /** Extra classes on the field (the element React's Textarea puts `className` on). */
  readonly fieldClass = input<string>();
  readonly placeholder = input<string>();
  readonly name = input<string>('');
  readonly rows = input<number>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });

  /** Signal Forms: marks the field touched when focus leaves the control. */
  readonly touch = output<void>();
  // Inside a Field: its ids, its description and its state.
  private readonly field = inject(DS_FIELD, { optional: true });
  private readonly autoId = uniqueId('ds-textarea');
  private readonly formDisabled = signal(false);
  private readonly native = viewChild.required<ElementRef<HTMLTextAreaElement>>('native');
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    // React renders the first value as the textarea's text (its default value); later values are its property.
    afterNextRender(() => {
      this.native().nativeElement.defaultValue = this.value();
    });
  }

  // As Input: keeps the native textarea in step with the model, also when a value is set back before a render.
  protected readonly syncValue = afterRenderEffect(() => {
    const value = this.value();
    const el = this.native().nativeElement;
    if (el.value !== value) el.value = value;
  });

  protected readonly textareaId = computed(() => this.id() ?? this.field?.id() ?? this.autoId);
  protected readonly captionId = computed(() => `${this.textareaId()}-caption`);
  protected readonly countId = computed(() => `${this.textareaId()}-count`);
  protected readonly hasError = computed(() => !!this.error());
  protected readonly help = computed(() => (this.hasError() ? this.error() : this.caption()));

  // The count follows the value, in characters (code points), as React's.
  private readonly length = computed(() => [...this.value()].length);
  protected readonly maxChars = computed(() => this.limit() ?? this.maxlength());
  protected readonly counting = computed(() => this.showCount() && this.maxChars() !== undefined);
  protected readonly left = computed(() => (this.counting() ? this.maxChars()! - this.length() : 0));
  protected readonly over = computed(() => this.counting() && this.left() < 0);
  protected readonly current = computed(() => Math.max(0, Math.min(this.length(), this.maxChars() ?? 0)));
  protected readonly percent = computed(() => {
    const max = this.maxChars() ?? 0;
    return max > 0 ? (this.current() / max) * 100 : 0;
  });
  // In React's order: the inline style is compared as written.
  protected readonly progressStyle = computed(() => ({ '--progress': this.percent(), '--progress-circle-size': 'var(--ds-spacing-4)', '--progress-circle-thickness': 15 }));
  protected readonly countLabel = computed(() => (this.over() ? `${-this.left()} characters over the limit of ${this.maxChars()}` : `${this.left()} of ${this.maxChars()} characters left`));

  // A form's `invalid` shows once the field is touched (Signal Forms binds `touched`); an `error` message always shows.
  protected readonly isInvalid = computed(() => this.hasError() || (this.invalid() && this.touched()) || this.over() || (this.field?.invalid() ?? false));
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled() || (this.field?.disabled() ?? false));
  protected readonly isRequired = computed(() => this.required() || (this.field?.required() ?? false));
  protected readonly describedBy = computed(
    () => [this.help() !== undefined ? this.captionId() : null, this.counting() ? this.countId() : null, this.field?.describedBy(), this.ariaDescribedby()].filter(Boolean).join(' ') || null,
  );
  protected readonly textareaClasses = computed(() => ['ds-textarea', this.variant() !== 'default' && `ds-textarea--${this.variant()}`, this.resizable() && 'ds-textarea--resize'].filter(Boolean).join(' '));

  protected edit(event: Event) {
    const text = (event.target as HTMLTextAreaElement).value;
    this.value.set(text);
    this.onChange(text);
  }

  protected blurred() {
    this.onTouched();
    this.touch.emit();
  }

  writeValue(value: unknown) {
    this.value.set(value == null ? '' : String(value));
  }
  registerOnChange(fn: (value: string) => void) {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean) {
    this.formDisabled.set(disabled);
  }
}
