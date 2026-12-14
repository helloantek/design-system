import { breakdownStack, breakdownTicks } from '@helloantek/ds-core';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { ChartTooltip } from '../Chart';
import { Select, type SelectOption } from '../Select';

// Styles live in @helloantek/ds-css (classes ds-breakdown-chart*); this component only renders the markup.

/** How each bar is split: "Urgent", "High"… in the order they stack, bottom first. */
export interface BreakdownSegment {
  id: string;
  label: string;
  /** Any CSS colour (the drafts use the palette's solid colours, and `var(--ds-border)` for "None"). */
  color?: string;
}

/** One bar and one row of the table: a slice ("Done") with its total and its parts by segment. */
export interface BreakdownRow {
  id: string;
  label: string;
  /** Its icon, in `currentColor`: under its bar and before its name. */
  icon?: ReactNode;
  /** Its value per segment id; without segments, `total` alone. */
  parts?: Record<string, number>;
  /** Its total (defaults to the sum of its parts). */
  total?: number;
}

export interface BreakdownChartLabels {
  measure: string;
  slice: string;
  segment: string;
  /** A bar read out: "Done, 96 tasks". */
  bar: (row: string, total: number, unit: string) => string;
}

const LABELS: BreakdownChartLabels = {
  measure: 'Measure',
  slice: 'Slice',
  segment: 'Segment',
  bar: (row, total, unit) => `${row}, ${total} ${unit}`,
};

export interface BreakdownChartProps {
  /** What is counted: "Sprint 24". */
  title: string;
  /** What a count is: "tasks". */
  unit: string;
  /** The total in the header (defaults to the rows' totals added up). */
  total?: number;
  /** The pickers' options and values: what to measure, what each bar is and how it is split. */
  measures: SelectOption[];
  measure?: string;
  defaultMeasure?: string;
  onMeasureChange?: (value: string) => void;
  slices: SelectOption[];
  slice?: string;
  defaultSlice?: string;
  onSliceChange?: (value: string) => void;
  segmentOptions: SelectOption[];
  segmentBy?: string;
  defaultSegmentBy?: string;
  onSegmentByChange?: (value: string) => void;
  /** The table's first two heads: the slice ("Status") and the measure ("Tasks"). */
  sliceLabel: string;
  measureLabel: string;
  /** The segments, bottom of the stack first; none draws plain bars and a two-column table. */
  segments?: BreakdownSegment[];
  rows: BreakdownRow[];
  /** The top of the value axis (defaults to a round number over the tallest bar). */
  max?: number;
  /** Said in the plot when every row is 0. */
  empty?: ReactNode;
  /** The bar pointed at (its row id): its row lights up and its parts show beside it. */
  active?: string | null;
  defaultActive?: string | null;
  onActiveChange?: (row: string | null) => void;
  labels?: Partial<BreakdownChartLabels>;
  className?: string;
}

const PLOT = 150;

/**
 * Figma pattern "Breakdown Chart": a count split two ways at once. Pick what to measure, what each bar is (slice)
 * and how each bar is split (segment); the bars stack the segments in category colours, and the table under them
 * holds the same numbers. Pointing at a bar (or focusing it) lights its row in the table and shows its breakdown;
 * with no segment the bars are one colour; with nothing to count the plot says so.
 */
