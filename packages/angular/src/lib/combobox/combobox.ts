import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, afterNextRender, afterRenderEffect, booleanAttribute, computed, contentChild, effect, forwardRef, inject, input, model, output, signal, untracked, viewChild } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type { FormValueControl } from '@angular/forms/signals';
import { revealInList } from '@helloantek/ds-core';
import { DS_FIELD } from '../field/field-context';
import { uniqueId } from '../internal/ids';
import { popupPlacement } from '../internal/placement';
import type { SelectGroup, SelectItem, SelectOption, SelectSeparator } from '../select/select';
import { DsLeadingIcon } from '../slots/slots';

/** The browser's message when typed text matches no option of a required Combobox. */
const CHOOSE_AN_OPTION = 'Choose an option from the list.';

// Styles live in @helloantek/ds-css (ds-field*, ds-combobox*, and ds-select* for the menu and its options); this
// component renders ds-react's Combobox markup and the WAI-ARIA combobox with list autocomplete
// (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-autocomplete-list/): typing filters the options,
// arrows move through them, Enter picks one, Escape closes the list (and clears the text when closed).

/** Figma "Size": 32, 36 and 40 px tall. */
export type ComboboxSize = 'default' | 'lg' | 'xl';
/** As Input and Select: `default` (the Sort UI 2.0 field), `shadow` adds Shadow/xs, `soft` is a borderless tinted field. */
export type ComboboxVariant = 'default' | 'shadow' | 'soft';

/** Figma "Leading slot": a 20 px picture before the text, e.g. the selected person's `<span dsAvatar size="xs">`. */
@Directive({ selector: '[dsComboboxMedia]' })
export class DsComboboxMedia {}

const isSeparator = (item: SelectItem): item is SelectSeparator => 'type' in item && item.type === 'separator';
const isGroup = (item: SelectItem): item is SelectGroup => 'options' in item;
const isOption = (item: SelectItem): item is SelectOption => 'value' in item;
const toList = (value: string | string[] | null | undefined) => (value == null ? [] : Array.isArray(value) ? value : [value]);
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
/** The default filter: the label contains the text, ignoring case and accents. */
export const comboboxContains = (option: SelectOption, query: string) => fold(option.label).includes(fold(query));

type Row =
  | { kind: 'option'; key: string; option: SelectOption }
  | { kind: 'separator'; key: string }
  | { kind: 'note'; key: string; label: string }
  | { kind: 'group'; key: string; id: string; label: string; caption?: string; options: SelectOption[] };

/**
 * Figma "Combobox": a text field that filters a list of options.
 *
 *     <ds-combobox label="Framework" placeholder="Select a framework" [options]="frameworks" [(value)]="framework" />
 *     <ds-combobox multiple aria-label="Frameworks" [options]="frameworks" [(value)]="picked"><svg dsLeadingIcon …></svg></ds-combobox>
 *
 * The options are the Select's items (options, groups, separators). `value` is the selected value (`null` for none),
 * or a list with `multiple` (Figma Chips); it works with Signal Forms (`[formField]`), Reactive Forms and `ngModel`.
 * `dsLeadingIcon` marks the leading icon and `dsComboboxMedia` the leading slot. The element itself takes no space
 * (`display: contents`). Keyboard: typing filters; ↓ / ↑ open and move, Enter picks, Escape closes (and clears when
 * closed); with `multiple`, Backspace removes the last chip.
 */
