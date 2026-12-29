import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, ElementRef, TemplateRef, afterRenderEffect, computed, contentChild, inject, input, model, numberAttribute, signal, viewChild } from '@angular/core';
import { addTags, splitTags } from '@helloantek/ds-core';
import { DsFieldLabel } from '../field/field';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-tag-input*); this component renders ds-react's TagInput markup and
// behaviour. Splitting and duplicates come from ds-core (tags.ts).

export interface TagInputLabels {
  fix: string;
  duplicate: (value: string) => string;
  count: (count: number, max: number) => string;
  remove: (value: string) => string;
  edit: (value: string) => string;
}

const LABELS: TagInputLabels = {
  fix: 'Click it to fix.',
  duplicate: (value) => `${value} is already on the list.`,
  count: (count, max) => `${count}/${max}`,
  remove: (value) => `Remove ${value}`,
  edit: (value) => `Fix ${value}`,
};

/** Each chip's 12 px icon: `<ng-template dsTagInputIcon><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsTagInputIcon]' })
export class DsTagInputIcon {
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Tag Input" (`<div dsTagInput>`): several short values in one field as chips. Type and press Enter or
 * a comma, or paste a whole list (it splits at commas, spaces and new lines). Every value is checked as it lands
 * (`validate` says why one is wrong): a wrong chip turns red, and a click on it puts it back to fix; a value typed
 * again stays in the field in red and flashes the chip already there; Backspace in the empty field removes the last
 * chip; `max` is counted under the field. The chips are Badges (Secondary or Red Tint) with the `dsTagInputIcon` and a remove button.
 *
 *     <div dsTagInput label="Invite people" [(values)]="people" [validate]="emailError" [max]="10" description="…">
 *       <ng-template dsTagInputIcon><svg …mail…></svg></ng-template>
 *     </div>
 */
