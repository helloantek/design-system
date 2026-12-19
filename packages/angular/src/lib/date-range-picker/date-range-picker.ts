import { ChangeDetectionStrategy, Component, OnInit, computed, input, model, signal } from '@angular/core';
import { addMonths, DATE_RANGE_PRESETS, dateRangeComparison, dateRangeDays, dateRangePreset, dateRangePresetOf, formatDateRange, startOfMonth, type DateRangeCompare, type DateRangePreset } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { DsCalendar, type DateRange } from '../calendar/calendar';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineTrail, riArrowUpSLineTrail, riCalendarLineLead } from '../internal/remix';
import { DsPopover, DsPopoverTrigger } from '../popover/popover';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-date-range-picker*); this component renders ds-react's
// DateRangePicker markup and keeps the draft until Apply. Presets, lengths, the comparison and the text of a range
// come from ds-core (date-range.ts).

export type { DateRangeCompare, DateRangePreset };

export interface DateRangePickerLabels {
  dialog: string;
  presets: string;
  preset: Record<DateRangePreset, string>;
  compare: string;
  compareOption: Record<DateRangeCompare, string>;
  versus: Record<Exclude<DateRangeCompare, 'off'>, string>;
  pickEnd: string;
  pickStart: string;
  days: (count: number) => string;
  vs: string;
  cancel: string;
  apply: string;
}

const LABELS: DateRangePickerLabels = {
  dialog: 'Date range',
  presets: 'Presets',
  preset: {
    today: 'Today',
    yesterday: 'Yesterday',
    'last-7': 'Last 7 days',
    'last-30': 'Last 30 days',
    'last-90': 'Last 90 days',
    'this-month': 'This month',
    'last-month': 'Last month',
    'this-quarter': 'This quarter',
    'year-to-date': 'Year to date',
    custom: 'Custom',
  },
  compare: 'Compare',
  compareOption: { off: 'Off', 'previous-period': 'Previous period', 'previous-year': 'Previous year' },
  versus: { 'previous-period': 'vs previous period', 'previous-year': 'vs previous year' },
  pickEnd: 'pick an end date',
  pickStart: 'Pick a start date',
  days: (count) => `${count} ${count === 1 ? 'day' : 'days'}`,
  vs: 'vs',
  cancel: 'Cancel',
  apply: 'Apply',
};

const COMPARES: DateRangeCompare[] = ['off', 'previous-period', 'previous-year'];

/** The first of the two months shown: the month before the range's end (or today's). */
const firstMonth = (range: DateRange, today: Date) => startOfMonth(addMonths(range.to ?? today, -1));

/**
 * Figma pattern "Date Range Picker" (`<ds-date-range-picker>`, which takes no space of its own): a field for a span of
 * dates. The trigger names the range (or the preset and the comparison); it opens a card with presets on the left and
 * two months side by side. Picking a start and an end selects the days between, the footer names the range and its
 * length, Compare adds the previous period or year, and nothing changes until Apply.
 *
 *     <ds-date-range-picker [(value)]="range" [(compare)]="compare" />
 */
