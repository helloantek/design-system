// Date Range Picker (Sort UI 2.0 Patterns, 6721:10783): a span of days. The presets (Last 30 days…), the length of a
// range, the period it is compared with, and how a range is written ("Oct 23 – Nov 21, 2026").
import { addDays, addMonths, calendarDay, dayBefore, sameDay } from './calendar.ts';

/** A span of local calendar days; `to` is unset while the end is still to be picked. */
export interface DayRangeLike {
  from?: Date;
  to?: Date;
}

/** The quick picks on the left of the picker, in Figma's order; `custom` is any other range. */
export const DATE_RANGE_PRESETS = ['today', 'yesterday', 'last-7', 'last-30', 'last-90', 'this-month', 'last-month', 'this-quarter', 'year-to-date', 'custom'] as const;
export type DateRangePreset = (typeof DATE_RANGE_PRESETS)[number];

/** What a range is compared with: nothing, the same number of days just before it, or the same days a year earlier. */
export type DateRangeCompare = 'off' | 'previous-period' | 'previous-year';

/** The days a preset stands for on `today` (`custom` has none). Every range ends today, except Yesterday and Last month. */
export function dateRangePreset(preset: DateRangePreset, today: Date): { from: Date; to: Date } | null {
  const t = calendarDay(today);
  switch (preset) {
    case 'today':
      return { from: t, to: t };
    case 'yesterday':
      return { from: addDays(t, -1), to: addDays(t, -1) };
    case 'last-7':
      return { from: addDays(t, -6), to: t };
    case 'last-30':
      return { from: addDays(t, -29), to: t };
    case 'last-90':
      return { from: addDays(t, -89), to: t };
    case 'this-month':
      return { from: new Date(t.getFullYear(), t.getMonth(), 1), to: t };
    case 'last-month':
      return { from: new Date(t.getFullYear(), t.getMonth() - 1, 1), to: new Date(t.getFullYear(), t.getMonth(), 0) };
    case 'this-quarter':
      return { from: new Date(t.getFullYear(), t.getMonth() - (t.getMonth() % 3), 1), to: t };
    case 'year-to-date':
      return { from: new Date(t.getFullYear(), 0, 1), to: t };
    default:
      return null;
  }
}

/** The preset a range matches on `today`, else `custom` (also for a range still waiting for its end). */
export function dateRangePresetOf(range: DayRangeLike, today: Date): DateRangePreset {
  if (!range.from || !range.to) return 'custom';
  for (const preset of DATE_RANGE_PRESETS) {
    const days = dateRangePreset(preset, today);
    if (days && sameDay(days.from, range.from) && sameDay(days.to, range.to)) return preset;
  }
  return 'custom';
}

/** How many days a range covers, both ends included (0 while the end is missing). */
export function dateRangeDays(range: DayRangeLike): number {
  if (!range.from || !range.to) return 0;
  const ms = calendarDay(range.to).getTime() - calendarDay(range.from).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

/** The range a complete range is compared with, or `null` (off, or no end yet). */
export function dateRangeComparison(range: DayRangeLike, compare: DateRangeCompare): { from: Date; to: Date } | null {
  if (compare === 'off' || !range.from || !range.to) return null;
  if (compare === 'previous-year') return { from: addMonths(range.from, -12), to: addMonths(range.to, -12) };
  const days = dateRangeDays(range);
  return { from: addDays(range.from, -days), to: addDays(range.from, -1) };
}

/** A new range after a day is picked: the first pick (or one before the start) starts it, the next one ends it. */
export function dateRangePick(range: DayRangeLike, day: Date): DayRangeLike {
  const d = calendarDay(day);
  if (!range.from || range.to || dayBefore(d, range.from)) return { from: d, to: undefined };
  return { from: range.from, to: d };
}

/**
 * A range as text: "Oct 23 – Nov 21, 2026", "Dec 30, 2025 – Jan 5, 2026" across years, "Nov 21, 2026" for one day,
 * and "Oct 23 – …" (`open`) while the end is missing. `year: false` leaves the year out ("Sep 23 – Oct 22").
 */
export function formatDateRange(range: DayRangeLike, { locale = 'en-US', year = true, open = '…' }: { locale?: string; year?: boolean; open?: string } = {}): string {
  const day = (d: Date, withYear: boolean) => new Intl.DateTimeFormat(locale, withYear ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' }).format(d);
  if (!range.from) return '';
  if (!range.to) return `${day(range.from, false)} – ${open}`;
  if (sameDay(range.from, range.to)) return day(range.from, year);
  const across = range.from.getFullYear() !== range.to.getFullYear();
  return `${day(range.from, year && across)} – ${day(range.to, year)}`;
}
