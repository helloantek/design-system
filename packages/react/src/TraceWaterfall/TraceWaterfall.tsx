import { formatCount, formatMoney, formatSeconds, timeAxis, traceCost, traceEnd, traceRows, traceSlowest, traceTotals } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowRightSLine, RiCloseLine, RiErrorWarningLine, RiSparkling2Fill } from '@remixicon/react';
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-trace-waterfall*); this component only renders the markup.

export type TraceSpanKind = 'agent' | 'llm' | 'tool';
export type TraceSpanStatus = 'done' | 'running' | 'failed';

/** An agent, an LLM call or a tool call, with the spans it started. Times are seconds into the run. */
export interface TraceSpan {
  id: string;
  name: string;
  kind: TraceSpanKind;
  /** The model or the tool's provider ("Opus 5.5", "GitHub"). */
  detail?: string;
  /** Its 11 px logo, in `currentColor`. */
  icon?: ReactNode;
  start: number;
  /** Seconds it took; a running span grows until `now`, an agent without one ends with its last span. */
  duration?: number;
  status?: TraceSpanStatus;
  /** What it cost itself, in dollars (an agent's row adds its spans). */
  cost?: number;
  tokens?: number;
  /** Why it failed. */
  error?: string;
  /** What it was called with ("pnpm test checkout"). */
  input?: string;
  children?: TraceSpan[];
}

export interface TraceWaterfallLabels {
  title: string;
  live: string;
  done: string;
  failed: string;
  duration: string;
  cost: string;
  tokens: string;
  llmCalls: string;
  toolCalls: string;
  errors: string;
  span: string;
  spans: string;
  slowest: string;
  started: string;
  input: string;
  close: string;
  /** The span's kind in its details: "Tool call · GitHub". */
  kind: Record<TraceSpanKind, string>;
  /** The fold toggle's name: "Researcher: 5 spans". */
  fold: (name: string, count: number) => string;
  running: string;
  money: (amount: number) => string;
}

const LABELS: TraceWaterfallLabels = {
  title: 'Trace',
  live: 'Live',
  done: 'Done',
  failed: 'Failed',
  duration: 'Duration',
  cost: 'Cost',
  tokens: 'Tokens',
  llmCalls: 'LLM calls',
  toolCalls: 'Tool calls',
  errors: 'Errors',
  span: 'Span',
  spans: 'Spans',
  slowest: 'Slowest',
  started: 'Started',
  input: 'Input',
  close: 'Close',
  kind: { agent: 'Agent', llm: 'LLM call', tool: 'Tool call' },
  fold: (name, count) => `${name}: ${count === 1 ? '1 span' : `${count} spans`}`,
  running: 'Running',
  money: formatMoney,
};

export interface TraceWaterfallProps {
  /** What the run was asked to do: "Launch the new pricing page by Friday". */
  task?: ReactNode;
  /** The run's first agent, with every span under it. */
  root: TraceSpan;
  /** Seconds since the run started; running spans grow until then. */
  now?: number;
  /** Seconds the timeline spans; by default whole ticks past the run. */
  scale?: number;
  /** The folded agents (span ids). Controlled. */
  folded?: string[];
  defaultFolded?: string[];
  onFoldedChange?: (folded: string[]) => void;
  /** The span whose details are open. Controlled; `null` closes them. */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (selected: string | null) => void;
  labels?: Partial<TraceWaterfallLabels>;
  className?: string;
}

const frac = (value: number, scale: number) => String(Math.round((value / scale) * 1e5) / 1e5);

/**
 * Figma pattern "Trace Waterfall": where the time and money of an agent run go. Every LLM call, tool call and
 * sub-agent is a bar on a timeline, nested under the agent that made it, with its time and cost beside it. A live run
 * grows into now; the slowest call is marked once the run is done; a failed call is red and opens to its error and
 * input; an agent folds into one row of segments with a count.
 */
