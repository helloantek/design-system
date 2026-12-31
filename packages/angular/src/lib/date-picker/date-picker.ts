import { ApplicationRef, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterRenderEffect, booleanAttribute, computed, inject, input, model, numberAttribute, signal, untracked, viewChild } from '@angular/core';
import { DsButton } from '../button/button';
import { DsCalendar, type CalendarCaptionLayout, type DateRange } from '../calendar/calendar';
import { DS_FIELD } from '../field/field-context';
import { DsInput, DsInputAction } from '../input/input';
import { uniqueId } from '../internal/ids';
import { popupPlacement } from '../internal/placement';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { dayBefore } from '@helloantek/ds-core';

// Styles live in @helloantek/ds-css (classes ds-date-picker*); this renders ds-react's DatePicker markup. A button (or
// a text input) that opens a Calendar in a non-modal dialog 4 px below. Opening moves focus to the calendar's day;
// picking a date (or the second date of a range), Escape or a click outside closes it, and Escape returns focus to
// the trigger.

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const ICON = 'viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const CALENDAR_PATHS = '<rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>';

/** YYYY-MM-DD is a local day (Date.parse would read it as UTC midnight, a day early west of Greenwich). */
export function parseDate(text: string): Date | null {
  const isoDay = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
  if (isoDay) {
    const d = new Date(Number(isoDay[1]), Number(isoDay[2]) - 1, Number(isoDay[3]));
    return d.getMonth() === Number(isoDay[2]) - 1 ? d : null;
  }
  const t = Date.parse(text.trim());
  if (Number.isNaN(t)) return null;
  const d = new Date(t);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/**
 * A date (or range) field that opens a Calendar, on a native `<div>`: Sort UI 2.0 "Date Picker" demos.
 *
 *     <div dsField label="Review due"><div dsDatePicker [(value)]="due"></div></div>
 *     <div dsDatePicker mode="range" aria-label="Trip dates" showIcon [(value)]="range"></div>
 *     <div dsDatePicker input [(value)]="date"></div>       (type the date, or open the calendar from the button)
 *
 * `[(value)]` is a `Date` (or `{ from, to }` with `mode="range"`), `[(open)]`; `placeholder`, `format`, `showIcon`,
 * `align`, `fullWidth`, `name` (submits YYYY-MM-DD; a range two fields), and the Calendar's `min`, `max`,
 * `isDateDisabled`, `captionLayout`, `startMonth` / `endMonth`, `weekStartsOn`, `locale`, `today`, `numberOfMonths`,
 * `calendarWidth`. Inside a Field it takes the label, description, error and disabled state.
 */
@Component({
  selector: 'div[dsDatePicker]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsCalendar, DsInput, DsInputAction, DsLeadingIcon, DsTrailingIcon],
  host: {
    '[class]': 'classes()',
    '[attr.mode]': 'null',
    '[attr.value]': 'null',
    '[attr.placeholder]': 'null',
    '[attr.showIcon]': 'null',
    '[attr.align]': 'null',
    '[attr.fullWidth]': 'null',
    '[attr.disabled]': 'null',
    '[attr.invalid]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.name]': 'null',
    '[attr.min]': 'null',
    '[attr.max]': 'null',
    '[attr.captionLayout]': 'null',
    '[attr.weekStartsOn]': 'null',
    '[attr.locale]': 'null',
    '[attr.numberOfMonths]': 'null',
    '[attr.calendarWidth]': 'null',
    '[attr.open]': 'null',
    '[attr.input]': 'null',
    '[attr.id]': 'null',
  },
  template: `
    @if (input()) {
      <ds-input
        #textInput
        [id]="triggerId()"
        [value]="text() ?? (single() ? formatDate(single()!) : '')"
        (valueChange)="text.set($event)"
        [placeholder]="placeholder() ?? formatDate(today() ?? now)"
        [disabled]="isDisabled()"
        [invalid]="isInvalid()"
        [aria-label]="ariaLabel()"
        (focusout)="inputFocusOut($event)"
        (keydown)="inputKeydown($event)"
      >
        <button dsInputAction variant="ghost" [attr.aria-label]="single() ? 'Choose a date, ' + formatDate(single()!) : 'Choose a date'" aria-haspopup="dialog" [attr.aria-expanded]="open()" [attr.aria-controls]="open() ? panelId : null" (click)="setOpen(!open())"><svg ${ICON}>${CALENDAR_PATHS}</button>
      </ds-input>
    } @else {
      <button
        #trigger
        dsButton
        variant="outline"
        [id]="triggerId()"
        class="ds-date-picker__trigger"
        [class.ds-date-picker__trigger--placeholder]="label() === undefined"
        [disabled]="isDisabled()"
        [attr.aria-invalid]="isInvalid() || null"
        [attr.aria-label]="ariaLabel() !== undefined ? ariaLabel() + ', ' + triggerText() : null"
        [attr.aria-labelledby]="ariaLabel() === undefined && field ? field.labelId() + ' ' + triggerId() : null"
        [attr.aria-describedby]="field?.describedBy() ?? null"
        aria-haspopup="dialog"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="open() ? panelId : null"
        (click)="setOpen(!open())"
      >
        @if (showIcon()) {<svg dsLeadingIcon ${ICON}>${CALENDAR_PATHS}}{{ triggerText() }}<svg dsTrailingIcon ${ICON}><path d="m6 9 6 6 6-6" /></svg>
      </button>
    }
    <div #panel [id]="panelId" role="dialog" [attr.aria-label]="calendarLabel()" [hidden]="!open()" [class]="panelClasses()" (keydown)="panelKeydown($event)">
      @if (open()) {
        @for (s of [session()]; track s) {
          <div
            dsCalendar
            [mode]="range() ? 'range' : 'single'"
            [selected]="range() ? rangeValue() : single()"
            (selectedChange)="picked($event)"
            [min]="min()"
            [max]="max()"
            [disabledDays]="isDateDisabled()"
            [captionLayout]="captionLayout()"
            [startMonth]="startMonth()"
            [endMonth]="endMonth()"
            [weekStartsOn]="weekStartsOn()"
            [locale]="locale()"
            [today]="today()"
            [numberOfMonths]="numberOfMonths() ?? (range() ? 2 : 1)"
            [style.--calendar-month-width]="calendarWidth() ?? null"
            [aria-label]="calendarLabel()"
          ></div>
        }
      }
    </div>
    @if (name() !== undefined) {
      @if (range()) {
        <input type="hidden" [attr.name]="name()" [value]="rangeValue().from ? iso(rangeValue().from!) : ''" [disabled]="isDisabled()" />
        <input type="hidden" [attr.name]="name()" [value]="rangeValue().to ? iso(rangeValue().to!) : ''" [disabled]="isDisabled()" />
      } @else {
        <input type="hidden" [attr.name]="name()" [value]="single() ? iso(single()!) : ''" [disabled]="isDisabled()" />
      }
    }
  `,
})
export class DsDatePicker {
  /** One date (default) or a range. */
  readonly mode = input<'single' | 'range'>('single');
  /** The picked date (`Date`), or `{ from, to }` with `mode="range"`; two-way with `[(value)]`. */
  readonly value = model<Date | DateRange | null>(null);
  /** Shown while nothing is picked (default "Pick a date" / "Pick a range"). */
  readonly placeholder = input<string>();
  /** How a date is written (default: `Intl` medium, e.g. "Mar 27, 2026"; long in the input, "March 27, 2026"). */
  readonly format = input<(date: Date) => string>();
  /** A calendar icon before the date on the trigger. */
  readonly showIcon = input(false, { transform: booleanAttribute });
  /** The calendar opens under the trigger's start (default) or end. */
  readonly align = input<'start' | 'end'>('start');
  /** The trigger fills its container (default true inside a Field). */
  readonly fullWidth = input<boolean | undefined, unknown>(undefined, { transform: (v: unknown) => (v === undefined ? undefined : booleanAttribute(v)) });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Names the trigger when there is no Field label. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Submits the date as YYYY-MM-DD (a range submits two fields with this name). */
  readonly name = input<string>();
  /** The "Input" demo: type the date, or open the calendar from the button at the end (single dates). */
  readonly input = input(false, { transform: booleanAttribute });
  /** Reads a typed date (default: YYYY-MM-DD as a local day, else `Date.parse`). */
  readonly parse = input<(text: string) => Date | null>(parseDate);
  // Passed to the Calendar.
  readonly min = input<Date>();
  readonly max = input<Date>();
  readonly isDateDisabled = input<(date: Date) => boolean>();
  readonly captionLayout = input<CalendarCaptionLayout>('label');
  readonly startMonth = input<Date>();
  readonly endMonth = input<Date>();
  readonly weekStartsOn = input<0 | 1 | 2 | 3 | 4 | 5 | 6, unknown>(0, { transform: (v: unknown) => numberAttribute(v, 0) as 0 });
  readonly locale = input('en-US');
  readonly today = input<Date>();
  /** Months shown side by side (default 1, 2 for a range). */
  readonly numberOfMonths = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null ? undefined : numberAttribute(v)) });
  /** The calendar's month width, e.g. "240px" to match a 240 px field (default 256 px). */
  readonly calendarWidth = input<string>();
  /** Two-way with `[(open)]`. */
  readonly open = model(false);
  readonly id = input<string>();

  protected readonly field = inject(DS_FIELD, { optional: true });
  private readonly app = inject(ApplicationRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly autoId = uniqueId('ds-date-picker');
  protected readonly panelId = `${this.autoId}-panel`;
  protected readonly now = new Date();
  protected readonly iso = iso;
  protected readonly session = signal(0);
  protected readonly text = signal<string | null>(null);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');
  private readonly trigger = viewChild<unknown, ElementRef<HTMLElement>>('trigger', { read: ElementRef });
  private readonly textInput = viewChild<unknown, ElementRef<HTMLElement>>('textInput', { read: ElementRef });
  private readonly textInputField = viewChild(DsInput);
  private focusOnOpen = false;

  protected readonly range = computed(() => this.mode() === 'range');
  protected readonly single = computed(() => (this.range() ? null : (this.value() as Date | null)));
  protected readonly rangeValue = computed<DateRange>(() => (this.range() ? ((this.value() as DateRange | null) ?? {}) : {}));
  protected readonly isDisabled = computed(() => this.disabled() || (this.field?.disabled() ?? false));
  protected readonly isInvalid = computed(() => this.invalid() || (this.field?.invalid() ?? false));
  protected readonly triggerId = computed(() => this.id() ?? this.field?.id() ?? `${this.autoId}-trigger`);
  protected readonly calendarLabel = computed(() => (this.range() ? 'Choose dates' : 'Choose a date'));
  protected readonly label = computed(() => {
    if (this.range()) {
      const r = this.rangeValue();
      return r.from ? `${this.formatDate(r.from)} - ${r.to ? this.formatDate(r.to) : '…'}` : undefined;
    }
    const d = this.single();
    return d ? this.formatDate(d) : undefined;
  });
  // The visible text is part of the name (WCAG 2.5.3), placeholder included.
  protected readonly triggerText = computed(() => this.label() ?? this.placeholder() ?? (this.range() ? 'Pick a range' : 'Pick a date'));
  private readonly placed = popupPlacement(() => this.panel().nativeElement, () => this.open(), () => 'bottom');
  protected readonly classes = computed(() => ['ds-date-picker', (this.fullWidth() ?? !!this.field) && 'ds-date-picker--full-width'].filter(Boolean).join(' '));
  protected readonly panelClasses = computed(() => ['ds-date-picker__panel', this.align() === 'end' && 'ds-date-picker__panel--end', this.placed() === 'top' && 'ds-date-picker__panel--top'].filter(Boolean).join(' '));

  constructor() {
    // Focus the calendar's day when it opens.
    afterRenderEffect(() => {
      this.session();
      if (!this.open() || !this.focusOnOpen) return;
      this.focusOnOpen = false;
      untracked(() => this.panel().nativeElement.querySelector<HTMLElement>('.ds-calendar__day[tabindex="0"]')?.focus());
    });
    // A click or focus outside closes it.
    const outside = (event: Event) => {
      if (this.open() && !this.host.contains(event.target as Node)) this.setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    });
  }

  protected formatDate(date: Date) {
    const format = this.format();
    return format ? format(date) : new Intl.DateTimeFormat(this.locale(), { dateStyle: this.input() ? 'long' : 'medium' }).format(date);
  }

  /** Opens or closes the calendar; closing with `focusTrigger` returns focus to the trigger. */
  setOpen(next: boolean, focusTrigger = false) {
    if (next) {
      this.session.update((s) => s + 1);
      this.focusOnOpen = true;
    }
    this.open.set(next);
    if (!next && focusTrigger) {
      this.app.tick();
      (this.trigger()?.nativeElement ?? this.textInput()?.nativeElement.querySelector<HTMLElement>('.ds-input__native'))?.focus();
    }
  }

  protected picked(next: Date | DateRange | null) {
    this.value.set(next);
    if (this.range()) {
      const r = next as DateRange;
      if (r.from && r.to) this.setOpen(false, true);
    } else {
      this.text.set(null);
      this.setOpen(false, true);
    }
  }

  protected panelKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    this.setOpen(false, true);
  }

  private commitText() {
    const text = this.text();
    if (text === null) return;
    const t = text.trim();
    if (t === '') this.value.set(null);
    else {
      const d = this.parse()(t);
      const min = this.min();
      const max = this.max();
      if (d && !(min && dayBefore(d, min)) && !(max && dayBefore(max, d)) && !this.isDateDisabled()?.(d)) this.value.set(d);
    }
    this.text.set(null);
    // The field shows the date again. If nothing rendered between the typing and this commit, the [value] binding sees
    // the same date text as before and writes nothing, so a dropped day would stay typed in the field: set it here.
    const single = this.single();
    this.textInputField()?.value.set(single ? this.formatDate(single) : '');
  }

  protected inputFocusOut(event: FocusEvent) {
    if ((event.target as HTMLElement).classList.contains('ds-input__native')) this.commitText();
  }

  protected inputKeydown(event: KeyboardEvent) {
    if (!(event.target as HTMLElement).classList.contains('ds-input__native')) return;
    if (event.key === 'Enter') this.commitText();
    if (event.key === 'ArrowDown' && event.altKey) this.setOpen(true);
  }
}
