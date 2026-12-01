import { NgTemplateOutlet } from '@angular/common';
import { ApplicationRef, ChangeDetectionStrategy, Component, Directive, ElementRef, afterEveryRender, booleanAttribute, computed, contentChild, inject, input, model, numberAttribute, signal } from '@angular/core';
import { addMonths, calendarDay, calendarKeyTarget, calendarWeekdays, calendarWeeks, dayBefore, isoDay, monthsBetween, sameDay, sameMonth, startOfMonth } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (ds-calendar*); this component renders ds-react's Calendar markup: a WAI-ARIA date
// grid with one Tab stop (the focused day); the arrow keys move by a day or a week, Home and End to the start and end
// of the week, Page Up and Page Down by a month (with Shift by a year); Enter or Space picks the day. Dates are local
// calendar days (time is ignored); names come from Intl in `locale`. The date maths is ds-core's, shared with React.

/** Figma Mode: one date or a range. */
export type CalendarMode = 'single' | 'range';
/** Figma Type: on a popover surface (`panel`) or bare (`flat`) for use inside another surface. */
export type CalendarVariant = 'panel' | 'flat';
/** Figma Calendar Navigation Variant. */
export type CalendarCaptionLayout = 'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years';
/** A range: `to` is unset while the second day is still to be picked. */
export interface DateRange {
  from?: Date;
  to?: Date;
}

/** Under the months (the "Presets" demo). */
@Directive({ selector: '[dsCalendarFooter]' })
export class DsCalendarFooter {}

/** Beside the months (the "Range with presets" demo). */
@Directive({ selector: '[dsCalendarAside]' })
export class DsCalendarAside {}

const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');

interface Day {
  key: string;
  date: Date;
  label: number;
  /** A day of another month, hidden (showOutsideDays off): an empty cell. */
  empty: boolean;
  outside: boolean;
  today: boolean;
  selected: boolean;
  inRange: boolean;
  disabled: boolean;
  tabbable: boolean;
  cellClass: string;
  dayClass: string;
  name: string;
}

/**
 * Figma "Calendar": pick a day, or a range of days, in one or more months.
 *
 *     <div dsCalendar [(selected)]="date" [today]="today"></div>
 *     <div dsCalendar mode="range" [numberOfMonths]="2" [(selected)]="range"></div>
 *
 * `[(selected)]` is a `Date` (or `{ from, to }` with `mode="range"`); `[(month)]` the first month shown. `min`, `max`
 * and `disabledDays` block days; a footer and an aside are content marked `dsCalendarFooter` and `dsCalendarAside`.
 */