@Component({
  selector: 'div[dsTagInput]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsFieldLabel],
  host: {
    class: 'ds-tag-input',
    '[attr.label]': 'null',
    '[attr.helper]': 'null',
    '[attr.values]': 'null',
    '[attr.validate]': 'null',
    '[attr.max]': 'null',
    '[attr.description]': 'null',
    '[attr.limitText]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.text]': 'null',
    '[attr.duplicate]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ds-field-label [for]="inputId" [helper]="helper()">{{ label() }}</ds-field-label>
    <div [class]="firstError() !== null ? 'ds-tag-input__field ds-tag-input__field--invalid' : 'ds-tag-input__field'" (click)="focusField($event)">
      @for (value of values(); track $index + ':' + value + ':' + (duplicateAt() === $index ? flash() : 0)) {
        <span [class]="chipClass($index)">
          @if (icon(); as tpl) {
            <span class="ds-badge__lead" aria-hidden="true"><ng-container [ngTemplateOutlet]="tpl.template" /></span>
          }
          <span class="ds-badge__label">
            @if (errors()[$index] !== null) {
              <button type="button" class="ds-tag-input__fix" [attr.aria-label]="t().edit(value)" (click)="edit($index)">{{ value }}</button>
            } @else {
              {{ value }}
            }
          </span>
          <button type="button" class="ds-badge__remove" [attr.aria-label]="t().remove(value)" (click)="remove($index)">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="remixicon" aria-hidden="true">
              <path d="M11.9997 10.5865L16.9495 5.63672L18.3637 7.05093L13.4139 12.0007L18.3637 16.9504L16.9495 18.3646L11.9997 13.4149L7.04996 18.3646L5.63574 16.9504L10.5855 12.0007L5.63574 7.05093L7.04996 5.63672L11.9997 10.5865Z" />
            </svg>
          </button>
        </span>
      }
      @if (!full()) {
        <input
          #field
          [id]="inputId"
          [class]="duplicateAt() >= 0 ? 'ds-tag-input__input ds-tag-input__input--duplicate' : 'ds-tag-input__input'"
          [value]="text()"
          [attr.placeholder]="placeholder() ?? null"
          [attr.aria-describedby]="helpId"
          [attr.aria-invalid]="duplicateAt() >= 0 || firstError() !== null || null"
          (input)="onInput($event)"
          (keydown)="onKeyDown($event)"
          (paste)="onPaste($event)"
          (blur)="onBlur()"
        />
      }
    </div>
    @if (message() !== undefined || max() !== undefined) {
      <div class="ds-tag-input__help" [id]="helpId">
        <p [class]="messageClass()" aria-live="polite">{{ message() }}</p>
        @if (max() !== undefined) {
          <span class="ds-tag-input__count">{{ t().count(values().length, max()!) }}</span>
        }
      </div>
    }
  `,
})
export class DsTagInput {
  /** Figma Field Label: "Invite people". */
  readonly label = input.required<string>();
  /** Figma Field Label "Helper": "(Optional)". */
  readonly helper = input<string>();
  /** The values, two-way with `[(values)]`. */
  readonly values = model<string[]>([]);
  /** Says why a value is wrong, or nothing when it is fine. */
  readonly validate = input<(value: string) => string | null | undefined>();
  /** The most values it takes; shows the count under the field. */
  readonly max = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v === undefined || v === null ? undefined : numberAttribute(v)) });
  /** The hint under the field. */
  readonly description = input<string>();
  /** Replaces the hint once `max` is reached. */
  readonly limitText = input<string>();
  readonly placeholder = input<string>();
  /** The text being typed, two-way with `[(text)]`. */
  readonly text = model('');
  /** The value typed again: it stays in the field in red, its chip flashes and the line under the field says so. */
  readonly duplicate = model<string | null>(null);
  readonly labels = input<Partial<TagInputLabels>>({});

  protected readonly t = computed<TagInputLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly id = uniqueId('ds-tag-input');
  protected readonly inputId = `${this.id}-input`;
  protected readonly helpId = `${this.id}-help`;
  protected readonly icon = contentChild(DsTagInputIcon);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  protected readonly flash = signal(0);
  private focusNext = false;

  protected readonly full = computed(() => this.max() !== undefined && this.values().length >= this.max()!);
  protected readonly errors = computed(() => {
    const validate = this.validate();
    return this.values().map((v) => (validate ? (validate(v) ?? null) : null));
  });
  protected readonly firstError = computed(() => this.errors().find((e) => e !== null) ?? null);
  protected readonly duplicateAt = computed(() => {
    const dup = this.duplicate();
    return dup === null ? -1 : this.values().findIndex((v) => v.toLowerCase() === dup.toLowerCase());
  });
  protected readonly message = computed(() => {
    const dup = this.duplicate();
    if (this.duplicateAt() >= 0 && dup !== null) return this.t().duplicate(dup);
    const error = this.firstError();
    if (error !== null) return `${error} ${this.t().fix}`;
    return this.full() && this.limitText() !== undefined ? this.limitText() : this.description();
  });
  protected readonly messageClass = computed(() => (this.duplicateAt() >= 0 || this.firstError() !== null ? 'ds-tag-input__message ds-tag-input__message--error' : 'ds-tag-input__message'));

  constructor() {
    afterRenderEffect(() => {
      this.values();
      this.text();
      if (this.focusNext) this.field()?.nativeElement.focus();
      this.focusNext = false;
    });
    // Keeps the field in step with the text, also when a value is typed and added before a render: the binding
    // would see '' as unchanged and leave the typed value in the field.
    afterRenderEffect(() => {
      const text = this.text();
      const field = this.field()?.nativeElement;
      if (field && field.value !== text) field.value = text;
    });
  }

  protected chipClass(index: number) {
    const error = this.errors()[index] !== null;
    const flashes = index === this.duplicateAt();
    const color = error ? 'red' : 'neutral';
    return ['ds-badge', 'ds-badge--sm', `ds-badge--${color}`, 'ds-badge--tint', 'ds-tag-input__chip', flashes && this.flash() > 0 && 'ds-tag-input__chip--flash'].filter(Boolean).join(' ');
  }

  protected focusField(event: MouseEvent) {
    if (event.target === event.currentTarget) this.field()?.nativeElement.focus();
  }

  /** Adds what was typed or pasted; a duplicate stays in the field and flashes its chip. */
  private commit(raw: string) {
    if (!splitTags(raw).length) {
      this.text.set('');
      return;
    }
    const added = addTags(this.values(), raw, this.max());
    if (added.values.length !== this.values().length) this.values.set(added.values);
    const dup = added.duplicates[0];
    if (dup) {
      this.duplicate.set(dup.value);
      this.flash.update((n) => n + 1);
      this.text.set(dup.value);
    } else {
      this.duplicate.set(null);
      this.text.set('');
    }
  }

  protected remove(index: number) {
    this.values.set(this.values().filter((_, i) => i !== index));
    this.duplicate.set(null);
    this.focusNext = true;
  }

  /** A wrong value goes back into the field to fix. */
  protected edit(index: number) {
    const value = this.values()[index];
    this.values.set(this.values().filter((_, i) => i !== index));
    this.text.set(value);
    this.duplicate.set(null);
    this.focusNext = true;
  }

  protected onInput(event: Event) {
    const next = (event.target as HTMLInputElement).value;
    if (next.includes(',')) this.commit(next);
    else {
      this.text.set(next);
      if (this.duplicate() !== null) this.duplicate.set(null);
    }
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.commit(this.text());
    } else if (event.key === 'Backspace' && this.text() === '' && this.values().length) {
      event.preventDefault();
      this.remove(this.values().length - 1);
    }
  }

  protected onPaste(event: ClipboardEvent) {
    const pasted = event.clipboardData?.getData('text') ?? '';
    if (!/[\s,;]/.test(pasted.trim())) return;
    event.preventDefault();
    this.commit(this.text() + pasted);
  }

  protected onBlur() {
    if (this.text().trim() && this.duplicate() === null) this.commit(this.text());
  }
}