@Component({
  selector: 'ds-date-range-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsCalendar, DsLeadingIcon, DsPopover, DsPopoverTrigger, DsToggle, DsToggleGroup, DsTrailingIcon],
  host: {
    style: 'display: contents',
    '[attr.value]': 'null',
    '[attr.compare]': 'null',
    '[attr.open]': 'null',
    '[attr.draft]': 'null',
    '[attr.draftCompare]': 'null',
    '[attr.today]': 'null',
    '[attr.presets]': 'null',
    '[attr.locale]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div dsPopover [aria-label]="t().dialog" align="start" panelClass="ds-date-range-picker" [open]="open()" (openChange)="setOpen($event)">
      <button type="button" dsButton dsPopoverTrigger variant="outline" size="sm">
        ${riCalendarLineLead}{{ triggerLabel() }}
        @if (open()) {
          ${riArrowUpSLineTrail}
        } @else {
          ${riArrowDownSLineTrail}
        }
      </button>
      <div class="ds-date-range-picker__main">
        <div class="ds-date-range-picker__presets" role="group" [attr.aria-label]="t().presets">
          @for (preset of presets(); track preset) {
            <button type="button" class="ds-date-range-picker__preset" [attr.aria-pressed]="draftPreset() === preset" (click)="pickPreset(preset)">{{ t().preset[preset] }}</button>
          }
        </div>
        <div class="ds-date-range-picker__separator ds-date-range-picker__separator--vertical" aria-hidden="true"></div>
        <div class="ds-date-range-picker__months">
          <div
            dsCalendar
            mode="range"
            variant="flat"
            [numberOfMonths]="2"
            [selected]="draftRange()"
            (selectedChange)="pickDays($event)"
            [month]="month()"
            (monthChange)="month.set($event ?? month())"
            [today]="todayDate()"
            [locale]="locale()"
            [aria-label]="t().dialog"
          ></div>
        </div>
      </div>
      <div class="ds-date-range-picker__separator" aria-hidden="true"></div>
      <div class="ds-date-range-picker__footer">
        <p class="ds-date-range-picker__range" aria-live="polite">
          <span [class]="complete() ? 'ds-date-range-picker__dates' : 'ds-date-range-picker__dates ds-date-range-picker__dates--pending'">{{ datesText() }}</span>
          <span class="ds-date-range-picker__length">{{ length() }}</span>
        </p>
        <div class="ds-date-range-picker__actions">
          <span class="ds-date-range-picker__compare" [id]="compareId">{{ t().compare }}</span>
          <div dsToggleGroup type="single" size="sm" [spacing]="2" [attr.aria-labelledby]="compareId" [value]="draftCompare()" (valueChange)="setDraftCompare($event)">
            @for (option of compares; track option) {
              <button dsToggle [value]="option">{{ t().compareOption[option] }}</button>
            }
          </div>
          <span class="ds-date-range-picker__spacer"></span>
          <button type="button" dsButton variant="ghost" size="sm" (click)="setOpen(false)">{{ t().cancel }}</button>
          <button type="button" dsButton size="sm" [disabled]="!complete()" (click)="apply()">{{ t().apply }}</button>
        </div>
      </div>
    </div>
  `,
})
export class DsDateRangePicker implements OnInit {
  /** The applied range, two-way with `[(value)]`; Last 30 days by default. */
  readonly value = model<DateRange | null>(null);
  /** The applied comparison, two-way with `[(compare)]`. */
  readonly compare = model<DateRangeCompare>('off');
  /** The card, two-way with `[(open)]`. */
  readonly open = model(false);
  /** The range being picked when it starts open (the draft's "Custom: the start picked"). */
  readonly draft = input<DateRange>();
  /** The comparison being picked when it starts open. */
  readonly draftCompare0 = input<DateRangeCompare | undefined>(undefined, { alias: 'draftCompare' });
  /** Which day is today (the presets count from it); default the current date. */
  readonly today = input<Date>();
  /** The presets on the left, in order (default all of them). */
  readonly presets = input<readonly DateRangePreset[]>(DATE_RANGE_PRESETS);
  readonly locale = input('en-US');
  readonly labels = input<Partial<DateRangePickerLabels>>({});

  protected readonly t = computed<DateRangePickerLabels>(() => {
    const l = this.labels();
    return { ...LABELS, ...l, preset: { ...LABELS.preset, ...l.preset }, compareOption: { ...LABELS.compareOption, ...l.compareOption }, versus: { ...LABELS.versus, ...l.versus } };
  });
  protected readonly compares = COMPARES;
  protected readonly compareId = `${uniqueId('ds-date-range-picker')}-compare`;
  private readonly now = new Date();
  protected readonly todayDate = computed(() => this.today() ?? this.now);
  protected readonly applied = computed<DateRange>(() => this.value() ?? dateRangePreset('last-30', this.todayDate())!);
  protected readonly draftRange = signal<DateRange>({});
  protected readonly draftPreset = signal<DateRangePreset>('custom');
  protected readonly draftCompare = signal<DateRangeCompare>('off');
  protected readonly month = signal<Date>(startOfMonth(this.now));

  protected readonly complete = computed(() => Boolean(this.draftRange().from && this.draftRange().to));
  protected readonly triggerLabel = computed(() => {
    const t = this.t();
    const compare = this.compare();
    const locale = this.locale();
    if (compare !== 'off' && !this.open()) {
      const preset = dateRangePresetOf(this.applied(), this.todayDate());
      return `${preset === 'custom' ? formatDateRange(this.applied(), { locale }) : t.preset[preset]} · ${t.versus[compare]}`;
    }
    return formatDateRange(this.open() ? this.draftRange() : this.applied(), { locale });
  });
  protected readonly datesText = computed(() => (this.draftRange().from ? formatDateRange(this.draftRange(), { locale: this.locale(), open: this.t().pickEnd }) : this.t().pickStart));
  protected readonly length = computed(() => {
    if (!this.complete()) return null;
    const t = this.t();
    const draft = this.draftRange();
    const compared = dateRangeComparison(draft, this.draftCompare());
    return [t.days(dateRangeDays(draft)), compared ? `${t.vs} ${formatDateRange(compared, { locale: this.locale(), year: false })}` : null].filter(Boolean).join(' · ');
  });

  ngOnInit() {
    const start = this.draft() ?? this.applied();
    this.draftRange.set(start);
    this.draftPreset.set(dateRangePresetOf(start, this.todayDate()));
    this.draftCompare.set(this.draftCompare0() ?? this.compare());
    this.month.set(firstMonth(start, this.todayDate()));
  }

  protected setOpen(next: boolean) {
    if (next) {
      // Every opening starts from what is applied.
      const value = this.applied();
      this.draftRange.set(value);
      this.draftPreset.set(dateRangePresetOf(value, this.todayDate()));
      this.draftCompare.set(this.compare());
      this.month.set(firstMonth(value, this.todayDate()));
    }
    this.open.set(next);
  }

  protected pickPreset(preset: DateRangePreset) {
    this.draftPreset.set(preset);
    const range = dateRangePreset(preset, this.todayDate());
    if (!range) return;
    this.draftRange.set(range);
    this.month.set(firstMonth(range, this.todayDate()));
  }

  protected pickDays(next: Date | DateRange | null) {
    if (!next || next instanceof Date) return;
    this.draftRange.set(next);
    this.draftPreset.set('custom');
  }

  protected setDraftCompare(next: string | string[]) {
    if (typeof next === 'string' && next) this.draftCompare.set(next as DateRangeCompare);
  }

  protected apply() {
    const draft = this.draftRange();
    if (!draft.from || !draft.to) return;
    this.value.set(draft);
    this.compare.set(this.draftCompare());
    this.setOpen(false);
  }
}