@Component({
  selector: 'div[dsCalendar]',
  imports: [DsButton, DsIcon, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "classes()",
    role: 'group',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.mode]': 'null',
    '[attr.variant]': 'null',
    '[attr.orientation]': 'null',
    '[attr.captionLayout]': 'null',
    '[attr.locale]': 'null',
    '[attr.min]': 'null',
    '[attr.max]': 'null',
  },
  template: `
    @if (aside()) {
      <div class="ds-calendar__aside"><ng-content select="[dsCalendarAside]" /></div>
    }
    <div class="ds-calendar__body">
      <div class="ds-calendar__months">
        @for (m of months(); track m.key; let index = $index) {
          <div class="ds-calendar__month">
            <div class="ds-calendar__nav">
              <div class="ds-calendar__caption" [id]="m.captionId">
                @if (captionLayout() === 'label' || index > 0) {
                  <span aria-live="polite">{{ m.caption }}</span>
                } @else {
                  @if (captionLayout() === 'dropdown-years') {
                    <span>{{ m.monthName }}</span>
                  } @else {
                    <label class="ds-calendar__dropdown"
                      >{{ m.monthName }}<ng-container [ngTemplateOutlet]="down" /><select class="ds-calendar__select" aria-label="Month" (change)="pickMonth(m.date, $event)">
                        @for (o of monthOptions(); track o.value) {
                          <option [value]="o.value" [selected]="o.value === m.date.getMonth()">{{ o.label }}</option>
                        }
                      </select></label
                    >
                  }
                  @if (captionLayout() === 'dropdown-months') {
                    <span>{{ m.date.getFullYear() }}</span>
                  } @else {
                    <label class="ds-calendar__dropdown"
                      >{{ m.date.getFullYear() }}<ng-container [ngTemplateOutlet]="down" /><select class="ds-calendar__select" aria-label="Year" (change)="pickYear(m.date, $event)">
                        @for (y of years(); track y) {
                          <option [value]="y" [selected]="y === m.date.getFullYear()">{{ y }}</option>
                        }
                      </select></label
                    >
                  }
                }
              </div>
              @if (m.showNav) {
                <button dsButton variant="ghost" size="xs" aria-label="Previous month" [disabled]="!canPrev()" (click)="setMonth(addMonths(month0(), -1))">
                  <svg dsIcon viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
                </button>
                <button dsButton variant="ghost" size="xs" aria-label="Next month" [disabled]="!canNext()" (click)="setMonth(addMonths(month0(), 1))">
                  <svg dsIcon viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                </button>
              }
            </div>
            <div class="ds-calendar__grid" role="grid" [attr.aria-labelledby]="m.captionId">
              <div class="ds-calendar__weekdays" role="row">
                @for (w of weekdays(); track w.long) {
                  <span class="ds-calendar__weekday" role="columnheader" [attr.aria-label]="w.long">{{ w.short }}</span>
                }
              </div>
              @for (week of m.weeks; track week.key) {
                <div class="ds-calendar__week" role="row">
                  @for (d of week.days; track d.key) {
                    @if (d.empty) {
                      <div class="ds-calendar__cell" role="gridcell"></div>
                    } @else {
                      <div [class]="d.cellClass" role="gridcell" [attr.aria-selected]="d.selected || d.inRange">
                        <button
                          type="button"
                          [class]="d.dayClass"
                          [attr.aria-pressed]="d.selected"
                          [attr.aria-label]="d.name"
                          [attr.aria-current]="d.today ? 'date' : null"
                          [disabled]="d.disabled"
                          [attr.tabindex]="d.tabbable ? 0 : -1"
                          [attr.data-day]="d.key"
                          [attr.data-outside]="d.outside ? '' : null"
                          (click)="select(d.date)"
                          (keydown)="keys($event, d.date)"
                          (focus)="focusedDay(d)"
                        >{{ d.label }}</button>
                      </div>
                    }
                  }
                </div>
              }
            </div>
          </div>
        }
      </div>
      @if (footer()) {
        <div class="ds-calendar__footer"><ng-content select="[dsCalendarFooter]" /></div>
      }
    </div>

    <ng-template #down>
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
    </ng-template>
  `,
})
export class DsCalendar {
  /** Figma Mode (default `single`). */
  readonly mode = input<CalendarMode>('single');
  /** The picked day (`Date`), or `{ from, to }` with `mode="range"`; two-way with `[(selected)]`. */
  readonly selected = model<Date | DateRange | null>(null);
  /** The first month shown; defaults to the selection's month, else today's. Two-way with `[(month)]`. */
  readonly month = model<Date | null>(null);
  /** How many months side by side (default 1); `orientation="vertical"` stacks them. */
  readonly numberOfMonths = input(1, { transform: numberAttribute });
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  /** Figma Calendar Navigation Variant (default `label`). */
  readonly captionLayout = input<CalendarCaptionLayout>('label');
  /** The years the dropdown offers: from `startMonth` to `endMonth` (default 10 years either side of today). */
  readonly startMonth = input<Date>();
  readonly endMonth = input<Date>();
  /** Days that cannot be picked (Figma Day=disabled). */
  readonly disabledDays = input<(date: Date) => boolean>();
  /** Earliest and latest days that can be picked. */
  readonly min = input<Date>();
  readonly max = input<Date>();
  /** 0 = Sunday (default, as in Figma), 1 = Monday. */
  readonly weekStartsOn = input<0 | 1 | 2 | 3 | 4 | 5 | 6, unknown>(0, { transform: (v: unknown) => numberAttribute(v, 0) as 0 });
  /** Show the days of the previous and next month (Figma Day=outside; default true). */
  readonly showOutsideDays = input(true, { transform: booleanAttribute });
  /** Which day is today (Figma Day=today); default the current date. */
  readonly today = input<Date>();
  /** For month and weekday names (default `en-US`). */
  readonly locale = input('en-US');
  /** Figma Type (default `panel`). */
  readonly variant = input<CalendarVariant>('panel');
  /** Names the calendar for screen readers (default "Calendar"). */
  readonly ariaLabel = input('Calendar', { alias: 'aria-label' });

