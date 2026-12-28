import { replayMinutes, retryDelay, retryPositions, retryState, type RetryAttemptStatus, type RetryState } from '@helloantek/ds-core';
import { RiArrowRightSLine, RiCheckLine, RiCloseLine, RiLoopRightLine, RiTimerLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { Toggle } from '../Toggle';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-retry-timeline*); this component renders the markup and counts down.
// The tries are yours: `onRetry` asks for one, when the countdown ends or on Retry now.

export type { RetryAttemptStatus, RetryState };

/** One try of the step. */
export interface RetryAttempt {
  status: RetryAttemptStatus;
  /** When it started, in seconds from the first try. */
  at: number;
  /** What went wrong: "Timed out". */
  error?: string;
  /** The lines under it, in mono. */
  details?: string[];
}

export interface RetryTimelineLabels {
  title: string;
  attempts: string;
  count: (attempt: number, max: number) => string;
  recovered: string;
  failed: string;
  wait: (seconds: number) => string;
  inSeconds: (seconds: number) => string;
  heldNode: string;
  /** The nodes' names for screen readers. */
  node: (attempt: number, status: RetryAttemptStatus, error?: string) => string;
  detailsTitle: (attempt: number, error?: string) => string;
  recoveredOn: (attempt: number) => string;
  next: (seconds: number) => string;
  held: string;
  running: (attempt: number) => string;
  total: (attempts: number) => string;
  gaveUp: (attempts: number) => string;
  hold: string;
  resume: string;
  retryNow: string;
  retry: string;
  fallback: string;
  openStep: string;
  /** Read out when a try fails and the next one is due. */
  announceWait: (attempt: number, seconds: number) => string;
}

const LABELS: RetryTimelineLabels = {
  title: 'Retries',
  attempts: 'Attempts',
  count: (attempt, max) => `Attempt ${attempt} of ${max}`,
  recovered: 'Recovered',
  failed: 'Failed',
  wait: (seconds) => `${seconds} s`,
  inSeconds: (seconds) => `in ${seconds} s`,
  heldNode: 'held',
  node: (attempt, status, error) => `Attempt ${attempt}, ${status === 'success' ? 'worked' : status === 'running' ? 'running' : `failed${error ? `: ${error}` : ''}`}`,
  detailsTitle: (attempt, error) => `Attempt ${attempt}${error ? ` · ${error}` : ''}`,
  recoveredOn: (attempt) => `Recovered on attempt ${attempt}`,
  next: (seconds) => `Next try in ${seconds} s`,
  held: 'Held, no try starts on its own',
  running: (attempt) => `Attempt ${attempt} is running`,
  total: (attempts) => `${attempts} ${attempts === 1 ? 'attempt' : 'attempts'}`,
  gaveUp: (attempts) => `Gave up after ${attempts} attempts`,
  hold: 'Hold',
  resume: 'Resume',
  retryNow: 'Retry now',
  retry: 'Retry',
  fallback: 'Use fallback',
  openStep: 'Open step',
  announceWait: (attempt, seconds) => `Attempt ${attempt} failed, next try in ${seconds} s`,
};

export interface RetryTimelineProps {
  /** The failing step: "send-invoice · step 4". */
  step?: string;
  /** The tries so far, the first one first. */
  attempts: RetryAttempt[];
  /** How many tries the step gets (default 5). */
  maxAttempts?: number;
  /** The first wait, in seconds (default 2); each next one doubles. */
  baseDelay?: number;
  /** The longest wait, in seconds (default 60). */
  maxDelay?: number;
  /** Seconds left to the next try, when your own clock counts them. By default the component counts the wait down. */
  remaining?: number;
  held?: boolean;
  defaultHeld?: boolean;
  onHeldChange?: (held: boolean) => void;
  /** The try whose error shows, from 0; the last finished one by default. */
  defaultSelected?: number;
  /** Start a try: the countdown ended, or Retry now (Retry, after the last one) was pressed. */
  onRetry?: () => void;
  /** Shows Use fallback after the last try. */
  onUseFallback?: () => void;
  /** Shows Open step once a try worked. */
  onOpenStep?: () => void;
  labels?: Partial<RetryTimelineLabels>;
  className?: string;
}

/** Where a node stands: 20 px in from each end of the line. */
const left = (position: number) => ({ '--at': position }) as CSSProperties;

