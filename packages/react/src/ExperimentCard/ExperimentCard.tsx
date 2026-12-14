import { experimentBars, experimentLift } from '@helloantek/ds-core';
import { RiCheckLine, RiProgress4Line } from '@remixicon/react';
import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-experiment-card*); this component only renders the markup.

/** Where the test is: running, too early to tell (still running), done or shipped. */
export type ExperimentPhase = 'running' | 'early' | 'done' | 'shipped';

/** One variant: its letter, its copy, its rate on the metric shown and its lift against the base. */
export interface ExperimentVariant {
  id: string;
  /** "A". */
  letter: string;
  /** "Start free trial". */
  label: string;
  /** Its rate, a number for the bar and as written: 4.2, "4.2%". */
  value: number;
  rate: string;
  /** Its lift against the base, with its sign ("+11.9%", "−4.8%"); the base has none. */
  lift?: string;
  /** Its colour, any CSS colour (the drafts: the base in the muted foreground, then violet, teal…). */
  color?: string;
}

/** A metric the switch offers. */
export interface ExperimentMetric {
  value: string;
  label: string;
}

export interface ExperimentCardLabels {
  metrics: string;
  base: string;
  running: string;
  done: string;
  shipped: string;
}

const LABELS: ExperimentCardLabels = {
  metrics: 'Metric',
  base: 'Base',
  running: 'Running',
  done: 'Done',
  shipped: 'Shipped',
};

export interface ExperimentCardProps {
  /** The test: "Signup button copy". */
  name: string;
  phase: ExperimentPhase;
  /** When: "Day 9 of 14", "14 of 14 days", "Mar 24". */
  when?: string;
  /** The leading variant and its lift, in the header: "B +11.9%" (not shown while it is too early). */
  leader?: string;
  metrics?: ExperimentMetric[];
  metric?: string;
  defaultMetric?: string;
  onMetricChange?: (metric: string) => void;
  /** The variants, the base first. */
  variants: ExperimentVariant[];
  /** The variant that won (done or shipped): marked in green. */
  winner?: string;
  /** The line in the footer: "B leads with 88% confidence. 5 days to go." */
  note?: ReactNode;
  /** The footer's button: "Stop test", "Ship B", "Undo" (solid to ship a winner). */
  action?: string;
  onAction?: () => void;
  labels?: Partial<ExperimentCardLabels>;
  className?: string;
}

/**
 * Figma pattern "Experiment Card": an A/B test at a glance. Its name, status and day, the leading variant and its
 * lift; a switch between the metrics; a row per variant with its letter, rate, lift against the base (green up, red
 * down) and a bar in its own colour. When the result is clear the winner is marked and can be shipped; early on it
 * says it is too soon and the lifts stay grey.
 */
export function ExperimentCard({
  name,
  phase,
  when,
  leader,
  metrics,
  metric: metricProp,
  defaultMetric,
  onMetricChange,
  variants,
  winner,
  note,
  action,
  onAction,
  labels,
  className,
}: ExperimentCardProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [metricState, setMetricState] = useState(defaultMetric ?? metrics?.[0]?.value ?? '');
  const metric = metricProp ?? metricState;
  const bars = experimentBars(variants.map((v) => v.value));
  const live = phase === 'running' || phase === 'early';
  const ship = !!winner && phase === 'done';

  return (
    <section className={['ds-experiment-card', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-experiment-card__header">
        <span className="ds-experiment-card__tile" aria-hidden="true">
          <RiProgress4Line />
        </span>
        <div className="ds-experiment-card__heading">
          <h3 className="ds-experiment-card__title" id={`${id}-title`}>
            {name}
          </h3>
          <p className={`ds-experiment-card__status ds-experiment-card__status--${live ? 'running' : 'done'}`}>
            {live ? (
              <Spinner decorative />
            ) : (
              <span className="ds-experiment-card__mark" aria-hidden="true">
                <RiCheckLine />
              </span>
            )}
            <span className="ds-experiment-card__phase">{live ? t.running : phase === 'shipped' ? t.shipped : t.done}</span>
            {when && <span>{when}</span>}
          </p>
        </div>
        {leader && phase !== 'early' && (
          <Badge variant="tint" color="green">
            {leader}
          </Badge>
        )}
      </header>
      {metrics && metrics.length > 0 && (
        <div className="ds-experiment-card__metrics">
          <ToggleGroup
            type="single"
            aria-label={t.metrics}
            value={metric}
            onValueChange={(next) => {
              if (!next) return;
              if (metricProp === undefined) setMetricState(next as string);
              onMetricChange?.(next as string);
            }}
          >
            {metrics.map((m) => (
              <ToggleGroupItem key={m.value} value={m.value}>
                {m.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
      <ul className="ds-experiment-card__variants">
        {variants.map((v, i) => {
          const way = experimentLift(v.lift);
          return (
            <li
              key={v.id}
              className={['ds-experiment-card__variant', v.id === winner && 'ds-experiment-card__variant--winner'].filter(Boolean).join(' ')}
              data-variant={v.id}
              style={{ '--experiment-color': v.color } as CSSProperties}
            >
              <span className="ds-experiment-card__top">
                <span className="ds-experiment-card__letter" aria-hidden="true">
                  {v.letter}
                </span>
                <span className="ds-experiment-card__label">{v.label}</span>
                <span className="ds-experiment-card__rate">{v.rate}</span>
                <Badge variant="tint" color={!v.lift || phase === 'early' ? 'neutral' : way === 'up' ? 'green' : way === 'down' ? 'red' : 'neutral'}>
                  {v.lift ?? t.base}
                </Badge>
              </span>
              <span className="ds-experiment-card__bar" aria-hidden="true">
                <span style={{ width: `${Math.round(bars[i] * 100000) / 1000}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
      {(note || action) && (
        <footer className={['ds-experiment-card__footer', ship && 'ds-experiment-card__footer--primary'].filter(Boolean).join(' ')}>
          <p>{note}</p>
          {action && (
            <Button variant={ship ? 'default' : 'ghost'} size="sm" onClick={onAction}>
              {action}
            </Button>
          )}
        </footer>
      )}
    </section>
  );
}
