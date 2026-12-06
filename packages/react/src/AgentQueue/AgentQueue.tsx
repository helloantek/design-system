import { queueDepthChart } from '@helloantek/ds-core';
import { RiAddLine, RiCheckLine, RiCloseLine, RiListUnordered, RiPauseLine, RiPlayLine, RiRefreshLine, RiSparkling2Fill, RiSubtractLine, RiTimeLine } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-agent-queue*); this component only renders the markup.

/** A job waiting for a worker. */
export interface AgentQueueJob {
  id: string;
  label: string;
  /** Its 12 px icon, in `currentColor`. */
  icon?: ReactNode;
  /** How long it has waited: "15s". */
  wait?: string;
}

/** A worker slot: a model, and the job it runs (none: idle). */
export interface AgentQueueWorker {
  id: string;
  /** Its model: "Sonnet 5.5". */
  name: string;
  /** Its 12 px logo, in `currentColor`. */
  icon?: ReactNode;
  job?: {
    label: string;
    /** How long it has run: "3.1s". */
    time?: string;
    /** How far it got, 0 to 1. */
    progress?: number;
  };
}

/** The latest job that failed. */
export interface AgentQueueFailure {
  id: string;
  job: string;
  /** Where and why: the worker, "timed out after 30s", "12s ago". */
  detail?: string[];
}

export interface AgentQueueLabels {
  title: string;
  live: string;
  paused: string;
  pause: string;
  resume: string;
  workers: string;
  fewer: string;
  more: string;
  waiting: string;
  running: string;
  throughput: string;
  perMinute: string;
  waitP95: string;
  none: string;
  nextUp: string;
  waitingAside: string;
  moreJobs: (count: number) => string;
  nothingWaiting: string;
  busy: (busy: number, total: number) => string;
  allPaused: string;
  allIdle: string;
  idle: string;
  finished: string;
  done: string;
  failed: string;
  retry: string;
  depth: string;
  depthRange: string;
  pausedLegend: string;
  /** The time axis, oldest first. */
  ticks: [string, string, string];
  /** The chart's name for screen readers. */
  depthSummary: (now: number) => string;
}

const LABELS: AgentQueueLabels = {
  title: 'Queue',
  live: 'Live',
  paused: 'Paused',
  pause: 'Pause',
  resume: 'Resume',
  workers: 'Workers',
  fewer: 'Fewer workers',
  more: 'More workers',
  waiting: 'Waiting',
  running: 'Running',
  throughput: 'Throughput',
  perMinute: '/min',
  waitP95: 'Wait p95',
  none: '—',
  nextUp: 'Next up',
  waitingAside: 'waiting',
  moreJobs: (n) => `+${n} more`,
  nothingWaiting: 'Nothing waiting',
  busy: (b, n) => `${b} of ${n} busy`,
  allPaused: 'paused',
  allIdle: 'all idle',
  idle: 'Idle',
  finished: 'Finished',
  done: 'Done',
  failed: 'Failed',
  retry: 'Retry',
  depth: 'Queue depth',
  depthRange: 'jobs waiting, last 2 min',
  pausedLegend: 'Paused by the rate limit',
  ticks: ['2m ago', '1m ago', 'now'],
  depthSummary: (n) => `Queue depth over the last 2 minutes: ${n} ${n === 1 ? 'job' : 'jobs'} waiting now`,
};

export interface AgentQueueProps {
  /** The queue's name, in mono: "agent-jobs". */
  name?: string;
  /** Workers stop taking jobs; new jobs keep queueing. Controlled. */
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** Why it is paused, in the amber line under the header. */
  notice?: string;
  /** The worker slots. */
  workers?: AgentQueueWorker[];
  /** Asks for one worker more or fewer (− and +, between `minWorkers` and `maxWorkers`). */
  onWorkersChange?: (count: number) => void;
  minWorkers?: number;
  maxWorkers?: number;
  /** How many jobs wait in all. */
  waiting?: number;
  /** The first jobs in line; "+N more" counts the rest of `waiting`. */
  next?: AgentQueueJob[];
  /** Jobs per minute. */
  throughput?: number;
  /** The 95th percentile wait: "15s". */
  waitP95?: string;
  done?: number;
  failed?: number;
  /** The latest failure, with Retry (`onRetry`). */
  failure?: AgentQueueFailure;
  onRetry?: (id: string) => void;
  /** How many jobs waited over the last 2 minutes, oldest first. */
  depth?: number[];
  /** The index in `depth` the pause began at: from there the line is amber on an amber band. */
  pausedFrom?: number;
  labels?: Partial<AgentQueueLabels>;
  className?: string;
}

/**
 * A job queue that feeds a fixed number of agent workers: what waits, what runs where, how fast it goes and how long
 * jobs wait; what finished and failed, the latest failure with Retry, and the queue depth over the last minutes.
 * Pause or resume it, and add or remove workers.
 */