@Component({
  selector: 'ds-combobox',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DsCombobox), multi: true }],
  host: {
    style: 'display: contents',
    '[attr.aria-label]': 'null',
    '[attr.aria-describedby]': 'null',
    '[attr.label]': 'null',
    '[attr.caption]': 'null',
    '[attr.error]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.variant]': 'null',
    '[attr.size]': 'null',
    '[attr.multiple]': 'null',
    '[attr.disabled]': 'null',
    '[attr.required]': 'null',
    '[attr.invalid]': 'null',
    '[attr.touched]': 'null',
    '[attr.name]': 'null',
    '[attr.id]': 'null',
    '[attr.open]': 'null',
    '[attr.emptyMessage]': 'null',
  },
  template: `
    <div [class]="'ds-field ds-field--' + size() + ' ds-combobox'">
      @if (label() !== undefined) {
        <label class="ds-field__label" [id]="labelId()" [attr.for]="inputId()">{{ label() }}</label>
      }
      <div class="ds-select__anchor">
        <!-- A click anywhere in the field focuses the text, as on a native input. -->
        <div [class]="fieldClasses()" (mousedown)="fieldDown($event)">
          @if (media()) {
            <span class="ds-combobox__media" aria-hidden="true"><ng-content select="[dsComboboxMedia]" /></span>
          }
          <div class="ds-combobox__body">
            @if (leadingIcon()) {
              <span class="ds-combobox__icon" aria-hidden="true"><ng-content select="[dsLeadingIcon]" /></span>
            }
            @if (multiple()) {
              @for (option of selected(); track option.value) {
                <span class="ds-combobox__chip">
                  <span class="ds-combobox__chip-label">{{ option.label }}</span>
                  @if (!isDisabled()) {
                    <!-- Out of the Tab order: Backspace in the field removes the last chip. -->
                    <button type="button" tabindex="-1" class="ds-combobox__chip-remove" [attr.aria-label]="'Remove ' + option.label" (click)="remove(option)">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
                    </button>
                  }
                </span>
              }
            }
            <input
              #input
              [id]="inputId()"
              type="text"
              role="combobox"
              class="ds-combobox__input"
              [value]="text()"
              [attr.placeholder]="multiple() && selected().length ? null : (placeholder() ?? null)"
              [disabled]="isDisabled()"
              [required]="isRequired() && !values().length"
              autocomplete="off"
              aria-autocomplete="list"
              [attr.aria-expanded]="open()"
              [attr.aria-controls]="menuId()"
              [attr.aria-activedescendant]="open() && highlighted() !== null ? optionId(highlighted()!) : null"
              [attr.aria-describedby]="describedBy()"
              [attr.aria-invalid]="isInvalid() || null"
              [attr.aria-label]="ariaLabel() ?? null"
              (input)="typed($event)"
              (click)="clicked()"
              (keydown)="keydown($event)"
              (blur)="blurred()"
            />
          </div>
          <button
            type="button"
            tabindex="-1"
            class="ds-combobox__toggle"
            [attr.aria-label]="open() ? 'Hide options' : 'Show options'"
            [attr.aria-controls]="menuId()"
            [attr.aria-expanded]="open()"
            [disabled]="isDisabled()"
            (click)="toggle()"
          >
            <svg viewBox="0.9 0.9 22.2 22.2" fill="none" stroke="currentColor" stroke-width="1.736" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
        </div>
        <div
          #menu
          [id]="menuId()"
          role="listbox"
          [class]="placed() === 'top' ? 'ds-select__menu ds-select__menu--top' : 'ds-select__menu'"
          [attr.aria-labelledby]="label() !== undefined ? labelId() : null"
          [attr.aria-label]="label() === undefined ? (ariaLabel() ?? null) : null"
          [attr.aria-multiselectable]="multiple() || null"
          tabindex="-1"
          [hidden]="!open()"
          (mousedown)="$event.preventDefault()"
          (mouseleave)="highlighted.set(null)"
        >
          @for (row of rows(); track row.key) {
            @switch (row.kind) {
              @case ('separator') {
                <div class="ds-select__separator" aria-hidden="true"></div>
              }
              @case ('note') {
                @if (row.kind === 'note') {
                  <div class="ds-select__note" aria-hidden="true"><span>{{ row.label }}</span></div>
                }
              }
              @case ('group') {
                @if (row.kind === 'group') {
                  <div role="group" [attr.aria-labelledby]="row.id">
                    <div class="ds-select__group-label" [id]="row.id" role="presentation">
                      <span>{{ row.label }}</span>
                      @if (row.caption !== undefined) {
                        <span class="ds-select__group-caption">{{ row.caption }}</span>
                      }
                    </div>
                    @for (option of row.options; track option.value) {
                      <ng-container [ngTemplateOutlet]="item" [ngTemplateOutletContext]="{ $implicit: option }" />
                    }
                  </div>
                }
              }
              @default {
                @if (row.kind === 'option') {
                  <ng-container [ngTemplateOutlet]="item" [ngTemplateOutletContext]="{ $implicit: row.option }" />
                }
              }
            }
          }
          @if (!hasOptions()) {
            <div class="ds-combobox__empty">{{ emptyMessage() }}</div>
          }
        </div>
      </div>
      @if (name()) {
        @if (multiple()) {
          @for (v of values(); track v) {
            <input type="hidden" [attr.name]="name()" [value]="v" [disabled]="isDisabled()" />
          }
        } @else {
          <input type="hidden" [attr.name]="name()" [value]="values()[0] ?? ''" [disabled]="isDisabled()" />
        }
      }
      <span class="ds-combobox__status" aria-live="polite">{{ status() }}</span>
      @if (help() !== undefined) {
        <p [id]="captionId()" [class]="hasError() ? 'ds-field__caption ds-field__caption--error' : 'ds-field__caption'">{{ help() }}</p>
      }
    </div>

    <ng-template #item let-option>
      <div
        [id]="optionId(option.value)"
        role="option"
        [class]="option.description !== undefined ? 'ds-select__option ds-select__option--large' : 'ds-select__option'"
        [attr.aria-selected]="isSelected(option)"
        [attr.aria-disabled]="option.disabled || null"
        [attr.data-highlighted]="option.value === highlighted() || null"
        (mousemove)="hover(option)"
        (click)="choose(option)"
      >
        @if (option.description === undefined) {
          <span class="ds-select__check" aria-hidden="true">
            @if (isSelected(option)) {
              <ng-container [ngTemplateOutlet]="check" />
            }
          </span>
        }
        <span class="ds-select__content">
          @if (option.icon) {
            <span class="ds-select__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="option.icon" [ngTemplateOutletContext]="{ $implicit: option }" /></span>
          }
          @if (option.media) {
            <span class="ds-select__media" aria-hidden="true"><ng-container [ngTemplateOutlet]="option.media" [ngTemplateOutletContext]="{ $implicit: option }" /></span>
          }
          @if (option.description !== undefined) {
            <span class="ds-select__text"><span class="ds-select__label">{{ option.label }}</span><span class="ds-select__description">{{ option.description }}</span></span>
          } @else {
            <span class="ds-select__label">{{ option.label }}</span>
          }
          @if (option.caption !== undefined) {
            <span class="ds-select__caption">{{ option.caption }}</span>
          }
          @if (option.description !== undefined && isSelected(option)) {
            <span class="ds-select__check" aria-hidden="true"><ng-container [ngTemplateOutlet]="check" /></span>
          }
        </span>
      </div>
    </ng-template>

    <ng-template #check>
      <svg viewBox="0.9 0.9 22.2 22.2" fill="none" stroke="currentColor" stroke-width="1.736" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
    </ng-template>
  `,
})
export class DsCombobox implements FormValueControl<string | string[] | null>, ControlValueAccessor {
  /** The selected value (`null` for none), or the list of values with `multiple`. Two-way: `[(value)]`. */
  readonly value = model<string | string[] | null>(null);
  /** Options, Figma "Select Label" groups and separators (the Select's item types). */
  readonly options = input<SelectItem[]>([]);
  /** Figma "Placeholder". */
  readonly placeholder = input<string>();
  /** Figma Field "Label". */
  readonly label = input<string>();
  /** Accessible name when there is no visible label. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** More descriptions of the field (ids). */
  readonly ariaDescribedby = input<string | undefined>(undefined, { alias: 'aria-describedby' });
  /** Figma Field "Description": help text under the field. */
  readonly caption = input<string>();
  /** Figma State=Invalid (Field "Error"): the message replaces the caption and marks the field invalid. */
  readonly error = input<string>();
  /** Figma Size. */
  readonly size = input<ComboboxSize>('default');
  /** Field style, as Input and Select. */
  readonly variant = input<ComboboxVariant>('default');
  /** Figma "Chips": several values, shown as removable chips before the text; the list stays open as you pick. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Figma State=Invalid without a message. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Whether the user has left the field (Signal Forms binds it, so a form's `invalid` waits until then). */
  readonly touched = input<boolean, unknown>(true, { transform: (value: unknown) => value !== false });
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /** Figma "Combobox Empty": shown when nothing matches the text. */
  readonly emptyMessage = input('No results.');
  /** Which options match the typed text; by default the label contains it, ignoring case and accents. */
  readonly filter = input<(option: SelectOption, query: string) => boolean>(comboboxContains);
  /** Form field name: the value is submitted through a hidden input (one per value with `multiple`). */
  readonly name = input('');
  readonly id = input<string>();
  /** Whether the list is open; `[open]="true"` opens it on first render. */
  readonly open = model(false);
  /** The typed text, as it changes. */
  readonly inputChange = output<string>();
  /** Signal Forms: marks the field touched when focus leaves the control. */
  readonly touch = output<void>();

