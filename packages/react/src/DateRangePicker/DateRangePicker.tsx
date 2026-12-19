import { addMonths, DATE_RANGE_PRESETS, dateRangeComparison, dateRangeDays, dateRangePreset, dateRangePresetOf, formatDateRange, startOfMonth, type DateRangeCompare, type DateRangePreset } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowUpSLine, RiCalendarLine } from '@remixicon/react';
import { useId, useState } from 'react';
import { Button } from '../Button';
import { Calendar, type DateRange } from '../Calendar';
import { Popover } from '../Popover';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-date-range-picker*); this component renders the markup and keeps the
// draft until Apply. Presets, lengths, the comparison and the text of a range come from ds-core (date-range.ts),
// shared with the Angular adapter.

export type { DateRangeCompare, DateRangePreset };

export interface DateRangePickerLabels {
  /** The card's name. */
  dialog: string;
  /** The presets' group. */
  presets: string;
  /** Each preset's name. */
  preset: Record<DateRangePreset, string>;
  /** Before the comparison choices. */
  compare: string;
  /** The comparison choices. */
  compareOption: Record<DateRangeCompare, string>;
  /** On the trigger after the range: "vs previous period". */
  versus: Record<Exclude<DateRangeCompare, 'off'>, string>;
  /** After the start while the end is missing: "pick an end date". */
  pickEnd: string;
  /** Before anything is picked. */
  pickStart: string;
  /** The length: "30 days". */
  days: (count: number) => string;
  /** Before the compared range in the footer: "vs". */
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

export interface DateRangePickerProps {
  /** The applied range; leave out for uncontrolled. */
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (range: DateRange) => void;
  /** The applied comparison. */
  compare?: DateRangeCompare;
  defaultCompare?: DateRangeCompare;
  onCompareChange?: (compare: DateRangeCompare) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The range being picked when it starts open (the draft's "Custom: the start picked"). */
  defaultDraft?: DateRange;
  /** The comparison being picked when it starts open. */
  defaultDraftCompare?: DateRangeCompare;
  /** Which day is today (the presets count from it); default the current date. */
  today?: Date;
  /** The presets on the left, in order (default all of them). */
  presets?: readonly DateRangePreset[];
  /** For month, weekday and date names (default `en-US`). */
  locale?: string;
  /** Texts, for other languages. */
  labels?: Partial<DateRangePickerLabels>;
  className?: string;
}

/** The first of the two months shown: the month before the range's end (or today's). */
const firstMonth = (range: DateRange, today: Date) => startOfMonth(addMonths(range.to ?? today, -1));

/**
 * A field for a span of dates. The trigger names the range (or the preset and the comparison); it opens a card with
 * presets on the left and two months side by side. Picking a start and an end selects the days between, the footer
 * names the range and its length, Compare adds the previous period or year, and nothing changes until Apply.
 */
export function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  compare: compareProp,
  defaultCompare = 'off',
  onCompareChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  defaultDraft,
  defaultDraftCompare,
  today: todayProp,
  presets = DATE_RANGE_PRESETS,
  locale = 'en-US',
  labels = {},
  className,
}: DateRangePickerProps) {
  const t = { ...LABELS, ...labels, preset: { ...LABELS.preset, ...labels.preset }, compareOption: { ...LABELS.compareOption, ...labels.compareOption }, versus: { ...LABELS.versus, ...labels.versus } };
  const today = todayProp ?? new Date();
  const compareId = useId();
  const [uncontrolledValue, setUncontrolledValue] = useState<DateRange>(defaultValue ?? dateRangePreset('last-30', today)!);
  const value = valueProp ?? uncontrolledValue;
  const [uncontrolledCompare, setUncontrolledCompare] = useState<DateRangeCompare>(defaultCompare);
  const compare = compareProp ?? uncontrolledCompare;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  const startDraft = defaultDraft ?? value;
  const [draft, setDraft] = useState<DateRange>(startDraft);
  const [draftPreset, setDraftPreset] = useState<DateRangePreset>(dateRangePresetOf(startDraft, today));
  const [draftCompare, setDraftCompare] = useState<DateRangeCompare>(defaultDraftCompare ?? compare);
  const [month, setMonth] = useState(firstMonth(startDraft, today));

  const setOpen = (next: boolean) => {
    if (next) {
      // Every opening starts from what is applied.
      setDraft(value);
      setDraftPreset(dateRangePresetOf(value, today));
      setDraftCompare(compare);
      setMonth(firstMonth(value, today));
    }
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const pickPreset = (preset: DateRangePreset) => {
    setDraftPreset(preset);
    const range = dateRangePreset(preset, today);
    if (!range) return;
    setDraft(range);
    setMonth(firstMonth(range, today));
  };

  const pickDays = (range: DateRange) => {
    setDraft(range);
    setDraftPreset('custom');
  };

  const apply = () => {
    if (!draft.from || !draft.to) return;
    if (valueProp === undefined) setUncontrolledValue(draft);
    onValueChange?.(draft);
    if (compareProp === undefined) setUncontrolledCompare(draftCompare);
    onCompareChange?.(draftCompare);
    setOpen(false);
  };

  const shown = open ? draft : value;
  const appliedPreset = dateRangePresetOf(value, today);
  const triggerLabel =
    compare !== 'off' && !open
      ? `${appliedPreset === 'custom' ? formatDateRange(value, { locale }) : t.preset[appliedPreset]} · ${t.versus[compare]}`
      : formatDateRange(shown, { locale });

  const complete = Boolean(draft.from && draft.to);
  const compared = dateRangeComparison(draft, draftCompare);
  const length = complete ? [t.days(dateRangeDays(draft)), compared ? `${t.vs} ${formatDateRange(compared, { locale, year: false })}` : null].filter(Boolean).join(' · ') : null;

  const trigger = (
    <Button variant="outline" size="sm" leadingIcon={<RiCalendarLine />} trailingIcon={open ? <RiArrowUpSLine /> : <RiArrowDownSLine />}>
      {triggerLabel}
    </Button>
  );

  return (
    <Popover trigger={trigger} aria-label={t.dialog} align="start" className={['ds-date-range-picker', className].filter(Boolean).join(' ')} open={open} onOpenChange={setOpen}>
      <div className="ds-date-range-picker__main">
        <div className="ds-date-range-picker__presets" role="group" aria-label={t.presets}>
          {presets.map((preset) => (
            <button key={preset} type="button" className="ds-date-range-picker__preset" aria-pressed={draftPreset === preset} onClick={() => pickPreset(preset)}>
              {t.preset[preset]}
            </button>
          ))}
        </div>
        <div className="ds-date-range-picker__separator ds-date-range-picker__separator--vertical" aria-hidden />
        <div className="ds-date-range-picker__months">
          <Calendar mode="range" variant="flat" numberOfMonths={2} selected={draft} onSelect={pickDays} month={month} onMonthChange={setMonth} today={today} locale={locale} aria-label={t.dialog} />
        </div>
      </div>
      <div className="ds-date-range-picker__separator" aria-hidden />
      <div className="ds-date-range-picker__footer">
        <p className="ds-date-range-picker__range" aria-live="polite">
          <span className={['ds-date-range-picker__dates', !complete && 'ds-date-range-picker__dates--pending'].filter(Boolean).join(' ')}>
            {draft.from ? formatDateRange(draft, { locale, open: t.pickEnd }) : t.pickStart}
          </span>
          <span className="ds-date-range-picker__length">{length}</span>
        </p>
        <div className="ds-date-range-picker__actions">
          <span className="ds-date-range-picker__compare" id={compareId}>
            {t.compare}
          </span>
          <ToggleGroup type="single" size="sm" spacing={2} aria-labelledby={compareId} value={draftCompare} onValueChange={(next) => next && setDraftCompare(next as DateRangeCompare)}>
            {(['off', 'previous-period', 'previous-year'] as const).map((option) => (
              <ToggleGroupItem key={option} value={option}>
                {t.compareOption[option]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <span className="ds-date-range-picker__spacer" />
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
            {t.cancel}
          </Button>
          <Button size="sm" disabled={!complete} onClick={apply}>
            {t.apply}
          </Button>
        </div>
      </div>
    </Popover>
  );
}
