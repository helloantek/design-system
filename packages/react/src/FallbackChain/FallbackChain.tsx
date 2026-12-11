import { curvePath, fallbackMarks, fallbackOutcome, formatFallbackCost, formatFallbackTime, type FallbackStatus } from '@helloantek/ds-core';
import { RiArrowRightLine, RiChat3Line, RiCheckLine, RiCloseCircleLine, RiCloseLine, RiErrorWarningLine, RiGitForkLine, RiRefreshLine } from '@remixicon/react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-fallback-chain*); this component only renders the markup.

export type { FallbackStatus };

/** A model in the fallback order. */
export interface FallbackModel {
  id: string;
  name: string;
  /** Who serves it ("AWS Bedrock"). */
  provider?: string;
  /** Its logo, in `currentColor`. */
  icon?: ReactNode;
  status: FallbackStatus;
  /** Seconds it took, or has taken so far. */
  time?: number;
  /** Dollars it cost. */
  cost?: number;
  /** Why it failed: "Rate limited · 429". */
  error?: string;
}

export interface FallbackChainLabels {
  request: string;
  response: string;
  models: string;
  trying: (index: number, count: number) => string;
  answered: string;
  failed: string;
  waitingResponse: string;
  tryingModel: string;
  nextIfNeeded: string;
  notNeeded: string;
  tokens: (count: number) => string;
  noResponse: string;
  allFailed: (failed: number, count: number) => string;
  failedNote: string;
  retry: string;
  none: string;
  /** Read out with the order badge: "Model 1". */
  order: (index: number) => string;
}

const LABELS: FallbackChainLabels = {
  request: 'Request',
  response: 'Response',
  models: 'Fallback order',
  trying: (index, count) => `Trying model ${index} of ${count}`,
  answered: 'Answered',
  failed: 'Failed',
  waitingResponse: 'waiting',
  tryingModel: 'Trying…',
  nextIfNeeded: 'Next if needed',
  notNeeded: 'Not needed',
  tokens: (count) => `${count} tokens`,
  noResponse: 'No response',
  allFailed: (failed, count) => `${failed} of ${count} failed`,
  failedNote: 'No model answered. The request is kept and can run again.',
  retry: 'Retry',
  none: '–',
  order: (index) => `Model ${index}`,
};

export interface FallbackChainProps {
  /** What the request does: "Summarize support ticket". */
  title: ReactNode;
  /** Where the request was sent: "openrouter/auto". */
  route?: string;
  /** The models in fallback order. */
  models: FallbackModel[];
  /** Tokens of the answer, once a model answered. */
  responseTokens?: number;
  /** Seconds a model gets before the chain moves on: its time bar fills against it. */
  timeout?: number;
  /** Run the request again, after no model answered. */
  onRetry?: () => void;
  labels?: Partial<FallbackChainLabels>;
  className?: string;
}

const MARKS = 24;

interface Links {
  start: [number, number];
  left: { d: string; status: string }[];
  right: { d: string; status: string }[];
}

/**
 * Figma pattern "Fallback Chain": one request finding a model that answers. The request branches out to each model
 * in its fallback order; the branch being tried is lit, a failed branch breaks off red with its reason (rate limit,
 * time-out, error), and the model that answers runs on to the response. Models after it are not needed. Each model
 * shows its time and cost, and the header sums up the outcome.
 */