  private readonly autoId = uniqueId('ds-combobox');
  private readonly formDisabled = signal(false);
  private onChange: (value: string | string[] | null) => void = () => {};
  private onTouched: () => void = () => {};
  private readonly destroyRef = inject(DestroyRef);
  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  protected readonly leadingIcon = contentChild(DsLeadingIcon);
  protected readonly media = contentChild(DsComboboxMedia);

  /** The typed text, or null while the field shows the selection (single) or nothing (multiple): then every option shows. */
  protected readonly query = signal<string | null>(null);
  /** The value of the option with visual focus. */
  protected readonly highlighted = signal<string | null>(null);
  /** What changed, read out through a live region. */
  protected readonly status = signal('');

  // Inside a Field (div[dsField]): its ids, its description and its state, as React's useField().
  protected readonly field = inject(DS_FIELD, { optional: true });
  protected readonly inputId = computed(() => this.id() ?? this.field?.id() ?? this.autoId);
  protected readonly labelId = computed(() => `${this.inputId()}-label`);
  protected readonly menuId = computed(() => `${this.inputId()}-menu`);
  protected readonly captionId = computed(() => `${this.inputId()}-caption`);
  private readonly all = computed(() => this.options().flatMap((item) => (isGroup(item) ? item.options : isOption(item) ? [item] : [])));
  // Values can hold any text, so option ids use the position in the full list.
  protected optionId(value: string) {
    return `${this.inputId()}-option-${this.all().findIndex((o) => o.value === value)}`;
  }