export function BreakdownChart({
  title,
  unit,
  total,
  measures,
  measure,
  defaultMeasure,
  onMeasureChange,
  slices,
  slice,
  defaultSlice,
  onSliceChange,
  segmentOptions,
  segmentBy,
  defaultSegmentBy,
  onSegmentByChange,
  sliceLabel,
  measureLabel,
  segments = [],
  rows,
  max,
  empty,
  active: activeProp,
  defaultActive = null,
  onActiveChange,
  labels,
  className,
}: BreakdownChartProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [activeState, setActiveState] = useState<string | null>(defaultActive);
  const active = activeProp !== undefined ? activeProp : activeState;
  const setActive = (next: string | null) => {
    if (next === active) return;
    if (activeProp === undefined) setActiveState(next);
    onActiveChange?.(next);
  };
  const totals = rows.map((row) => row.total ?? Object.values(row.parts ?? {}).reduce((a, b) => a + b, 0));
  const sum = total ?? totals.reduce((a, b) => a + b, 0);
  const ticks = breakdownTicks(Math.max(0, ...totals));
  const top = max ?? ticks[0];
  const axis = max ? ticks.map((_, i) => max - (i * max) / (ticks.length - 1)) : ticks;
  const band = (i: number) => pct((i + 0.5) / Math.max(rows.length, 1));
  const shown = rows.findIndex((row) => row.id === active);
  const nothing = totals.every((v) => v === 0);

  return (
    <section className={['ds-breakdown-chart', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-breakdown-chart__header">
        <h3 className="ds-breakdown-chart__title" id={`${id}-title`}>
          {title}
        </h3>
        <span className="ds-breakdown-chart__total">
          <strong>{sum}</strong> {unit}
        </span>
      </header>
      <div className="ds-breakdown-chart__pickers">
        {(
          [
            [t.measure, measures, measure, defaultMeasure, onMeasureChange],
            [t.slice, slices, slice, defaultSlice, onSliceChange],
            [t.segment, segmentOptions, segmentBy, defaultSegmentBy, onSegmentByChange],
          ] as const
        ).map(([label, options, value, defaultValue, onChange]) => (
          <div key={label} className="ds-breakdown-chart__picker">
            <span aria-hidden="true">{label}</span>
            <Select size="sm" options={options as SelectOption[]} value={value} defaultValue={defaultValue} onValueChange={onChange} aria-label={label} />
          </div>
        ))}
      </div>
      <div className="ds-breakdown-chart__chart">
        <div className="ds-breakdown-chart__plot">
          <div className="ds-breakdown-chart__grid" aria-hidden="true">
            {axis.map((tick) => (
              <span key={tick} />
            ))}
          </div>
          {!nothing &&
            rows.map((row, i) => (
              <button
                key={row.id}
                type="button"
                className={['ds-breakdown-chart__bar', row.id === active && 'ds-breakdown-chart__bar--active'].filter(Boolean).join(' ')}
                style={{ left: `${band(i)}%` }}
                aria-label={t.bar(row.label, totals[i], unit)}
                aria-describedby={row.id === active && segments.length ? `${id}-tip` : undefined}
                onPointerEnter={() => setActive(row.id)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(row.id)}
                onBlur={() => setActive(null)}
                onKeyDown={(event) => event.key === 'Escape' && setActive(null)}
              >
                {breakdownStack(segments.length ? segments.map((s) => ({ id: s.id, value: row.parts?.[s.id] ?? 0 })) : [{ id: 'total', value: totals[i] }], top, PLOT).map((part) => (
                  <span
                    key={part.id}
                    className="ds-breakdown-chart__part"
                    style={{ bottom: part.bottom, height: part.height, '--breakdown-color': segments.find((s) => s.id === part.id)?.color } as CSSProperties}
                  />
                ))}
              </button>
            ))}
          {nothing && empty && <p className="ds-breakdown-chart__empty">{empty}</p>}
          {shown >= 0 && segments.length > 0 && (
            <ChartTooltip
              id={`${id}-tip`}
              role="tooltip"
              className={['ds-breakdown-chart__tooltip', (shown + 0.5) / rows.length < 0.5 && 'ds-breakdown-chart__tooltip--after'].filter(Boolean).join(' ')}
              style={{ left: `${band(shown)}%` }}
              label={rows[shown].label}
              items={segments
                .slice()
                .reverse()
                .map((s) => ({ label: s.label, value: rows[shown].parts?.[s.id] ?? 0, color: s.color }))}
            />
          )}
        </div>
        <div className="ds-breakdown-chart__ticks" aria-hidden="true">
          {axis.map((tick) => (
            <span key={tick} style={{ top: `${pct(1 - tick / top)}%` }}>
              {tick}
            </span>
          ))}
        </div>
        <div className="ds-breakdown-chart__icons" aria-hidden="true">
          {rows.map((row, i) => (
            <span key={row.id} style={{ left: `${band(i)}%` }}>
              {row.icon}
            </span>
          ))}
        </div>
      </div>
      <table className="ds-breakdown-chart__table">
        <thead>
          <tr>
            <th scope="col">{sliceLabel}</th>
            <th scope="col">{measureLabel}</th>
            {segments.map((s) => (
              <th key={s.id} scope="col">
                <span className="ds-breakdown-chart__head">
                  <span className="ds-breakdown-chart__swatch" style={{ '--breakdown-color': s.color } as CSSProperties} />
                  {s.label}
                </span>
              </th>
            ))}
            {!segments.length && <td className="ds-breakdown-chart__fill" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id} className={['ds-breakdown-chart__row', row.id === active && 'ds-breakdown-chart__row--active'].filter(Boolean).join(' ')}>
              <th scope="row">
                <span className="ds-breakdown-chart__name">
                  {row.icon}
                  {row.label}
                </span>
              </th>
              <td>{totals[i]}</td>
              {segments.map((s) => (
                <td key={s.id}>{row.parts?.[s.id] ?? 0}</td>
              ))}
              {!segments.length && <td className="ds-breakdown-chart__fill" />}
            </tr>
          ))}
        </tbody>
      </table>
      {segments.length > 0 && (
        <ul className="ds-breakdown-chart__legend" aria-label={t.segment}>
          {segments.map((s) => (
            <li key={s.id}>
              <span className="ds-breakdown-chart__swatch" style={{ '--breakdown-color': s.color } as CSSProperties} />
              {s.label}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const pct = (v: number) => Math.round(v * 100000) / 1000;
