import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, afterRenderEffect, booleanAttribute, computed, forwardRef, inject, input, model, numberAttribute, output, signal, viewChild } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { DS_FIELD } from '../field/field-context';

// Styles live in @helloantek/ds-css (ds-input-otp*); this component renders ds-react's InputOTP markup. One real
// <input autocomplete="one-time-code"> lies, invisible, over the slots: it takes typing, paste, Backspace and the
// phone's code autofill, and screen readers meet one text field. The slots only draw its value and where the next
// character goes.

/** Figma Layout: the slots joined in groups (Single / Two / Three groups) or each in its own box (Cells). */
export type InputOTPLayout = 'groups' | 'cells';
/** Which characters a slot takes: digits (default), letters and digits, or any character matching a RegExp. */
export type InputOTPPattern = 'digits' | 'alphanumeric' | RegExp;

// A pattern with the g or y flag keeps lastIndex between test() calls and would skip every other character.
const stateless = (pattern: RegExp) => (pattern.global || pattern.sticky ? new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, '')) : pattern);
const accepts = (pattern: InputOTPPattern, ch: string) =>
  pattern === 'digits' ? /^[0-9]$/.test(ch) : pattern === 'alphanumeric' ? /^[a-zA-Z0-9]$/.test(ch) : stateless(pattern).test(ch);

/**
 * Figma "Input OTP": a one-time code in a row of slots.
 *
 *     <ds-input-otp aria-label="Verification code" [(value)]="code" (complete)="verify($event)" />
 *     <div dsField label="Recovery code"><ds-input-otp [groups]="2" [formField]="form.code" /></div>
 *
 * The element itself takes no space (`display: contents`); `otpStyle` and `otpClass` go on the slots' row. Inside a
 * `div[dsField]` it takes the Field's id, description and state.
 */
@Component({
  selector: 'ds-input-otp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DsInputOTP), multi: true }],
  host: {
    style: 'display: contents',
    '[attr.aria-label]': 'null',
    '[attr.length]': 'null',
    '[attr.layout]': 'null',
    '[attr.groups]': 'null',
    '[attr.separator]': 'null',
    '[attr.pattern]': 'null',
    '[attr.invalid]': 'null',
    '[attr.disabled]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.name]': 'null',
    '[attr.id]': 'null',
    '[attr.autofocus]': 'null',
  },
  template: `
    <div [class]="classes()" [attr.style]="otpStyle() ?? null">
      @for (size of sizes(); track $index; let g = $index) {
        @if (g > 0 && separator() && layout() !== 'cells') {
          <div class="ds-input-otp__separator">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14" /></svg>
          </div>
        }
        <div class="ds-input-otp__group" aria-hidden="true">
          @for (i of slotsOf(g); track i) {
            <div [class]="i === active() ? 'ds-input-otp__slot ds-input-otp__slot--active' : 'ds-input-otp__slot'" [attr.data-index]="i">{{ code()[i] ?? '' }}@if (code()[i] === undefined && i === active()) {<span class="ds-input-otp__caret"></span>}</div>
          }
        </div>
      }
      <input
        #native
        [attr.id]="inputId() ?? null"
        class="ds-input-otp__input"
        type="text"
        [attr.name]="name() || null"
        [attr.minlength]="length()"
        autocomplete="one-time-code"
        [attr.inputmode]="charPattern() === 'digits' ? 'numeric' : 'text'"
        [attr.pattern]="htmlPattern()"
        spellcheck="false"
        [disabled]="isDisabled()"
        [required]="field?.required() ?? false"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-describedby]="field?.describedBy() ?? null"
        [attr.aria-invalid]="isInvalid() || null"
        (input)="edit($event)"
        (focus)="focused($event)"
        (blur)="blurred()"
        (select)="selected($event)"
      />
    </div>
  `,
})
export class DsInputOTP implements FormValueControl<string>, ControlValueAccessor {
  /** The code. Two-way: `[(value)]`; also the value for Signal Forms (`[formField]`). */
  readonly value = model('');
  /** How many characters (default 6). */
  readonly length = input(6, { transform: numberAttribute });
  /** Figma Layout (default `groups`). */
  readonly layout = input<InputOTPLayout>('groups');
  /** Figma Single / Two / Three groups: how many groups the slots split into (default 1); ignored for `cells`. */
  readonly groups = input(1, { transform: numberAttribute });
  /** Figma "Separator": a minus between groups (default true). */
  readonly separator = input(true, { transform: booleanAttribute });
  /** Which characters are accepted (default `digits`); others are dropped as you type or paste. */
  readonly charPattern = input<InputOTPPattern>('digits', { alias: 'pattern' });
  /** Figma State=Invalid. A surrounding Field's error sets it too. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Not a Figma property ("Input OTP" demo): the slots share the container's width. */
  readonly fullWidth = input(false, { transform: booleanAttribute });
  /** Submits the code with a form. */
  readonly name = input<string>('');
  /** Names the field when there is no Field label, e.g. "Verification code". */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly autofocus = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  /** Inline styles on the slots' row (the element React's InputOTP puts `style` on), e.g. `--otp-slot-height: 48px`. */
  readonly otpStyle = input<string>();
  /** Extra classes on the slots' row. */
  readonly otpClass = input<string>();
  /** Emits the code once every slot is filled, e.g. to submit. */
  readonly complete = output<string>();
  /** Signal Forms: marks the field touched when focus leaves the control. */
  readonly touch = output<void>();