/**
 * The tries of one failing step on a time line. The waits between them grow, and the next try counts down on its own;
 * Hold stops the countdown, Retry now starts a try at once. Picking a node (or the arrow keys, Home and End) shows that
 * try's error. Once a try works the line settles on it; after the last one a fallback can take over.
 */
export function RetryTimeline({ step, attempts, maxAttempts = 5, baseDelay = 2, maxDelay = 60, remaining, held: heldProp, defaultHeld = false, onHeldChange, defaultSelected, onRetry, onUseFallback, onOpenStep, labels, className }: RetryTimelineProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const state = retryState(attempts, maxAttempts);
  const done = state === 'running' ? attempts.length - 1 : attempts.length;
  const delay = retryDelay(Math.max(1, attempts.length), baseDelay, maxDelay);
  const [held, setHeld] = useControlled(heldProp, defaultHeld, onHeldChange);
  // The countdown and the picked node belong to the tries so far: another try starts both again.
  const [count, setCount] = useState({ of: attempts.length, left: delay });
  const [picked, setPicked] = useState({ of: done, index: defaultSelected });
  const counted = count.of === attempts.length ? count.left : delay;
  const seconds = remaining ?? counted;
  const selected = Math.min(done - 1, (picked.of === done ? picked.index : undefined) ?? done - 1);
  const shown = attempts[selected];
  const positions = retryPositions(Math.max(maxAttempts, attempts.length), baseDelay, maxDelay);
  const rootRef = useRef<HTMLElement>(null);
  const acted = useRef(false);

  const retry = useRef(onRetry);
  useEffect(() => {
    retry.current = onRetry;
  });
  // The countdown stops at 0: its try is asked for once, and the count starts again when that try arrives.
  const ticks = state === 'waiting' && !held && remaining === undefined && counted > 0;
  useEffect(() => {
    if (!ticks) return;
    const timer = setTimeout(() => {
      setCount({ of: attempts.length, left: counted - 1 });
      if (counted <= 1) retry.current?.();
    }, 1000);
    return () => clearTimeout(timer);
  }, [ticks, attempts.length, counted]);

  // The footer's buttons go away (or wait) once pressed: focus moves to Hold while the try runs, then to its result.
  useEffect(() => {
    if (!acted.current || state === 'waiting') return;
    if (state !== 'running') acted.current = false;
    const focused = document.activeElement;
    if (focused && focused !== document.body && !focused.matches(':disabled')) return;
    rootRef.current?.querySelector<HTMLElement>(state === 'running' ? '.ds-retry-timeline__footer .ds-toggle' : '.ds-retry-timeline__details')?.focus();
  }, [state]);

  const hold = (next: boolean) => {
    acted.current = true;
    setHeld(next);
  };
  const act = () => {
    acted.current = true;
    onRetry?.();
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const by: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const to = event.key === 'Home' ? 0 : event.key === 'End' ? done - 1 : event.key in by ? (selected + by[event.key] + done) % done : undefined;
    if (to === undefined || done === 0) return;
    event.preventDefault();
    setPicked({ of: done, index: to });
    event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[to]?.focus();
  };

  const place = (index: number) => (index === 0 ? ' ds-retry-timeline__node--first' : index === positions.length - 1 ? ' ds-retry-timeline__node--last' : '');
  const announcement = state === 'running' ? t.running(attempts.length) : state === 'recovered' ? t.recoveredOn(attempts.length) : state === 'failed' ? t.gaveUp(attempts.length) : held ? t.held : attempts.length > 0 ? t.announceWait(attempts.length, delay) : '';

  return (
    <section ref={rootRef} aria-labelledby={`${id}-title`} className={['ds-retry-timeline', `ds-retry-timeline--${state}`, className].filter(Boolean).join(' ')}>
      <div className="ds-retry-timeline__header">
        <RiLoopRightLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-retry-timeline__title">
          {t.title}
        </h3>
        {step !== undefined && <span className="ds-retry-timeline__step">{step}</span>}
        {state === 'recovered' ? (
          <Badge variant="tint" color="green">
            {t.recovered}
          </Badge>
        ) : state === 'failed' ? (
          <Badge variant="tint" color="red">
            {t.failed}
          </Badge>
        ) : (
          <span className="ds-retry-timeline__count">{t.count(Math.max(1, attempts.length), maxAttempts)}</span>
        )}
      </div>
      <div className="ds-retry-timeline__body">
        <div className="ds-retry-timeline__axis">
          <div role="radiogroup" aria-label={t.attempts} className="ds-retry-timeline__attempts" onKeyDown={handleKeyDown}>
            {attempts.slice(0, done).map((a, i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={i === selected}
                aria-label={t.node(i + 1, a.status, a.error)}
                tabIndex={i === selected ? 0 : -1}
                className={`ds-retry-timeline__node ds-retry-timeline__node--${a.status}${place(i)}`}
                style={left(positions[i])}
                onClick={() => setPicked({ of: done, index: i })}
              >
                <span className="ds-retry-timeline__mark" aria-hidden>
                  {a.status === 'success' ? <RiCheckLine /> : <RiCloseLine />}
                </span>
                <span className="ds-retry-timeline__when">{`${i + 1} · ${replayMinutes(a.at)}`}</span>
              </button>
            ))}
          </div>
          {/* The try to come: the footer and the announcement say the same in words. */}
          {(state === 'running' || state === 'waiting') && (
            <span aria-hidden className={`ds-retry-timeline__node ds-retry-timeline__node--${state === 'running' ? 'running' : held ? 'held' : 'next'}${place(done)}`} style={left(positions[done])}>
              {state === 'running' ? <Spinner size="sm" decorative /> : <svg className="ds-retry-timeline__ring" viewBox="0 0 18 18"><circle cx="9" cy="9" r="8.25" /></svg>}
              <span className="ds-retry-timeline__when">{`${done + 1} · ${state === 'running' ? replayMinutes(attempts[done].at) : held ? t.heldNode : t.inSeconds(seconds)}`}</span>
            </span>
          )}
          {positions.slice(1, state === 'recovered' || state === 'failed' ? done : done + 1).map((p, i) => (
            <span key={i} aria-hidden className="ds-retry-timeline__wait" style={left((positions[i] + p) / 2)}>
              {t.wait(retryDelay(i + 1, baseDelay, maxDelay))}
            </span>
          ))}
        </div>
        {shown && (
          <div tabIndex={-1} className={shown.status === 'success' ? 'ds-retry-timeline__details ds-retry-timeline__details--success' : 'ds-retry-timeline__details'}>
            <p className="ds-retry-timeline__details-title">{shown.status === 'success' ? t.recoveredOn(selected + 1) : t.detailsTitle(selected + 1, shown.error)}</p>
            {shown.details?.map((line: ReactNode, i) => (
              <p key={i} className="ds-retry-timeline__detail">
                {line}
              </p>
            ))}
          </div>
        )}
      </div>
      <div className="ds-retry-timeline__footer">
        {state === 'recovered' || state === 'failed' ? (
          <span className="ds-retry-timeline__note">{state === 'failed' ? t.gaveUp(attempts.length) : t.total(attempts.length)}</span>
        ) : (
          <span className={state === 'waiting' && !held ? 'ds-retry-timeline__note ds-retry-timeline__note--next' : 'ds-retry-timeline__note'}>
            <RiTimerLine aria-hidden />
            <span>{state === 'running' ? t.running(attempts.length) : held ? t.held : t.next(seconds)}</span>
          </span>
        )}
        {state === 'recovered' ? (
          onOpenStep && (
            <Button variant="ghost" size="sm" trailingIcon={<RiArrowRightSLine />} onClick={onOpenStep}>
              {t.openStep}
            </Button>
          )
        ) : state === 'failed' ? (
          <>
            {onUseFallback && (
              <Button variant="outline" size="sm" onClick={onUseFallback}>
                {t.fallback}
              </Button>
            )}
            <Button size="sm" leadingIcon={<RiLoopRightLine />} onClick={act}>
              {t.retry}
            </Button>
          </>
        ) : (
          <>
            <Toggle size="sm" pressed={held} onPressedChange={hold}>
              {held ? t.resume : t.hold}
            </Toggle>
            <Button variant="outline" size="sm" leadingIcon={<RiLoopRightLine />} disabled={state === 'running'} onClick={act}>
              {t.retryNow}
            </Button>
          </>
        )}
      </div>
      <span role="status" className="ds-retry-timeline__status">
        {announcement}
      </span>
    </section>
  );
}
