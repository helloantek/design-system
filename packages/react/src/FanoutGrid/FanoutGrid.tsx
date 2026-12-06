import { fanoutCounts, fanoutKeyTarget, fanoutTipPlace, type FanoutStatus } from '@helloantek/ds-core';
import { RiArrowRightLine, RiCheckLine, RiCloseLine, RiGitForkLine, RiPlayFill, RiRefreshLine, RiTimeLine } from '@remixicon/react';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-fanout-grid*); this component only renders the markup.

export type FanoutTaskStatus = FanoutStatus;

/** One task of the job: a cell on the grid. */
export interface FanoutTask {
  id: string;
  status: FanoutTaskStatus;
  /** What it works on, the title of its card: "Lead #58 · Initech". */
  label?: string;
  /** What happened: "No company website found after 2 tries." */
  detail?: string;
  /** Its model, cost and time: ["Haiku 5.5", "$0.01", "4.2s"]. */
  meta?: string[];
}

export interface FanoutGridLabels {
  title: string;
  tasks: string;
  /** Each status, in the legend and for screen readers. */
  status: Record<FanoutTaskStatus, string>;
  /** A cell without a label. */
  task: (index: number) => string;
  /** The progress: "/ 240". */
  of: (total: number) => string;
  /** Some tasks failed and the rest are done. */
  failedCount: (failed: number) => string;
  /** All done. */
  doneIn: (duration: string) => string;
  /** Retry while tasks still run, and once the rest are done. */
  retryFailed: string;
  retryCount: (failed: number) => string;
  openResults: string;
}

const LABELS: FanoutGridLabels = {
  title: 'Fan-out',
  tasks: 'Tasks',
  status: { done: 'done', running: 'running', retrying: 'retrying', failed: 'failed', waiting: 'waiting' },
  task: (i) => `Task ${i + 1}`,
  of: (n) => `/ ${n}`,
  failedCount: (n) => `${n} failed`,
  doneIn: (d) => `Done in ${d}`,
  retryFailed: 'Retry failed',
  retryCount: (n) => `Retry ${n} failed`,
  openResults: 'Open results',
};

/** The legend's order. */
const ORDER: FanoutTaskStatus[] = ['done', 'running', 'retrying', 'failed', 'waiting'];

const MARKS: Record<FanoutTaskStatus, ReactNode> = {
  done: <RiCheckLine aria-hidden />,
  running: <RiPlayFill aria-hidden />,
  retrying: <RiRefreshLine aria-hidden />,
  failed: <RiCloseLine aria-hidden />,
  waiting: <RiTimeLine aria-hidden />,
};

export interface FanoutGridProps {
  /** The job handed out: "Enrich 240 leads". */
  job?: string;
  /** Every task, in order: a cell each, `columns` to a row. */
  tasks: FanoutTask[];
  columns?: number;
  /** What it cost so far: "$1.77". */
  cost?: string;
  /** While tasks wait, run or retry: the time left, "~8.6s left". */
  left?: string;
  /** Once all are done: how long it took, "2m 14s". */
  duration?: string;
  /** The task whose card is open (hovered or focused). Controlled. */
  opened?: string | null;
  defaultOpened?: string | null;
  onOpenedChange?: (id: string | null) => void;
  /** Retry failed: the failed tasks' ids. */
  onRetry?: (ids: string[]) => void;
  /** Open results, once all are done. */
  onOpenResults?: () => void;
  labels?: Partial<FanoutGridLabels>;
  className?: string;
}

/**
 * One agent hands a big job to many workers: every task is a cell on a live grid that fills in as the workers get
 * through it. The header sums up progress, cost and the time left; the legend counts each status; Retry failed sends
 * the failed ones again; hovering or focusing a cell opens that task's card.
 */
