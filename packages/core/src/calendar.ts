// Date helpers for a calendar of local days (time is ignored), shared by the adapters' Calendars.

export const calendarDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** The same day `n` months later, kept inside the month (31 Jan + 1 month → 28/29 Feb). */
export const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last));
};
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
/** Whether day `a` comes before day `b`. */
export const dayBefore = (a: Date, b: Date) => calendarDay(a).getTime() < calendarDay(b).getTime();
export const monthsBetween = (a: Date, b: Date) => (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
/** `2026-03-27`. */
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The six weeks a month grid shows, each of seven days, starting on `weekStartsOn` (0 = Sunday). */
export function calendarWeeks(month: Date, weekStartsOn = 0): Date[][] {
  const first = startOfMonth(month);
  const lead = (first.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(first, -lead);
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, i) => addDays(start, w * 7 + i)));
}

/** The weekday headers: two letters and the full name, in `locale`, from `weekStartsOn`. */
export function calendarWeekdays(locale: string, weekStartsOn = 0): { short: string; long: string }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(2026, 1, 1 + ((weekStartsOn + i) % 7)); // 1 Feb 2026 is a Sunday
    return { short: new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(d).slice(0, 2), long: new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(d) };
  });
}

/**
 * The day a key moves the focus to in a date grid (WAI-ARIA date picker): arrows by a day or a week, Home / End to the
 * week's ends, Page Up / Page Down by a month (with Shift by a year). `undefined` for any other key.
 */
export function calendarKeyTarget(key: string, d: Date, shiftKey: boolean, weekStartsOn = 0): Date | undefined {
  const dow = (d.getDay() - weekStartsOn + 7) % 7;
  switch (key) {
    case 'ArrowLeft':
      return addDays(d, -1);
    case 'ArrowRight':
      return addDays(d, 1);
    case 'ArrowUp':
      return addDays(d, -7);
    case 'ArrowDown':
      return addDays(d, 7);
    case 'Home':
      return addDays(d, -dow);
    case 'End':
      return addDays(d, 6 - dow);
    case 'PageUp':
      return addMonths(d, shiftKey ? -12 : -1);
    case 'PageDown':
      return addMonths(d, shiftKey ? 12 : 1);
    default:
      return undefined;
  }
}