export function AgentQueue({
  name,
  paused: pausedProp,
  defaultPaused = false,
  onPausedChange,
  notice,
  workers = [],
  onWorkersChange,
  minWorkers = 1,
  maxWorkers = 8,
  waiting = 0,
  next = [],
  throughput = 0,
  waitP95,
  done = 0,
  failed = 0,
  failure,
  onRetry,
  depth = [],
  pausedFrom,
  labels,
  className,
}: AgentQueueProps) {
  const t = { ...LABELS, ...labels };
  const [ownPaused, setOwnPaused] = useState(defaultPaused);
  const paused = pausedProp ?? ownPaused;
  const togglePaused = () => {
    if (pausedProp === undefined) setOwnPaused(!paused);
    onPausedChange?.(!paused);
  };
  const titleId = `${useId()}-title`;

  const busy = paused ? 0 : workers.filter((worker) => worker.job).length;
  const aside = paused ? t.allPaused : busy === 0 ? t.allIdle : t.busy(busy, workers.length);
  const more = waiting - next.length;
  const chart = queueDepthChart(depth, { pausedFrom: paused ? pausedFrom : undefined });

  return (
    <section className={['ds-agent-queue', paused && 'ds-agent-queue--paused', className].filter(Boolean).join(' ')} aria-labelledby={titleId}>
      <header className="ds-agent-queue__header">
        <RiListUnordered aria-hidden />
        <h3 className="ds-agent-queue__title" id={titleId}>
          {t.title}
        </h3>
        {name !== undefined && <span className="ds-agent-queue__name">{name}</span>}
        <Badge variant="tint" color={paused ? 'amber' : 'green'}>
          {paused ? t.paused : t.live}
        </Badge>
        <Button variant="outline" size="sm" leadingIcon={paused ? <RiPlayLine /> : <RiPauseLine />} className="ds-agent-queue__toggle" onClick={togglePaused}>
          {paused ? t.resume : t.pause}
        </Button>
        <div className="ds-agent-queue__size" role="group" aria-labelledby={`${titleId}-size`}>
          <span id={`${titleId}-size`}>{t.workers}</span>
          <Button variant="ghost" size="sm" icon={<RiSubtractLine />} aria-label={t.fewer} disabled={workers.length <= minWorkers} onClick={() => onWorkersChange?.(workers.length - 1)} />
          <span className="ds-agent-queue__count" aria-live="polite">
            {workers.length}
          </span>
          <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label={t.more} disabled={workers.length >= maxWorkers} onClick={() => onWorkersChange?.(workers.length + 1)} />
        </div>
      </header>
      {paused && notice !== undefined && (
        <p className="ds-agent-queue__notice">
          <RiTimeLine aria-hidden />
          {notice}
        </p>
      )}
      <dl className="ds-agent-queue__stats">
        <div className="ds-agent-queue__stat ds-agent-queue__stat--waiting">
          <dt>{t.waiting}</dt>
          <dd>
            <span className="ds-agent-queue__value">{waiting}</span>
          </dd>
        </div>
        <div className="ds-agent-queue__stat">
          <dt>{t.running}</dt>
          <dd>
            <span className="ds-agent-queue__value">{busy}</span>
            <span className="ds-agent-queue__unit">/{workers.length}</span>
          </dd>
        </div>
        <div className="ds-agent-queue__stat">
          <dt>{t.throughput}</dt>
          <dd>
            <span className="ds-agent-queue__value">{paused ? 0 : throughput}</span>
            <span className="ds-agent-queue__unit">{t.perMinute}</span>
          </dd>
        </div>
        <div className="ds-agent-queue__stat ds-agent-queue__stat--wait">
          <dt>{t.waitP95}</dt>
          <dd>
            <span className="ds-agent-queue__value">{waitP95 ?? t.none}</span>
          </dd>
        </div>
      </dl>
      <div className="ds-agent-queue__middle">
        <div className="ds-agent-queue__next">
          <h4 className="ds-agent-queue__heading">
            <span>{t.nextUp}</span>
            <span className="ds-agent-queue__aside">{t.waitingAside}</span>
          </h4>
          {next.length === 0 ? (
            <p className="ds-agent-queue__nothing">{t.nothingWaiting}</p>
          ) : (
            <>
              <ol className="ds-agent-queue__jobs">
                {next.map((job) => (
                  <li key={job.id} className="ds-agent-queue__job">
                    {job.icon !== undefined && (
                      <span className="ds-agent-queue__icon" aria-hidden="true">
                        {job.icon}
                      </span>
                    )}
                    <span className="ds-agent-queue__label">{job.label}</span>
                    {job.wait !== undefined && <span className="ds-agent-queue__wait">{job.wait}</span>}
                  </li>
                ))}
              </ol>
              {more > 0 && <p className="ds-agent-queue__more">{t.moreJobs(more)}</p>}
            </>
          )}
        </div>
        <div className="ds-agent-queue__pool">
          <h4 className="ds-agent-queue__heading">
            <span>{t.workers}</span>
            <span className="ds-agent-queue__aside">{aside}</span>
          </h4>
          <ul className="ds-agent-queue__workers">
            {workers.map((worker) => (
              <li key={worker.id} className="ds-agent-queue__worker" data-worker={worker.id}>
                <span className="ds-agent-queue__tile" aria-hidden="true">
                  {worker.icon}
                </span>
                <span className="ds-agent-queue__model">{worker.name}</span>
                {worker.job && !paused ? (
                  <span className="ds-agent-queue__slot">
                    <span className="ds-agent-queue__bar" style={{ width: `${Math.round(Math.min(1, Math.max(0, worker.job.progress ?? 0)) * 1000) / 10}%` }}></span>
                    <RiSparkling2Fill aria-hidden />
                    <span className="ds-agent-queue__label">{worker.job.label}</span>
                    {worker.job.time !== undefined && <span className="ds-agent-queue__time">{worker.job.time}</span>}
                  </span>
                ) : paused ? (
                  <Badge border icon={<RiPauseLine />} className="ds-agent-queue__state">
                    {t.paused}
                  </Badge>
                ) : (
                  <Badge border className="ds-agent-queue__state">
                    {t.idle}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="ds-agent-queue__finished">
          <h4 className="ds-agent-queue__heading">
            <span>{t.finished}</span>
          </h4>
          <p className="ds-agent-queue__total ds-agent-queue__total--done">
            <span className="ds-agent-queue__kind">
              <span className="ds-agent-queue__mark ds-agent-queue__mark--done" aria-hidden="true">
                <RiCheckLine aria-hidden />
              </span>
              {t.done}
            </span>
            <span className="ds-agent-queue__value">{done}</span>
          </p>
          <p className={`ds-agent-queue__total ds-agent-queue__total--failed${failed > 0 ? ' ds-agent-queue__total--some' : ''}${failure ? ' ds-agent-queue__total--alert' : ''}`}>
            <span className="ds-agent-queue__kind">
              <span className="ds-agent-queue__mark ds-agent-queue__mark--failed" aria-hidden="true">
                <RiCloseLine aria-hidden />
              </span>
              {t.failed}
            </span>
            <span className="ds-agent-queue__value">{failed}</span>
          </p>
        </div>
      </div>
      {failure && (
        <div className="ds-agent-queue__failure">
          <span className="ds-agent-queue__mark ds-agent-queue__mark--failed" role="img" aria-label={t.failed}>
            <RiCloseLine aria-hidden />
          </span>
          <p className="ds-agent-queue__failure-text">
            <span className="ds-agent-queue__failure-job">{failure.job}</span>
            {(failure.detail?.length ?? 0) > 0 && <span className="ds-agent-queue__failure-detail">{failure.detail!.join(' · ')}</span>}
          </p>
          <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={() => onRetry?.(failure.id)}>
            {t.retry}
          </Button>
        </div>
      )}
      {chart && (
        <div className="ds-agent-queue__depth">
          <div className="ds-agent-queue__depth-top">
            <h4 className="ds-agent-queue__heading">{t.depth}</h4>
            {chart.paused && (
              <>
                <span className="ds-agent-queue__legend">{t.pausedLegend}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{t.depthRange}</span>
          </div>
          <div className="ds-agent-queue__chart" role="img" aria-label={t.depthSummary(chart.now.value)}>
            <div className="ds-agent-queue__y" aria-hidden="true">
              <span>{chart.max}</span>
              <span>{chart.max / 2}</span>
              <span>0</span>
            </div>
            <div className="ds-agent-queue__plot" aria-hidden="true">
              <svg viewBox="0 0 572 80" preserveAspectRatio="none">
                {chart.paused && <rect className="ds-agent-queue__band" x={chart.paused.x} width={572 - chart.paused.x} height="80" />}
                <path className="ds-agent-queue__grid" d="M0 0.5H572M0 40H572M0 79.5H572" />
                <path className="ds-agent-queue__area" d={chart.area} />
                <path className="ds-agent-queue__line" d={chart.line} />
                {chart.paused && <path className="ds-agent-queue__area ds-agent-queue__area--paused" d={chart.paused.area} />}
                {chart.paused && <path className="ds-agent-queue__line ds-agent-queue__line--paused" d={chart.paused.line} />}
              </svg>
              <span className="ds-agent-queue__dot" style={{ left: `${chart.now.left}%`, top: `${chart.now.top}%` }}></span>
              <span className={`ds-agent-queue__now${chart.now.below ? ' ds-agent-queue__now--below' : ''}`} style={{ left: `${chart.now.left}%`, top: `${chart.now.top}%` }}>
                {chart.now.value}
              </span>
            </div>
            <div className="ds-agent-queue__x" aria-hidden="true">
              {t.ticks.map((tick) => (
                <span key={tick}>{tick}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
