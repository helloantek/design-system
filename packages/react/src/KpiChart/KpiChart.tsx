import { KPI_CHART, kpiArea, kpiDayAt, kpiDays, kpiLine, kpiPoints, kpiTicks } from '@helloantek/ds-core';
import { RiProgress1Line } from '@remixicon/react';
import { useId, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { ChartTooltip } from '../Chart';

// Styles live in @helloantek/ds-css (classes ds-kpi-chart*); this component only renders the markup.

/** One line: a value per day. */
export interface KpiSeries {
  id: string;
  label: string;
  /** Any CSS colour (the drafts use the palette's solid colours, `var(--ds-palette-violet-solid)`…). */
  color?: string;
  /** One value per day, in the order of `days`. */
  values: number[];
}

export interface KpiChartLabels {
  /** The plot's name for screen readers. */
  plot: (title: string) => string;
}

const LABELS: KpiChartLabels = {
  plot: (title) => `${title} by day`,
};

export interface KpiChartProps {
  /** What is measured: "Revenue", "Revenue · Paid social". */
  title: string;
  /** The number that matters, formatted: "$96.4k" (or "—" without data). */
  value: ReactNode;
  /** Its change against the previous period, formatted with its sign: "+$7.9k", "−$2.1k". */
  change?: string;
  /** The change is a fall: the badge turns red. */
  falling?: boolean;
  /** The days, one label each: "Mar 3" … The first, middle and last are written under the plot. */
  days: string[];
  /** A line per series; a single series is filled under its line. None (or no values) shows `empty`. */
  series: KpiSeries[];
  /** The top of the value axis (the axis shows it, half of it and 0). */
  max: number;
  /** Writes a value on the axis and in the tooltip: `(v) => '$' + v / 1000 + 'k'`. */
  format?: (value: number) => string;
  /** Writes an axis value when it should differ from `format` ("$6k" on the axis, "$5.4k" in the tooltip). */
  formatTick?: (value: number) => string;
  /** What is shown, under a line: "Top 5 channels". */
  footer?: ReactNode;
  /** Said in the plot when there is nothing to draw. */
  empty?: ReactNode;
  /** The day pointed at (its index), showing its values; none by default. */
  day?: number | null;
  defaultDay?: number | null;
  onDayChange?: (day: number | null) => void;
  labels?: Partial<KpiChartLabels>;
  className?: string;
}

/**
 * Figma pattern "KPI Chart": one number that matters, its change against the previous period, and how it got there.
 * A line per series in category colours over a light grid with three values, the first, middle and last day under
 * it, and a footer that names what is shown. Pointing at a day (or the arrow keys on the plot) shows a line through
 * it with every series' value; a fall turns the change red; a period without data says so.
 */
export function KpiChart({
  title,
  value,
  change,
  falling = false,
  days,
  series,
  max,
  format = String,
  formatTick,
  footer,
  empty,
  day: dayProp,
  defaultDay = null,
  onDayChange,
  labels,
  className,
}: KpiChartProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [dayState, setDayState] = useState<number | null>(defaultDay);
  const day = dayProp !== undefined ? dayProp : dayState;
  const setDay = (next: number | null) => {
    if (next === day) return;
    if (dayProp === undefined) setDayState(next);
    onDayChange?.(next);
  };
  const drawn = series.filter((s) => s.values.length > 0);
  const count = days.length;
  const area = drawn.length === 1;
  const { width, height } = KPI_CHART;
  const shown = day !== null && drawn.length > 0 && day >= 0 && day < count ? day : null;
  const x = shown === null ? 0 : count > 1 ? shown / (count - 1) : 0.5;

  const point = (event: PointerEvent<HTMLDivElement>) => {
    if (!drawn.length) return;
    const box = event.currentTarget.getBoundingClientRect();
    setDay(kpiDayAt((event.clientX - box.left) / box.width, count));
  };
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!drawn.length || !count) return;
    const last = count - 1;
    const next =
      event.key === 'ArrowRight' ? Math.min(last, (day ?? -1) + 1) : event.key === 'ArrowLeft' ? Math.max(0, (day ?? count) - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? last : event.key === 'Escape' ? null : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setDay(next);
  };

  return (
    <section className={['ds-kpi-chart', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <div className="ds-kpi-chart__body">
        <h3 className="ds-kpi-chart__title" id={`${id}-title`}>
          {title}
        </h3>
        <p className="ds-kpi-chart__value">
          <span className="ds-kpi-chart__number">{value}</span>
          {change && (
            <Badge variant="tint" color={falling ? 'red' : 'green'}>
              {change}
            </Badge>
          )}
        </p>
        <div className="ds-kpi-chart__chart">
          <div className="ds-kpi-chart__ticks" aria-hidden="true">
            {kpiTicks(max).map((tick) => (
              <span key={tick} className="ds-kpi-chart__tick">
                {(formatTick ?? format)(tick)}
              </span>
            ))}
          </div>
          <div
            className="ds-kpi-chart__plot"
            tabIndex={drawn.length ? 0 : undefined}
            role="group"
            aria-label={t.plot(title)}
            aria-describedby={shown !== null ? `${id}-tip` : undefined}
            onPointerMove={point}
            onPointerLeave={() => setDay(null)}
            onKeyDown={key}
            onBlur={() => setDay(null)}
          >
            <svg className="ds-kpi-chart__svg" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
              {[0, height / 2, height].map((y) => (
                <line key={y} className="ds-kpi-chart__grid" x1={0} x2={width} y1={y} y2={y} vectorEffect="non-scaling-stroke" />
              ))}
              {drawn.map((s) => (
                <g key={s.id} style={{ '--kpi-color': s.color } as CSSProperties}>
                  {area && <path className="ds-kpi-chart__area" d={kpiArea(s.values, max)} />}
                  <path className="ds-kpi-chart__line" d={kpiLine(s.values, max)} vectorEffect="non-scaling-stroke" />
                </g>
              ))}
              {shown !== null && <line className="ds-kpi-chart__cursor" x1={x * width} x2={x * width} y1={0} y2={height} vectorEffect="non-scaling-stroke" />}
            </svg>
            {shown !== null && (
              <>
                {drawn.map((s) => (
                  <span
                    key={s.id}
                    className="ds-kpi-chart__dot"
                    aria-hidden="true"
                    style={{ left: `${pct(x)}%`, top: kpiPoints([s.values[shown] ?? 0], max)[0][1], '--kpi-color': s.color } as CSSProperties}
                  />
                ))}
                <ChartTooltip
                  id={`${id}-tip`}
                  role="tooltip"
                  className={['ds-kpi-chart__tooltip', x > 0.7 && 'ds-kpi-chart__tooltip--flip'].filter(Boolean).join(' ')}
                  style={{ left: `${pct(x)}%` }}
                  label={days[shown]}
                  items={drawn.map((s) => ({ label: s.label, value: format(s.values[shown] ?? 0), color: s.color }))}
                />
              </>
            )}
            {drawn.length === 0 && empty && (
              <p className="ds-kpi-chart__empty">
                <RiProgress1Line aria-hidden />
                <span>{empty}</span>
              </p>
            )}
          </div>
          <div className="ds-kpi-chart__days" aria-hidden="true">
            {kpiDays(days).map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
        </div>
      </div>
      {footer && <p className="ds-kpi-chart__footer">{footer}</p>}
    </section>
  );
}

const pct = (v: number) => Math.round(v * 100000) / 1000;
