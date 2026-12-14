// KPI Chart (Sort UI 2.0 Patterns, 6453:7014): one number, its change and how it got there, a line per series.

/** The plot as drawn: 358 × 114 px, the grid's top line at 0 and its bottom (the axis's 0) at 114. */
export const KPI_CHART = { width: 358, height: 114 };

/** A line through the points that leaves and enters each one level (control points halfway between, as drawn). */
export function kpiLine(values: number[], max: number, width = KPI_CHART.width, height = KPI_CHART.height) {
  const points = kpiPoints(values, max, width, height);
  if (!points.length) return '';
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const mid = round((x0 + x1) / 2);
    d += `C${mid},${y0} ${mid},${y1} ${x1},${y1}`;
  }
  return d;
}

/** The line closed down to the axis: the fill under a single series. */
export function kpiArea(values: number[], max: number, width = KPI_CHART.width, height = KPI_CHART.height) {
  const points = kpiPoints(values, max, width, height);
  if (!points.length) return '';
  return `${kpiLine(values, max, width, height)}L${points[points.length - 1][0]},${height}L${points[0][0]},${height}Z`;
}

/** Each value's point: spread evenly from the first day to the last, 0 at the bottom and `max` at the top. */
export function kpiPoints(values: number[], max: number, width = KPI_CHART.width, height = KPI_CHART.height): [number, number][] {
  const n = values.length;
  const scale = max > 0 ? max : 1;
  return values.map((v, i) => [round(n > 1 ? (i / (n - 1)) * width : width / 2), round(height - (Math.min(Math.max(v, 0), scale) / scale) * height)]);
}

/** The axis: the top, the middle and 0, top first. */
export function kpiTicks(max: number) {
  return [max, max / 2, 0];
}

/** The day's position along the plot (0–1) and back: the nearest day to a pointer at `fraction`. */
export function kpiDayAt(fraction: number, count: number) {
  if (count < 2) return 0;
  return Math.min(count - 1, Math.max(0, Math.round(fraction * (count - 1))));
}

/** The first, middle and last of the days: the labels under the plot. */
export function kpiDays<T>(days: T[]): T[] {
  if (days.length < 3) return days.slice();
  return [days[0], days[Math.floor((days.length - 1) / 2)], days[days.length - 1]];
}

const round = (v: number) => Math.round(v * 100) / 100;
