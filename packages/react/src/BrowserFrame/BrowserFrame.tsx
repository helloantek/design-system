import { browserFrameBadge, browserFrameInert, pointerAt, type BrowserFrameStatus } from '@helloantek/ds-core';
import { RiArrowLeftLine, RiArrowRightLine, RiCloseLine, RiCursorFill, RiErrorWarningLine, RiLockLine, RiPlayLine, RiRefreshLine, RiUserLine } from '@remixicon/react';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

export type { BrowserFrameStatus };

export interface BrowserFrameLabels {
  /** The frame's name for screen readers. */
  label: string;
  live: string;
  you: string;
  takeOver: string;
  handBack: string;
  retry: string;
  back: string;
  forward: string;
  reload: string;
  /** The amber bar's title once you took over. */
  controlTitle: string;
  /** What the failed page says. */
  errorTitle: string;
  /** The agent pointer's tag. */
  pointer: string;
  /** What screen readers hear while the page loads. */
  loading: string;
}

const LABELS: BrowserFrameLabels = {
  label: 'Browser',
  live: 'Live',
  you: 'You',
  takeOver: 'Take over',
  handBack: 'Hand back',
  retry: 'Retry',
  back: 'Back',
  forward: 'Forward',
  reload: 'Reload',
  controlTitle: 'You’re in control',
  errorTitle: 'The page didn’t load',
  pointer: 'Assist',
  loading: 'Loading',
};

export interface BrowserFrameProps {
  /** The page's address: "trade.northwind.com/order/2291/review". */
  url: ReactNode;
  /** Who has the page: the agent drives it (`live`), it loads, you took over (`paused`), or it did not load. */
  status?: BrowserFrameStatus;
  /** The footer's line: "Agent is placing the order", "Agent stopped at step 4 of 6". */
  statusText?: ReactNode;
  /** While it loads: how far (0–1), the blue line under the address bar. */
  progress?: number;
  /** Once you took over: the page's tab (its title, and a favicon in place of the teal square). */
  tab?: { title: ReactNode; icon?: ReactNode };
  /** Once you took over: what the agent left for you ("Enter the card, then hand it back."). */
  control?: ReactNode;
  /** When it failed: why ("trade.northwind.com took too long to answer (30 s)."). */
  error?: ReactNode;
  /** While the agent drives: what it points at, a selector inside the page (the pointer moves there). */
  pointerTarget?: string | null;
  /** Or where the pointer sits, in px from the page's top left corner. */
  pointer?: { x: number; y: number } | null;
  /** The page itself. While the agent drives or it loads it takes no input (it is inert). */
  children?: ReactNode;
  onTakeOver?: () => void;
  onHandBack?: () => void;
  onRetry?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  onReload?: () => void;
  labels?: Partial<BrowserFrameLabels>;
  className?: string;
}

/**
 * Figma pattern "Browser Frame": a small browser window showing a page an agent works in, so people can watch and step
 * in. While the agent drives, blue rings pulse round the frame, Live sits in the address bar, the page takes no input
 * and the agent pointer moves to what it clicks; loading shows a progress line over a skeleton; Take over pauses the
 * agent and the page becomes yours, Hand back returns it; a page that did not load offers Take over and Retry.
 */