  protected readonly field = inject(DS_FIELD, { optional: true });
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>('native');
  private readonly hasFocus = signal(false);
  private readonly formDisabled = signal(false);
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  protected readonly code = computed(() => this.value().slice(0, this.length()));
  protected readonly inputId = computed(() => this.id() ?? this.field?.id());
  protected readonly isInvalid = computed(() => this.invalid() || (this.field?.invalid() ?? false));
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled() || (this.field?.disabled() ?? false));
  protected readonly htmlPattern = computed(() => {
    const pattern = this.charPattern();
    return pattern === 'digits' ? `[0-9]{${this.length()}}` : pattern === 'alphanumeric' ? `[a-zA-Z0-9]{${this.length()}}` : null;
  });
  // Split the slots: one group per slot for Cells, otherwise `groups` groups as even as possible (6 in 2 → 3 + 3).
  protected readonly sizes = computed(() => {
    const length = this.length();
    const count = this.layout() === 'cells' ? length : Math.max(1, Math.min(this.groups(), length));
    return Array.from({ length: count }, (_, i) => Math.floor(length / count) + (i < length % count ? 1 : 0));
  });
  protected readonly active = computed(() => (this.hasFocus() ? Math.min(this.code().length, this.length() - 1) : -1));
  protected readonly classes = computed(() =>
    [
      'ds-input-otp',
      this.layout() === 'cells' && 'ds-input-otp--cells',
      this.isInvalid() && 'ds-input-otp--invalid',
      this.isDisabled() && 'ds-input-otp--disabled',
      this.fullWidth() && 'ds-input-otp--full-width',
      this.otpClass(),
    ]
      .filter(Boolean)
      .join(' '),
  );

  constructor() {
    afterNextRender(() => {
      if (this.autofocus()) this.native().nativeElement.focus();
    });
  }

  // Keeps the native input in step with the code, also when a value is set back before a render.
  protected readonly syncValue = afterRenderEffect(() => {
    const code = this.code();
    const el = this.native().nativeElement;
    if (el.value !== code) el.value = code;
  });

  /** The slot indexes of group `g`. */
  protected slotsOf(g: number) {
    const sizes = this.sizes();
    const start = sizes.slice(0, g).reduce((sum, size) => sum + size, 0);
    return Array.from({ length: sizes[g] }, (_, i) => start + i);
  }

  protected edit(event: Event) {
    const el = event.target as HTMLInputElement;
    const previous = this.code();
    const next = [...el.value].filter((ch) => accepts(this.charPattern(), ch)).join('').slice(0, this.length());
    if (next === previous) {
      // A rejected character: put the input back to the code so the caret does not drift.
      el.value = previous;
      return;
    }
    this.value.set(next);
    this.onChange(next);
    if (next.length === this.length() && previous.length < this.length()) this.complete.emit(next);
  }

  protected focused(event: FocusEvent) {
    this.hasFocus.set(true);
    // Typing continues after the last character, whichever slot was clicked.
    const el = event.target as HTMLInputElement;
    el.setSelectionRange(el.value.length, el.value.length);
  }

  protected blurred() {
    this.hasFocus.set(false);
    this.onTouched();
    this.touch.emit();
  }

  protected selected(event: Event) {
    const el = event.target as HTMLInputElement;
    if (el.selectionStart !== el.value.length || el.selectionEnd !== el.value.length) el.setSelectionRange(el.value.length, el.value.length);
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