export function FallbackChain({ title, route, models, responseTokens, timeout = 5, onRetry, labels, className }: FallbackChainProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const outcome = fallbackOutcome(models);
  const shown = (status: FallbackStatus) => (status === 'waiting' && outcome.state === 'answered' ? 'skipped' : status);

  const flow = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<Links | null>(null);
  useLayoutEffect(() => {
    const el = flow.current;
    if (!el) return;
    const measure = () => {
      const origin = el.getBoundingClientRect();
      const box = (node: Element) => {
        const r = node.getBoundingClientRect();
        return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
      };
      const request = el.querySelector('.ds-fallback-chain__request');
      const response = el.querySelector('.ds-fallback-chain__response');
      const nodes = [...el.querySelectorAll('.ds-fallback-chain__model')];
      if (!request || !response) return;
      const q = box(request);
      const p = box(response);
      const start: [number, number] = [q.x + q.w + 2, q.y + q.h / 2];
      const end: [number, number] = [p.x, p.y + p.h / 2];
      const round = (v: number) => Math.round(v * 10) / 10;
      const next: Links = {
        start: [round(start[0]), round(start[1])],
        left: nodes.map((node) => {
          const m = box(node);
          return { d: curvePath(round(start[0]), round(start[1]), round(m.x), round(m.y + m.h / 2)), status: node.getAttribute('data-status') ?? 'waiting' };
        }),
        right: nodes.map((node) => {
          const m = box(node);
          return { d: curvePath(round(m.x + m.w), round(m.y + m.h / 2), round(end[0]), round(end[1])), status: node.getAttribute('data-status') ?? 'waiting' };
        }),
      };
      setLinks((now) => (JSON.stringify(now) === JSON.stringify(next) ? now : next));
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    // The nodes change size when fonts load, the flow may not: watch both.
    observer?.observe(el);
    el.querySelectorAll('.ds-fallback-chain__request, .ds-fallback-chain__response, .ds-fallback-chain__model').forEach((node) => observer?.observe(node));
    return () => observer?.disconnect();
  });

  const status = (model: FallbackModel) => {
    const s = shown(model.status);
    if (s === 'failed') return <span className="ds-fallback-chain__reason">{model.error ?? t.failed}</span>;
    if (s === 'trying')
      return (
        <>
          <Spinner size="sm" decorative />
          <span>{t.tryingModel}</span>
        </>
      );
    if (s === 'answered') return <span>{t.answered}</span>;
    return <span>{s === 'skipped' ? t.notNeeded : t.nextIfNeeded}</span>;
  };

  return (
    <section className={['ds-fallback-chain', `ds-fallback-chain--${outcome.state}`, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-fallback-chain__header">
        <RiGitForkLine aria-hidden />
        <h3 className="ds-fallback-chain__title" id={`${id}-title`}>
          {title}
        </h3>
        <span className="ds-fallback-chain__outcome" role="status">
          {outcome.state === 'trying' && <Spinner decorative />}
          {outcome.state === 'answered' && (
            <span className="ds-fallback-chain__mark ds-fallback-chain__mark--answered" aria-hidden="true">
              <RiCheckLine aria-hidden />
            </span>
          )}
          {outcome.state === 'failed' && (
            <span className="ds-fallback-chain__mark ds-fallback-chain__mark--failed" aria-hidden="true">
              <RiCloseLine aria-hidden />
            </span>
          )}
          <span>{outcome.state === 'answered' ? t.answered : outcome.state === 'failed' ? t.failed : outcome.state === 'trying' ? t.trying(outcome.index, models.length) : ''}</span>
        </span>
        <span className="ds-fallback-chain__time">{formatFallbackTime(outcome.time)}</span>
        <span className="ds-fallback-chain__cost">{formatFallbackCost(outcome.cost)}</span>
      </header>
      <div className="ds-fallback-chain__body">
        <div className="ds-fallback-chain__flow" ref={flow}>
          <svg className="ds-fallback-chain__links" aria-hidden="true">
            {links?.right.map((link, index) => (
              <path key={`r${index}`} d={link.d} className={`ds-fallback-chain__link ds-fallback-chain__link--${link.status === 'answered' ? 'answered' : 'idle'}`} />
            ))}
            {links?.left.map((link, index) => (
              <path key={`l${index}`} d={link.d} className={`ds-fallback-chain__link ds-fallback-chain__link--${['answered', 'trying', 'failed'].includes(link.status) ? link.status : 'idle'}`} />
            ))}
            {links && <circle cx={links.start[0]} cy={links.start[1]} r="3" className="ds-fallback-chain__dot" />}
          </svg>
          <div className="ds-fallback-chain__request">
            <span className="ds-fallback-chain__tile" aria-hidden="true">
              <RiArrowRightLine aria-hidden />
            </span>
            <span className="ds-fallback-chain__text">
              <span className="ds-fallback-chain__name">{t.request}</span>
              {route && <code className="ds-fallback-chain__route">{route}</code>}
            </span>
          </div>
          <ol className="ds-fallback-chain__models" aria-label={t.models}>
            {models.map((model, index) => {
              const s = shown(model.status);
              const marks = fallbackMarks(model.time, timeout, MARKS);
              const started = model.time !== undefined;
              return (
                <li key={model.id} className={`ds-fallback-chain__model ds-fallback-chain__model--${s}`} data-model={model.id} data-status={model.status}>
                  <span className="ds-fallback-chain__logo">
                    <span className="ds-fallback-chain__tile" aria-hidden="true">
                      {model.icon}
                    </span>
                    <span className="ds-fallback-chain__order" role="img" aria-label={t.order(index + 1)}>
                      {index + 1}
                    </span>
                  </span>
                  <span className="ds-fallback-chain__text">
                    <span className="ds-fallback-chain__name">{model.name}</span>
                    {model.provider && <span className="ds-fallback-chain__provider">{model.provider}</span>}
                    <span className="ds-fallback-chain__status">{status(model)}</span>
                  </span>
                  <span className="ds-fallback-chain__numbers">
                    <span className="ds-fallback-chain__seconds">{started ? formatFallbackTime(model.time!) : t.none}</span>
                    <span>{model.cost !== undefined ? formatFallbackCost(model.cost) : t.none}</span>
                  </span>
                  <span className="ds-fallback-chain__bar" aria-hidden="true">
                    <span className="ds-fallback-chain__fill" style={{ width: `calc((100% + 2px) * ${marks / MARKS})` }} />
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="ds-fallback-chain__response">
            <span className="ds-fallback-chain__tile" aria-hidden="true">
              {outcome.state === 'failed' ? <RiCloseCircleLine aria-hidden /> : <RiChat3Line aria-hidden />}
            </span>
            <span className="ds-fallback-chain__text">
              <span className="ds-fallback-chain__name">{outcome.state === 'failed' ? t.noResponse : t.response}</span>
              <span className="ds-fallback-chain__note">
                {outcome.state === 'failed'
                  ? t.allFailed(outcome.failed, models.length)
                  : outcome.state === 'answered' && responseTokens !== undefined
                    ? t.tokens(responseTokens)
                    : t.waitingResponse}
              </span>
            </span>
          </div>
        </div>
        {outcome.state === 'failed' && (
          <div className="ds-fallback-chain__footer">
            <RiErrorWarningLine aria-hidden />
            <p>{t.failedNote}</p>
            <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={onRetry}>
              {t.retry}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