export function BrowserFrame({ url, status = 'live', statusText, progress = 0, tab, control, error, pointerTarget, pointer: pointerProp, children, onTakeOver, onHandBack, onRetry, onBack, onForward, onReload, labels, className }: BrowserFrameProps) {
  const t = { ...LABELS, ...labels };
  const badge = browserFrameBadge(status);
  const inert = browserFrameInert(status);
  const paused = status === 'paused';
  const pageRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<{ x: number; y: number } | null>(null);

  // The pointer goes to its target: measured in the page, again when the page changes size.
  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page || status !== 'live' || !pointerTarget) {
      setMeasured(null);
      return;
    }
    const measure = () => {
      const target = page.querySelector(pointerTarget);
      if (!target) return setMeasured(null);
      const next = pointerAt(page.getBoundingClientRect(), target.getBoundingClientRect());
      setMeasured((prev) => (prev && prev.x === next.x && prev.y === next.y ? prev : next));
    };
    measure();
    // Web fonts that load later move the target (the page keeps its size): measure again once they are in.
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(page);
    return () => {
      live = false;
      observer?.disconnect();
    };
  }, [status, pointerTarget, children]);
  const pointer = status === 'live' ? (pointerProp ?? measured) : null;

  const address = (
    <div className="ds-browser-frame__address">
      <RiLockLine aria-hidden />
      <span className="ds-browser-frame__url">{url}</span>
      {badge && (
        <Badge variant="tint" color={badge === 'live' ? 'blue' : 'amber'}>
          {badge === 'live' ? t.live : t.you}
        </Badge>
      )}
    </div>
  );

  return (
    <section aria-label={t.label} aria-busy={status === 'loading' || undefined} className={['ds-browser-frame', `ds-browser-frame--${status}`, className].filter(Boolean).join(' ')}>
      {paused && (
        <div className="ds-browser-frame__tabs">
          <span className="ds-browser-frame__dots" aria-hidden>
            <span />
            <span />
            <span />
          </span>
          <div className="ds-browser-frame__tab">
            {tab?.icon ?? <span className="ds-browser-frame__favicon" aria-hidden />}
            <span className="ds-browser-frame__tab-title">{tab?.title}</span>
            <RiCloseLine aria-hidden />
          </div>
        </div>
      )}
      <div className="ds-browser-frame__chrome">
        {paused ? (
          <>
            <Button variant="ghost" size="sm" icon={<RiArrowLeftLine />} aria-label={t.back} onClick={onBack} />
            <Button variant="ghost" size="sm" icon={<RiArrowRightLine />} aria-label={t.forward} onClick={onForward} />
            <Button variant="ghost" size="sm" icon={<RiRefreshLine />} aria-label={t.reload} onClick={onReload} />
          </>
        ) : (
          <span className="ds-browser-frame__dots" aria-hidden>
            <span />
            <span />
            <span />
          </span>
        )}
        {address}
      </div>
      {status === 'loading' && (
        <div className="ds-browser-frame__progress" role="progressbar" aria-label={t.loading} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <span className="ds-browser-frame__progress-fill" style={{ width: `${Math.min(Math.max(progress, 0), 1) * 100}%` }} />
        </div>
      )}
      {paused && (
        <div className="ds-browser-frame__control" role="status">
          <div className="ds-browser-frame__control-text">
            <span className="ds-browser-frame__control-title">{t.controlTitle}</span>
            {control !== undefined && <span>{control}</span>}
          </div>
          <Button size="sm" leadingIcon={<RiPlayLine />} onClick={onHandBack}>
            {t.handBack}
          </Button>
        </div>
      )}
      <div ref={pageRef} className="ds-browser-frame__page" inert={inert || undefined}>
        {status === 'loading' ? (
          <div className="ds-browser-frame__skeleton" aria-hidden>
            <span className="ds-browser-frame__bar ds-browser-frame__bar--title" />
            <span className="ds-browser-frame__bar" />
            <div className="ds-browser-frame__block">
              <span className="ds-browser-frame__bar" />
              <span className="ds-browser-frame__bar" />
              <span className="ds-browser-frame__bar" />
            </div>
            <span className="ds-browser-frame__bar ds-browser-frame__bar--button" />
          </div>
        ) : status === 'failed' ? (
          <div className="ds-browser-frame__error" role="alert">
            <RiErrorWarningLine aria-hidden />
            <span className="ds-browser-frame__error-title">{t.errorTitle}</span>
            {error !== undefined && <span>{error}</span>}
          </div>
        ) : (
          children
        )}
        {pointer && (
          <span className="ds-browser-frame__pointer" aria-hidden style={{ left: pointer.x, top: pointer.y }}>
            <RiCursorFill />
            <span className="ds-browser-frame__pointer-tag">{t.pointer}</span>
          </span>
        )}
      </div>
      {!paused && (
        <div className="ds-browser-frame__footer">
          {status !== 'failed' && <Spinner decorative />}
          <span className="ds-browser-frame__status">{statusText}</span>
          <Button variant={status === 'failed' ? 'ghost' : 'outline'} size="sm" leadingIcon={<RiUserLine />} onClick={onTakeOver}>
            {t.takeOver}
          </Button>
          {status === 'failed' && (
            <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={onRetry}>
              {t.retry}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
