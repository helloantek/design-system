// Agent Recap logic shared by the adapters: the night's activity as a curve with a peak per event, and the counts of
// what needs you, what failed and what's done.

export type RecapStatus = 'needs' | 'failed' | 'done';

export interface RecapEventLike {
  status: RecapStatus;
  /** Minutes after the start of the recap. */
  at: number;
  /** How busy it was, 0–1 of the chart's height. */
  size?: number;
}

/** The chart's own units: Sort UI 2.0 draws it 608 × 80, peaks rising up to 72 from the baseline. */
export const RECAP_CHART = { width: 608, height: 80, top: 8, step: 3.8, sigma: 10.4 };

const round = (v: number) => Math.round(v * 10) / 10;

/**
 * The activity curve over `span` minutes: a Gaussian peak per event, `size` × 72 tall, summed and sampled every 3.8
 * units across the chart. Returns the line, the area under it (closed on the baseline) and a dot at each event's peak.
 */
export function recapCurve<T extends RecapEventLike>(events: readonly T[], span: number, chart = RECAP_CHART) {
  const peak = chart.height - chart.top;
  const centres = events.map((event) => (span > 0 ? (event.at / span) * chart.width : 0));
  const at = (x: number) => chart.height - events.reduce((sum, event, i) => sum + (event.size ?? 0.5) * peak * Math.exp(-((x - centres[i]) ** 2) / (2 * chart.sigma ** 2)), 0);
  const xs: number[] = [];
  for (let i = 0; i * chart.step < chart.width - 0.01; i++) xs.push(round(i * chart.step));
  xs.push(chart.width);
  const points = xs.map((x) => [x, round(at(x))] as const);
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');
  return {
    line,
    area: `${line}L${chart.width} ${chart.height}L0 ${chart.height}Z`,
    dots: events.map((event, i) => ({ event, x: round(centres[i]), y: round(at(centres[i])) })),
  };
}

/** What needs you, what failed and what's done. */
export function recapCounts(events: readonly { status: RecapStatus }[]) {
  return {
    needs: events.filter((e) => e.status === 'needs').length,
    failed: events.filter((e) => e.status === 'failed').length,
    done: events.filter((e) => e.status === 'done').length,
  };
}

/** A duration in minutes as Sort UI 2.0 writes it: "13h 30m", "45m", "2h". */
export function formatRecapSpan(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h ? (m ? `${h}h ${m}m` : `${h}h`) : `${m}m`;
}