export function FanoutGrid({
  job,
  tasks,
  columns = 40,
  cost,
  left,
  duration,
  opened: openedProp,
  defaultOpened = null,
  onOpenedChange,
  onRetry,
  onOpenResults,
  labels,
  className,
}: FanoutGridProps) {
  const t = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status } };
  const [ownOpened, setOwnOpened] = useState(defaultOpened);
  const opened = openedProp === undefined ? ownOpened : openedProp;
  const setOpened = (id: string | null) => {
    if (id === opened) return;
    if (openedProp === undefined) setOwnOpened(id);
    onOpenedChange?.(id);
  };
  const id = useId();
  const titleId = `${id}-title`;
  const tipId = `${id}-tip`;
  const grid = useRef<HTMLDivElement>(null);

  const counts = fanoutCounts(tasks);
  const openIndex = tasks.findIndex((task) => task.id === opened);
  const [ownFocus, setFocus] = useState(0);
  const focus = Math.min(Math.max(0, ownFocus), Math.max(0, tasks.length - 1));
  const open = openIndex >= 0 ? tasks[openIndex] : undefined;
  const tip = open ? fanoutTipPlace(openIndex, { columns }) : undefined;

  const rows: FanoutTask[][] = [];
  for (let i = 0; i < tasks.length; i += columns) rows.push(tasks.slice(i, i + columns));

  const moveTo = (index: number) => {
    setFocus(index);
    grid.current?.querySelectorAll<HTMLElement>('[role="gridcell"]')[index]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && opened !== null) {
      event.preventDefault();
      setOpened(null);
      return;
    }
    const next = fanoutKeyTarget(focus, event.key, { columns, count: tasks.length }, event.ctrlKey || event.metaKey);
    if (next === null) return;
    event.preventDefault();
    moveTo(next);
  };

  const failedIds = tasks.filter((task) => task.status === 'failed').map((task) => task.id);
  const status = !counts.finished ? left : counts.failed > 0 ? t.failedCount(counts.failed) : duration !== undefined ? t.doneIn(duration) : undefined;
  const statusTone = !counts.finished ? '' : counts.failed > 0 ? ' ds-fanout-grid__status--failed' : ' ds-fanout-grid__status--done';

  return (
    <section className={['ds-fanout-grid', className].filter(Boolean).join(' ')} aria-labelledby={titleId}>
      <header className="ds-fanout-grid__header">
        <RiGitForkLine aria-hidden />
        <h3 className="ds-fanout-grid__title" id={titleId}>
          {t.title}
        </h3>
        {job !== undefined && <span className="ds-fanout-grid__job">{job}</span>}
        <p className="ds-fanout-grid__progress">
          <span className="ds-fanout-grid__value">{counts.done}</span>
          <span>{t.of(counts.total)}</span>
          {cost !== undefined && <span className="ds-fanout-grid__value">{cost}</span>}
          {status !== undefined && <span className={`ds-fanout-grid__status${statusTone}`}>{status}</span>}
        </p>
      </header>
      <div className="ds-fanout-grid__body">
        <div
          className="ds-fanout-grid__field"
          onMouseLeave={() => {
            if (!grid.current?.contains(document.activeElement)) setOpened(null);
          }}
        >
          <div
            ref={grid}
            className="ds-fanout-grid__grid"
            role="grid"
            aria-label={t.tasks}
            onKeyDown={onKeyDown}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpened(null);
            }}
          >
            {rows.map((row, r) => (
              <div key={r} className="ds-fanout-grid__row" role="row">
                {row.map((task, c) => {
                  const index = r * columns + c;
                  return (
                    <span
                      key={task.id}
                      className={`ds-fanout-grid__cell ds-fanout-grid__cell--${task.status}${task.id === opened ? ' ds-fanout-grid__cell--open' : ''}`}
                      role="gridcell"
                      data-task={task.id}
                      tabIndex={index === focus ? 0 : -1}
                      aria-label={`${task.label ?? t.task(index)}: ${t.status[task.status]}`}
                      aria-describedby={task.id === opened ? tipId : undefined}
                      onMouseEnter={() => setOpened(task.id)}
                      onFocus={() => {
                        setFocus(index);
                        setOpened(task.id);
                      }}
                    ></span>
                  );
                })}
              </div>
            ))}
          </div>
          {open && tip && (
            <div className="ds-fanout-grid__tip" role="tooltip" id={tipId} style={{ left: tip.left, top: tip.top }}>
              <p className="ds-fanout-grid__tip-title">
                <span className={`ds-fanout-grid__mark ds-fanout-grid__mark--${open.status}`} role="img" aria-label={t.status[open.status]}>
                  {MARKS[open.status]}
                </span>
                <span className="ds-fanout-grid__tip-label">{open.label ?? t.task(openIndex)}</span>
              </p>
              {open.detail !== undefined && <p className="ds-fanout-grid__tip-text">{open.detail}</p>}
              {(open.meta?.length ?? 0) > 0 && (
                <p className="ds-fanout-grid__meta">
                  {open.meta!.map((item, i) => (
                    <span key={i}>{item}</span>
                  ))}
                </p>
              )}
            </div>
          )}
        </div>
        <div className="ds-fanout-grid__legend">
          <ul className="ds-fanout-grid__counts">
            {ORDER.filter((s) => counts[s] > 0).map((s) => (
              <li key={s} className="ds-fanout-grid__count" data-status={s}>
                <span className={`ds-fanout-grid__swatch ds-fanout-grid__cell--${s}`} aria-hidden="true"></span>
                <span className="ds-fanout-grid__value">{counts[s]}</span>
                <span>{t.status[s]}</span>
              </li>
            ))}
          </ul>
          {counts.failed > 0 ? (
            <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} className="ds-fanout-grid__action" onClick={() => onRetry?.(failedIds)}>
              {counts.finished ? t.retryCount(counts.failed) : t.retryFailed}
            </Button>
          ) : counts.finished && tasks.length > 0 ? (
            <Button variant="outline" size="sm" trailingIcon={<RiArrowRightLine />} className="ds-fanout-grid__action" onClick={onOpenResults}>
              {t.openResults}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