  protected readonly addMonths = addMonths;
  protected readonly footer = contentChild(DsCalendarFooter);
  protected readonly aside = contentChild(DsCalendarAside);
  private readonly autoId = uniqueId('ds-calendar');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly app = inject(ApplicationRef);
  private readonly focused = signal<Date | null>(null);
  private focusOnRender = false;

  protected readonly classes = computed(() => cx('ds-calendar', this.variant() === 'flat' && 'ds-calendar--flat', this.orientation() === 'vertical' && 'ds-calendar--vertical'));
  private readonly range = computed(() => this.mode() === 'range');
  private readonly todayDay = computed(() => calendarDay(this.today() ?? new Date()));
  private readonly rangeValue = computed<DateRange>(() => (this.range() ? ((this.selected() as DateRange | null) ?? {}) : {}));
  private readonly single = computed(() => (this.range() ? null : (this.selected() as Date | null)));
  /** The month shown first, before anyone moves it: the selection's month, else today's. */
  private readonly initialMonth = startOfMonth(new Date());
  private firstMonth: Date | null = null;
  protected readonly month0 = computed(() => {
    const month = this.month();
    if (month) return startOfMonth(month);
    // Like React's useState(defaultMonth ?? anchor): fixed from the first render on.
    this.firstMonth ??= startOfMonth(this.single() ?? this.rangeValue().from ?? this.todayDay() ?? this.initialMonth);
    return this.firstMonth;
  });
  protected readonly weekdays = computed(() => calendarWeekdays(this.locale(), this.weekStartsOn()));
  protected readonly monthOptions = computed(() => Array.from({ length: 12 }, (_, i) => ({ value: i, label: this.monthName(new Date(2026, i, 1)) })));
  protected readonly years = computed(() => {
    const first = (this.startMonth() ?? addMonths(this.todayDay(), -120)).getFullYear();
    const last = (this.endMonth() ?? addMonths(this.todayDay(), 120)).getFullYear();
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });
  protected readonly canPrev = computed(() => {
    const min = this.min();
    return !min || monthsBetween(startOfMonth(min), this.month0()) > 0;
  });
  protected readonly canNext = computed(() => {
    const max = this.max();
    return !max || monthsBetween(addMonths(this.month0(), this.numberOfMonths() - 1), startOfMonth(max)) > 0;
  });

  private isDisabled(d: Date) {
    const min = this.min(), max = this.max();
    return (min !== undefined && dayBefore(d, min)) || (max !== undefined && dayBefore(max, d)) || Boolean(this.disabledDays()?.(d));
  }
  private visible(d: Date) {
    const between = monthsBetween(this.month0(), d);
    return between >= 0 && between < this.numberOfMonths();
  }
  // The day that takes the Tab stop: the focused one, else the selection, today or the 1st, in the first month shown.
  private readonly tabDay = computed(() => {
    for (const c of [this.focused(), this.single(), this.rangeValue().from, this.todayDay(), this.month0()]) if (c && this.visible(c) && !this.isDisabled(c)) return c;
    return this.month0();
  });

  private monthName(m: Date) {
    return new Intl.DateTimeFormat(this.locale(), { month: 'long' }).format(m);
  }