  protected readonly values = computed(() => toList(this.value()));
  protected readonly selected = computed(() => this.values().map((v) => this.all().find((o) => o.value === v)).filter((o): o is SelectOption => o !== undefined));
  protected readonly hasError = computed(() => !!this.error());
  protected readonly isInvalid = computed(() => this.hasError() || (this.invalid() && this.touched()) || (this.field?.invalid() ?? false));
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled() || (this.field?.disabled() ?? false));
  protected readonly isRequired = computed(() => this.required() || (this.field?.required() ?? false));
  protected readonly help = computed(() => (this.hasError() ? this.error() : this.caption()));
  protected readonly describedBy = computed(() => [this.help() !== undefined ? this.captionId() : null, this.field?.describedBy(), this.ariaDescribedby()].filter(Boolean).join(' ') || null);
  protected readonly fieldClasses = computed(() =>
    ['ds-combobox__field', this.variant() !== 'default' && `ds-combobox__field--${this.variant()}`, this.isInvalid() && 'ds-combobox__field--invalid', this.isDisabled() && 'ds-combobox__field--disabled'].filter(Boolean).join(' '),
  );
  protected readonly text = computed(() => this.query() ?? (!this.multiple() ? (this.selected()[0]?.label ?? '') : ''));

  // The list after filtering: empty groups go, and separators only stay between what is left.
  private readonly visible = computed(() => {
    const query = this.query();
    const options = this.options();
    if (!query) return options;
    const filter = this.filter();
    const kept: SelectItem[] = [];
    for (const item of options) {
      if (isGroup(item)) {
        const matches = item.options.filter((o) => filter(o, query));
        if (matches.length) kept.push({ ...item, options: matches });
      } else if (isOption(item)) {
        if (filter(item, query)) kept.push(item);
      } else if (isSeparator(item)) {
        if (kept.length && !isSeparator(kept[kept.length - 1])) kept.push(item);
      }
    }
    while (kept.length && isSeparator(kept[kept.length - 1])) kept.pop();
    return kept;
  });
  private readonly flat = computed(() => this.visible().flatMap((item) => (isGroup(item) ? item.options : isOption(item) ? [item] : [])).filter((o) => !o.disabled));
  protected readonly hasOptions = computed(() => this.visible().some((item) => isGroup(item) || isOption(item)));
  protected readonly rows = computed<Row[]>(() =>
    this.visible().map((item, i): Row => {
      if (isSeparator(item)) return { kind: 'separator', key: `separator-${i}` };
      if (isGroup(item)) return { kind: 'group', key: `group-${i}`, id: `${this.inputId()}-group-${i}`, label: item.label, caption: item.caption, options: item.options };
      if (isOption(item)) return { kind: 'option', key: `option-${item.value}`, option: item };
      return { kind: 'note', key: `note-${i}`, label: item.label };
    }),
  );
  protected readonly placed = popupPlacement(() => this.menu()?.nativeElement, () => this.open(), () => 'bottom', { constrain: true });

  constructor() {
    let initial: string | string[] | null = null;
    afterNextRender(() => {
      initial = this.value();
      if (this.isDisabled() && this.open()) this.open.set(false);
      // Like a native field, the value goes back to its first value when the form is reset; typed text goes.
      const form = this.inputEl().nativeElement.form;
      if (!form) return;
      const reset = () => {
        this.value.set(initial);
        this.query.set(null);
        this.close();
      };
      form.addEventListener('reset', reset);
      this.destroyRef.onDestroy(() => form.removeEventListener('reset', reset));
    });
    // Keep the highlighted option in view.
    // Also when the value comes from outside (a form control, a binding).
    afterRenderEffect(() => this.syncValidity());
    afterRenderEffect(() => {
      const value = this.highlighted();
      if (this.open() && value !== null) revealInList(document.getElementById(this.optionId(value)));
    });
    // Results are read out after typing (the list itself changes silently).
    effect(() => {
      const open = this.open(), query = this.query(), count = this.flat().length;
      if (!open || query === null) return;
      untracked(() => this.status.set(count ? `${count} ${count === 1 ? 'result' : 'results'}` : this.emptyMessage()));
    });
  }

  protected isSelected(option: SelectOption) {
    return this.values().includes(option.value);
  }

  /** A required Combobox needs a chosen option: text that matches none stops the submit like an empty field does. Set at once, so a submit right after a pick (Enter) sees it. */
  private syncValidity() {
    const unchosen = this.isRequired() && !this.values().length && this.text().trim() !== '';
    this.inputEl().nativeElement.setCustomValidity(unchosen ? CHOOSE_AN_OPTION : '');
  }

  private update(next: string[]) {
    if (this.multiple()) {
      this.value.set(next);
      this.onChange(next);
    } else if (next[0] !== this.values()[0]) {
      this.value.set(next[0] ?? null);
      this.onChange(next[0] ?? null);
    }
    this.syncValidity();
  }
  private setText(next: string | null) {
    this.query.set(next);
    this.inputChange.emit(next ?? '');
    this.syncValidity();
  }
  private close() {
    this.open.set(false);
    this.highlighted.set(null);
  }
  protected choose(option: SelectOption) {
    if (option.disabled) return;
    if (!this.multiple()) {
      this.update([option.value]);
      this.setText(null);
      this.close();
      return;
    }
    const values = this.values();
    const on = values.includes(option.value);
    this.update(on ? values.filter((v) => v !== option.value) : [...values, option.value]);
    this.status.set(`${option.label} ${on ? 'removed' : 'added'}`);
    this.setText(null);
    this.highlighted.set(option.value);
  }
  protected remove(option: SelectOption) {
    this.update(this.values().filter((v) => v !== option.value));
    this.status.set(`${option.label} removed`);
  }
  private step(by: number) {
    const flat = this.flat();
    if (!flat.length) return;
    const at = flat.findIndex((o) => o.value === this.highlighted());
    const next = at < 0 ? (by > 0 ? 0 : flat.length - 1) : Math.min(flat.length - 1, Math.max(0, at + by));
    this.highlighted.set(flat[next].value);
  }
  private openList(highlight?: 'first' | 'last' | 'selected') {
    const flat = this.flat();
    this.open.set(true);
    if (highlight === 'first') this.highlighted.set(flat[0]?.value ?? null);
    else if (highlight === 'last') this.highlighted.set(flat[flat.length - 1]?.value ?? null);
    else if (highlight === 'selected') this.highlighted.set(flat.find((o) => this.values().includes(o.value))?.value ?? flat[0]?.value ?? null);
  }
  protected hover(option: SelectOption) {
    if (option.value !== this.highlighted()) this.highlighted.set(option.disabled ? null : option.value);
  }

  protected fieldDown(event: MouseEvent) {
    const input = this.inputEl().nativeElement;
    if (event.target === input || this.isDisabled()) return;
    event.preventDefault();
    input.focus();
  }
  protected typed(event: Event) {
    this.setText((event.target as HTMLInputElement).value);
    this.open.set(true);
    this.highlighted.set(null);
  }
  protected clicked() {
    if (!this.open()) this.openList();
  }
  protected toggle() {
    this.inputEl().nativeElement.focus();
    if (this.open()) this.close();
    else this.openList();
  }
  protected blurred() {
    // An emptied single field clears its value; any other text goes back to the selection.
    if (!this.multiple() && this.query() === '') this.update([]);
    this.setText(null);
    this.close();
    this.onTouched();
    this.touch.emit();
  }

  protected keydown(event: KeyboardEvent) {
    if (this.isDisabled() || event.defaultPrevented) return;
    const { key, altKey } = event;
    const open = this.open();
    let handled = true;
    if (key === 'ArrowDown') {
      if (!open) this.openList(altKey ? undefined : 'selected');
      else this.step(1);
    } else if (key === 'ArrowUp') {
      if (!open) this.openList('last');
      else if (altKey) this.close();
      else this.step(-1);
    } else if (key === 'Enter' && open && this.highlighted() !== null) {
      const option = this.flat().find((o) => o.value === this.highlighted());
      if (option) this.choose(option);
    } else if (key === 'Escape') {
      if (open) this.close();
      // A closed list: Escape clears the text (and a single value), as in the APG example.
      else if (this.text()) {
        this.setText(null);
        if (!this.multiple()) this.update([]);
      } else handled = false;
    } else if (key === 'Backspace' && this.multiple() && !this.query() && this.selected().length) {
      this.remove(this.selected()[this.selected().length - 1]);
    } else if (key === 'Home' || key === 'End') {
      // Move the caret, and leave the highlight alone.
      this.highlighted.set(null);
      handled = false;
    } else handled = false;
    if (handled) event.preventDefault();
  }

  writeValue(value: unknown) {
    this.value.set(value == null ? (this.multiple() ? [] : null) : Array.isArray(value) ? value.map(String) : String(value));
  }
  registerOnChange(fn: (value: string | string[] | null) => void) {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void) {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean) {
    this.formDisabled.set(disabled);
  }
}
