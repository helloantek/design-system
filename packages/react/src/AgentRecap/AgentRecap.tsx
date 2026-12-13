import { formatRecapSpan, RECAP_CHART, recapCounts, recapCurve, type RecapStatus } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-agent-recap*); this component only renders the markup.

export type { RecapStatus };

/** Something an agent did, or got stuck on, while you were away. */
export interface RecapItem {
  id: string;
  title: string;
  /** The tool's icon, in `currentColor`. */
  icon?: ReactNode;
  /** One line on it: "Over the $200 auto-approve limit". */
  detail?: string;
  /** When, as shown: "2:14 AM". */
  time: string;
  /** When, in minutes after the recap's start (places its peak). */
  at: number;
  /** How busy it was, 0–1 of the chart's height. */
  size?: number;
  status: RecapStatus;
  /** What pointing at its peak says. */
  summary?: string;
  /** Its buttons, last one first in line: "Review", "Approve". */
  actions?: string[];
  /** What a person did about it: "Approved". */
  acted?: string;
}

export interface AgentRecapLabels {
  title: string;
  since: (time: string) => string;
  done: string;
  needs: (count: number) => string;
  failed: string;
  columnNeeds: string;
  columnFailed: string;
  columnDone: string;
  peak: (item: RecapItem) => string;
  activity: string;
}

const LABELS: AgentRecapLabels = {
  title: 'While you were away',
  since: (time) => `Since ${time}`,
  done: 'done',
  needs: (count) => (count === 1 ? 'needs you' : 'need you'),
  failed: 'failed',
  columnNeeds: 'Needs you',
  columnFailed: 'Failed',
  columnDone: 'Done',
  peak: (item) => `${item.time}: ${item.title}`,
  activity: 'Activity while you were away',
};

export interface AgentRecapProps {
  /** When the recap starts: "6:40 PM". */
  since: string;
  /** How long it covers, in minutes. */
  span: number;
  /** The axis' labels, spread from start to end: ["6:40 PM", "12:00 AM", "8:10 AM"]. */
  axis?: string[];
  items: RecapItem[];
  /** Said instead of the board when nothing needs you and nothing failed. */
  quiet?: ReactNode;
  /** Cards shown per column (the newest). */
  limit?: number;
  /** The event whose peak is pointed at (its id). */
  peak?: string | null;
  defaultPeak?: string | null;
  onPeakChange?: (id: string | null) => void;
  /** A card's button. */
  onAction?: (item: string, action: string) => void;
  labels?: Partial<AgentRecapLabels>;
  className?: string;
}

const COLUMNS: RecapStatus[] = ['needs', 'failed', 'done'];
const pct = (x: number) => `${Math.round((x / RECAP_CHART.width) * 100000) / 1000}%`;

function Mark({ status }: { status: RecapStatus }) {
  return (
    <span className={`ds-agent-recap__mark ds-agent-recap__mark--${status}`} aria-hidden="true">
      {status === 'done' ? <RiCheckLine aria-hidden /> : status === 'failed' ? <RiCloseLine aria-hidden /> : null}
    </span>
  );
}

/**
 * Figma pattern "Agent Recap": what the agents did while you were away. The night is a small activity chart with a
 * peak per event, its dot coloured by how it ended; under it a board of what needs you, what failed and what's done,
 * each acted on right on the card (Approve, Retry, Undo). Pointing at a peak shows that moment; a quiet night says so
 * instead of a board.
 */