export function TraceWaterfall({
  task,
  root,
  now = 0,
  scale: scaleProp,
  folded: foldedProp,
  defaultFolded = [],
  onFoldedChange,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  labels,
  className,
}: TraceWaterfallProps) {
  const t = { ...LABELS, ...labels, kind: { ...LABELS.kind, ...labels?.kind } };
  const id = useId();
  const [ownFolded, setOwnFolded] = useState(defaultFolded);
  const folded = foldedProp ?? ownFolded;
  const setFolded = (next: string[]) => {
    if (foldedProp === undefined) setOwnFolded(next);
    onFoldedChange?.(next);
  };
  const [ownSelected, setOwnSelected] = useState(defaultSelected);
  const selected = selectedProp === undefined ? ownSelected : selectedProp;
  const setSelected = (next: string | null) => {
    if (selectedProp === undefined) setOwnSelected(next);
    onSelectedChange?.(next);
  };

  const totals = traceTotals(root, now);
  const { tick, scale } = scaleProp ? { tick: timeAxis(scaleProp).tick, scale: scaleProp } : timeAxis(totals.duration);
  const ticks = Array.from({ length: Math.ceil(scale / tick - 1e-9) }, (_, i) => i * tick);
  const rows = traceRows(root, folded);
  const slowest = totals.running ? undefined : traceSlowest(root);
  const state = totals.running ? 'live' : root.status === 'failed' ? 'failed' : 'done';
  const open = selected ? rows.find((row) => row.span.id === selected)?.span : undefined;

  // The details float over the waterfall's top right corner, or under the row when it sits higher than they reach.
  const waterfall = useRef<HTMLDivElement>(null);
  const [detailTop, setDetailTop] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = waterfall.current;
    if (!el || !open) return setDetailTop(null);
    const row = el.querySelector<HTMLElement>(`[data-span="${CSS.escape(open.id)}"]`);
    const detail = el.querySelector<HTMLElement>('.ds-trace-waterfall__detail');
    if (!row || !detail) return;
    const gap = 4;
    const fits = row.offsetTop - gap >= gap + detail.offsetHeight;
    const next = fits ? gap : row.offsetTop + row.offsetHeight + gap;
    setDetailTop((now) => (now === next ? now : next));
  });

  const toggle = (span: string) => setFolded(folded.includes(span) ? folded.filter((f) => f !== span) : [...folded, span]);
  const buttons = () => [...(waterfall.current?.querySelectorAll<HTMLButtonElement>('.ds-trace-waterfall__name') ?? [])];
  const onRowKey = (event: KeyboardEvent<HTMLButtonElement>, span: TraceSpan, index: number) => {
    const all = buttons();
    const isOpen = (span.children?.length ?? 0) > 0 && !folded.includes(span.id);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') all[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
    else if (event.key === 'Home') all[0]?.focus();
    else if (event.key === 'End') all[all.length - 1]?.focus();
    else if (event.key === 'ArrowRight' && span.children?.length && !isOpen) toggle(span.id);
    else if (event.key === 'ArrowLeft' && isOpen) toggle(span.id);
    else if (event.key === 'Escape' && selected) setSelected(null);
    else return;
    event.preventDefault();
  };
  const close = () => {
    const back = selected;
    setSelected(null);
    if (back) waterfall.current?.querySelector<HTMLElement>(`[data-span="${CSS.escape(back)}"] .ds-trace-waterfall__name`)?.focus();
  };

  const bar = (span: TraceSpan, isRoot: boolean) => {
    const end = traceEnd(span, now);
    const style = { '--trace-start': frac(span.start, scale), '--trace-width': frac(end - span.start, scale) } as CSSProperties;
    const isAgent = span.kind === 'agent';
    const isFolded = isAgent && folded.includes(span.id) && (span.children?.length ?? 0) > 0;
    const status = span.status ?? 'done';
    const running = status === 'running';
    const figure = isAgent
      ? isFolded && `${formatSeconds(end - span.start)} · ${t.money(traceCost(span))}`
      : !running && (span.cost === undefined || status === 'failed' ? formatSeconds(end - span.start) : `${formatSeconds(end - span.start)} · ${t.money(span.cost)}`);
    return (
      <span className="ds-trace-waterfall__lane">
        <span className={`ds-trace-waterfall__bar ds-trace-waterfall__bar--${isAgent ? 'agent' : span.kind} ds-trace-waterfall__bar--${status}`} style={style}>
          {isFolded &&
            span.children!.map((child) => (
              <span
                key={child.id}
                className={`ds-trace-waterfall__segment ds-trace-waterfall__segment--${child.kind}`}
                style={{ '--trace-start': frac(child.start - span.start, end - span.start), '--trace-width': frac(traceEnd(child, now) - child.start, end - span.start) } as CSSProperties}
              />
            ))}
        </span>
        <span className="ds-trace-waterfall__figures" style={style}>
          {running && (isRoot || !isAgent) && <Spinner size="sm" label={t.running} className="ds-trace-waterfall__spinner" />}
          {figure && <span className={`ds-trace-waterfall__figure${status === 'failed' ? ' ds-trace-waterfall__figure--failed' : ''}`}>{figure}</span>}
          {status === 'failed' && !isAgent && (
            <span className="ds-trace-waterfall__error" role="img" aria-label={t.failed}>
              <RiErrorWarningLine aria-hidden />
            </span>
          )}
          {span.id === slowest && (
            <Badge variant="tint" color="amber" className="ds-trace-waterfall__slowest">
              {t.slowest}
            </Badge>
          )}
        </span>
      </span>
    );
  };

  const detailId = `${id}-detail`;
  return (
    <section className={['ds-trace-waterfall', `ds-trace-waterfall--${state}`, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-trace-waterfall__header">
        <RiSparkling2Fill aria-hidden />
        <h3 className="ds-trace-waterfall__title" id={`${id}-title`}>
          {t.title}
        </h3>
        {task !== undefined && <p className="ds-trace-waterfall__task">{task}</p>}
        <Badge variant="tint" color={state === 'live' ? 'blue' : state === 'failed' ? 'red' : 'green'} className="ds-trace-waterfall__state">
          {state === 'live' ? t.live : state === 'failed' ? t.failed : t.done}
        </Badge>
      </header>
      <dl className="ds-trace-waterfall__stats">
        {(
          [
            [t.duration, formatSeconds(totals.duration)],
            [t.cost, t.money(totals.cost)],
            [t.tokens, formatCount(totals.tokens)],
            [t.llmCalls, String(totals.llmCalls)],
            [t.toolCalls, String(totals.toolCalls)],
            [t.errors, String(totals.errors)],
          ] as const
        ).map(([label, value], index) => (
          <div key={label} className="ds-trace-waterfall__stat">
            <dt>{label}</dt>
            <dd className={index === 5 && totals.errors > 0 ? 'ds-trace-waterfall__errors' : undefined}>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="ds-trace-waterfall__waterfall" ref={waterfall}>
        <div className="ds-trace-waterfall__grid" aria-hidden="true">
          {ticks.map((s) => (
            <span key={s} className="ds-trace-waterfall__gridline" style={{ '--trace-start': frac(s, scale) } as CSSProperties} />
          ))}
          {totals.running && (
            <span className="ds-trace-waterfall__now" style={{ '--trace-start': frac(Math.min(now, scale), scale) } as CSSProperties} />
          )}
        </div>
        <div className="ds-trace-waterfall__axis" aria-hidden="true">
          <span className="ds-trace-waterfall__span-head">{t.span}</span>
          <span className="ds-trace-waterfall__ticks">
            {ticks.map((s) => (
              <span key={s} className="ds-trace-waterfall__tick" style={{ '--trace-start': frac(s, scale) } as CSSProperties}>
                {s === 0 ? '0s' : formatSeconds(s).replace(/ 00s$/, '')}
              </span>
            ))}
          </span>
        </div>
        <ul className="ds-trace-waterfall__rows" aria-label={t.spans}>
          {rows.map(({ span, depth }, index) => {
            const count = span.children?.length ?? 0;
            const isOpen = count > 0 && !folded.includes(span.id);
            const isSelected = span.id === selected;
            return (
              <li
                key={span.id}
                data-span={span.id}
                className={['ds-trace-waterfall__row', isSelected && 'ds-trace-waterfall__row--selected', span.status === 'failed' && 'ds-trace-waterfall__row--failed'].filter(Boolean).join(' ')}
                style={{ '--trace-depth': depth } as CSSProperties}
                onClick={(event) => {
                  if ((event.target as HTMLElement).closest('button')) return;
                  setSelected(isSelected ? null : span.id);
                }}
              >
                <span className="ds-trace-waterfall__label">
                  {count > 0 ? (
                    <button type="button" className="ds-trace-waterfall__toggle" aria-expanded={isOpen} aria-label={t.fold(span.name, count)} tabIndex={-1} onClick={() => toggle(span.id)}>
                      {isOpen ? <RiArrowDownSLine aria-hidden /> : <RiArrowRightSLine aria-hidden />}
                    </button>
                  ) : (
                    <span className="ds-trace-waterfall__toggle" aria-hidden="true" />
                  )}
                  <span className="ds-trace-waterfall__tile" aria-hidden="true">
                    {span.icon}
                  </span>
                  <button
                    type="button"
                    className={`ds-trace-waterfall__name ds-trace-waterfall__name--${span.kind}`}
                    aria-haspopup="dialog"
                    aria-expanded={isSelected}
                    aria-controls={isSelected ? detailId : undefined}
                    onClick={() => setSelected(isSelected ? null : span.id)}
                    onKeyDown={(event) => onRowKey(event, span, index)}
                  >
                    <span className="ds-trace-waterfall__text">{span.name}</span>
                    {span.detail && <span className="ds-trace-waterfall__detail-text">{span.detail}</span>}
                  </button>
                  {count > 0 && !isOpen && (
                    <Badge variant="tint" className="ds-trace-waterfall__count">
                      +{count}
                    </Badge>
                  )}
                </span>
                {bar(span, depth === 0)}
              </li>
            );
          })}
        </ul>
        {open && (
          <div
            className="ds-trace-waterfall__detail"
            id={detailId}
            role="dialog"
            aria-label={open.name}
            style={detailTop === null ? { visibility: 'hidden' } : { top: detailTop }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                close();
              }
            }}
          >
            <div className="ds-trace-waterfall__detail-head">
              <span className="ds-trace-waterfall__detail-tile" aria-hidden="true">
                {open.icon}
              </span>
              <span className="ds-trace-waterfall__detail-who">
                <span className="ds-trace-waterfall__detail-name">{open.name}</span>
                <span className="ds-trace-waterfall__detail-kind">{[t.kind[open.kind], open.detail].filter(Boolean).join(' · ')}</span>
              </span>
              <Badge variant="tint" color={open.status === 'failed' ? 'red' : open.status === 'running' ? 'blue' : 'green'}>
                {open.status === 'failed' ? t.failed : open.status === 'running' ? t.running : t.done}
              </Badge>
              <button type="button" className="ds-trace-waterfall__close" aria-label={t.close} onClick={close}>
                <RiCloseLine aria-hidden />
              </button>
            </div>
            <dl className="ds-trace-waterfall__numbers">
              <div>
                <dt>{t.duration}</dt>
                <dd>{formatSeconds(traceEnd(open, now) - open.start)}</dd>
              </div>
              <div>
                <dt>{t.started}</dt>
                <dd>{formatSeconds(open.start, true)}</dd>
              </div>
              <div>
                <dt>{t.cost}</dt>
                <dd>{t.money(traceCost(open))}</dd>
              </div>
              {open.tokens !== undefined && (
                <div>
                  <dt>{t.tokens}</dt>
                  <dd>{formatCount(open.tokens)}</dd>
                </div>
              )}
            </dl>
            {open.status === 'failed' && open.error && (
              <p className="ds-trace-waterfall__failure">
                <RiErrorWarningLine aria-hidden />
                {open.error}
              </p>
            )}
            {open.input !== undefined && (
              <div className="ds-trace-waterfall__input">
                <span>{t.input}</span>
                <code>{open.input}</code>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