  protected readonly months = computed(() => {
    const count = this.numberOfMonths();
    const vertical = this.orientation() === 'vertical';
    const locale = this.locale();
    const caption = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
    const fullDate = new Intl.DateTimeFormat(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const today = this.todayDay(), tabDay = this.tabDay(), single = this.single(), range = this.range();
    const { from, to } = this.rangeValue();
    return Array.from({ length: count }, (_, index) => {
      const m = addMonths(this.month0(), index);
      return {
        key: isoDay(m),
        date: m,
        caption: caption.format(m),
        monthName: this.monthName(m),
        captionId: `${this.host.id || this.autoId}-${isoDay(m)}-caption`,
        // The navigation sits on the first month when stacked, on the last one when side by side (as in Figma).
        showNav: vertical ? index === 0 : index === count - 1,
        weeks: calendarWeeks(m, this.weekStartsOn()).map((week) => ({
          key: isoDay(week[0]),
          days: week.map((d): Day => {
            const outside = !sameMonth(d, m);
            const isStart = range && sameDay(d, from);
            const isEnd = range && sameDay(d, to);
            const inRange = !!(range && from && to && dayBefore(from, d) && dayBefore(d, to));
            const selected = range ? isStart || isEnd : sameDay(d, single);
            const rangeClass = range && from && to && !sameDay(from, to) ? (isStart ? 'ds-calendar__cell--range-start' : isEnd ? 'ds-calendar__cell--range-end' : inRange ? 'ds-calendar__cell--range-middle' : undefined) : undefined;
            return {
              key: isoDay(d),
              date: d,
              label: d.getDate(),
              empty: outside && !this.showOutsideDays(),
              outside,
              today: sameDay(d, today),
              selected,
              inRange,
              disabled: this.isDisabled(d),
              tabbable: !outside && sameDay(d, tabDay),
              cellClass: cx('ds-calendar__cell', rangeClass),
              dayClass: cx('ds-calendar__day', sameDay(d, today) && 'ds-calendar__day--today', outside && 'ds-calendar__day--outside'),
              name: fullDate.format(d),
            };
          }),
        })),
      };
    });
  });

  constructor() {
    afterEveryRender(() => {
      const focused = this.focused();
      if (!this.focusOnRender || !focused) return;
      this.focusOnRender = false;
      this.host.querySelector<HTMLButtonElement>(`[data-day="${isoDay(focused)}"]:not([data-outside])`)?.focus();
    });
  }

  protected setMonth(m: Date) {
    this.month.set(startOfMonth(m));
  }
  protected pickMonth(m: Date, event: Event) {
    this.setMonth(new Date(m.getFullYear(), Number((event.target as HTMLSelectElement).value), 1));
  }
  protected pickYear(m: Date, event: Event) {
    this.setMonth(new Date(Number((event.target as HTMLSelectElement).value), m.getMonth(), 1));
  }

  protected select(d: Date) {
    if (this.isDisabled(d)) return;
    let next: Date | DateRange;
    if (!this.range()) next = d;
    else {
      const { from, to } = this.rangeValue();
      if (!from || to) next = { from: d, to: undefined };
      else if (dayBefore(d, from)) next = { from: d, to: undefined };
      else next = { from, to: d };
    }
    this.selected.set(next);
    this.focused.set(d);
    if (!this.visible(d)) this.setMonth(d);
  }

  protected keys(event: KeyboardEvent, d: Date) {
    const target = calendarKeyTarget(event.key, d, event.shiftKey, this.weekStartsOn());
    if (!target) return;
    event.preventDefault();
    // Focus may rest on a disabled day; it just cannot be picked (as in the WAI-ARIA date picker example).
    const month = this.month0();
    if (monthsBetween(month, target) < 0) this.setMonth(target);
    else if (monthsBetween(month, target) >= this.numberOfMonths()) this.setMonth(addMonths(target, -(this.numberOfMonths() - 1)));
    this.focusOnRender = true;
    this.focused.set(target);
    // Render (and move focus) now, so the next key starts from the new day, as in React.
    this.app.tick();
  }

  protected focusedDay(d: Day) {
    if (!d.outside && !sameDay(d.date, this.focused())) this.focused.set(d.date);
  }
}