export function AgentRecap({ since, span, axis, items, quiet, limit = 3, peak: peakProp, defaultPeak = null, onPeakChange, onAction, labels, className }: AgentRecapProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [peakState, setPeakState] = useState<string | null>(defaultPeak);
  const peak = peakProp !== undefined ? peakProp : peakState;
  const setPeak = (next: string | null) => {
    if (peakProp === undefined) setPeakState(next);
    onPeakChange?.(next);
  };
  const counts = recapCounts(items);
  const curve = recapCurve(items, span);
  const shown = curve.dots.find((dot) => dot.event.id === peak);
  const isQuiet = quiet !== undefined && counts.needs === 0 && counts.failed === 0;
  const count = (key: 'done' | 'needs' | 'failed', n: number, label: string) => (
    <span className={['ds-agent-recap__count', `ds-agent-recap__count--${key}`, n === 0 && 'ds-agent-recap__count--none'].filter(Boolean).join(' ')}>
      <strong>{n}</strong>
      {label}
    </span>
  );

  return (
    <section className={['ds-agent-recap', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-agent-recap__header">
        <div className="ds-agent-recap__heading">
          <h3 className="ds-agent-recap__title" id={`${id}-title`}>
            {t.title}
          </h3>
          <span className="ds-agent-recap__since">
            {t.since(since)}
            <Badge className="ds-agent-recap__span">{formatRecapSpan(span)}</Badge>
          </span>
        </div>
        <span className="ds-agent-recap__counts">
          {count('done', counts.done, t.done)}
          {count('needs', counts.needs, t.needs(counts.needs))}
          {count('failed', counts.failed, t.failed)}
        </span>
      </header>
      <div className={['ds-agent-recap__body', isQuiet && 'ds-agent-recap__body--quiet'].filter(Boolean).join(' ')}>
        <div className="ds-agent-recap__activity" role="group" aria-label={t.activity}>
          <div className="ds-agent-recap__grid" />
          <svg className="ds-agent-recap__chart" viewBox={`0 0 ${RECAP_CHART.width} ${RECAP_CHART.height}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="ds-agent-recap__area" d={curve.area} />
            <path className="ds-agent-recap__line" d={curve.line} />
          </svg>
          {curve.dots.map(({ event, x, y }) => (
            <button
              key={event.id}
              type="button"
              className={`ds-agent-recap__dot ds-agent-recap__dot--${event.status}`}
              style={{ left: pct(x), top: y }}
              aria-label={t.peak(event)}
              aria-describedby={peak === event.id && event.summary ? `${id}-peak` : undefined}
              onMouseEnter={() => setPeak(event.id)}
              onMouseLeave={() => setPeak(null)}
              onFocus={() => setPeak(event.id)}
              onBlur={() => setPeak(null)}
            />
          ))}
          {shown?.event.summary && (
            <div className="ds-agent-recap__peak" role="tooltip" id={`${id}-peak`} style={{ right: `calc(100% - ${pct(shown.x)} + 12.5px)`, top: shown.y - 8.5 }}>
              <span className="ds-agent-recap__peak-head">
                <Mark status={shown.event.status} />
                <strong>{shown.event.time}</strong>
              </span>
              <p>{shown.event.summary}</p>
            </div>
          )}
          {axis && (
            <div className="ds-agent-recap__axis" aria-hidden="true">
              {axis.map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          )}
        </div>
        {isQuiet ? (
          <p className="ds-agent-recap__quiet">
            <Mark status="done" />
            <span>{quiet}</span>
          </p>
        ) : (
          <div className="ds-agent-recap__board">
            {COLUMNS.map((status) => {
              const column = items.filter((item) => item.status === status);
              const name = status === 'needs' ? t.columnNeeds : status === 'failed' ? t.columnFailed : t.columnDone;
              return (
                <div key={status} className={`ds-agent-recap__column ds-agent-recap__column--${status}`} role="group" aria-labelledby={`${id}-${status}`}>
                  <h4 className="ds-agent-recap__column-head">
                    <Mark status={status} />
                    <span id={`${id}-${status}`}>{name}</span>
                    <Badge className="ds-agent-recap__total">{column.length}</Badge>
                  </h4>
                  {column.length > 0 && (
                    <ul className="ds-agent-recap__items">
                      {column.slice(0, limit).map((item) => (
                        <li key={item.id} className={['ds-agent-recap__item', item.acted && 'ds-agent-recap__item--acted'].filter(Boolean).join(' ')} data-item={item.id}>
                          <span className="ds-agent-recap__item-head">
                            {item.icon}
                            <strong>{item.title}</strong>
                          </span>
                          <span className="ds-agent-recap__meta">
                            <span className="ds-agent-recap__detail">{item.detail}</span>
                            <span className="ds-agent-recap__time">{item.time}</span>
                          </span>
                          <span className="ds-agent-recap__actions">
                            {item.acted && (
                              <>
                                <Mark status="done" />
                                <span className="ds-agent-recap__acted">{item.acted}</span>
                              </>
                            )}
                            {item.actions?.map((action, i) => (
                              <Button
                                key={action}
                                variant={status !== 'done' && i === item.actions!.length - 1 ? 'outline' : 'ghost'}
                                size="sm"
                                onClick={() => onAction?.(item.id, action)}
                              >
                                {action}
                              </Button>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
