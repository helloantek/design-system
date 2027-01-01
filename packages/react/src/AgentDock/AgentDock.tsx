import { agentDockOrder, agentDockRings, agentDockSummary, livePillProgress, progressRing, type AgentDockStatus, type LivePillState, type LivePillStepState } from '@helloantek/ds-core';
import {
  RiArrowDownSLine,
  RiArrowGoBackLine,
  RiArrowUpSLine,
  RiCheckLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiProgress1Line,
  RiProgress2Line,
  RiProgress3Line,
  RiProgress4Line,
  RiProgress5Line,
  RiProgress6Line,
  RiProgress7Line,
  RiProgress8Line,
  RiRefreshLine,
  RiStopLine,
} from '@remixicon/react';
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-agent-dock*, ds-live-pill*); these components render background
// agents. Running the agents is yours: pass where each one is as it changes.

export type { AgentDockStatus, LivePillState, LivePillStepState };

const RINGS = [RiProgress1Line, RiProgress2Line, RiProgress3Line, RiProgress4Line, RiProgress5Line, RiProgress6Line, RiProgress7Line, RiProgress8Line];

/** A ring of eighths for how far an agent got (Remix progress-1 … progress-8). */
function Ring({ progress }: { progress: number }) {
  const Icon = RINGS[progressRing(progress) - 1];
  return <Icon aria-hidden />;
}

/** The dashed amber ring of an agent that waits for you. */
const Waiting = () => (
  <svg className="ds-agent-dock__waiting" viewBox="0 0 16 16" fill="none" aria-hidden>
    <circle cx="8" cy="8" r="7.25" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
  </svg>
);

export interface AgentDockAgent {
  id: string;
  name: ReactNode;
  status: AgentDockStatus;
  /** What it does now ("Reading 21 of 34 sources"), what it asks while it waits, or what it ended with. */
  step: ReactNode;
  /** 0–1, while it runs: its ring and percentage. */
  progress?: number;
  /** When it last changed ("now", "2 min ago"); shown unless it runs. */
  time?: ReactNode;
  /** The step just changed: it shimmers on a blue tint. */
  shimmer?: boolean;
}

export interface AgentDockLabels {
  title: string;
  clearDone: string;
  collapse: string;
  needsYou: string;
  approve: string;
  deny: string;
  open: string;
  retry: string;
}

const DOCK_LABELS: AgentDockLabels = {
  title: 'Background agents',
  clearDone: 'Clear done',
  collapse: 'Collapse',
  needsYou: 'Needs you',
  approve: 'Approve',
  deny: 'Deny',
  open: 'Open',
  retry: 'Retry',
};

export interface AgentDockProps {
  agents: AgentDockAgent[];
  /** Whether the list shows (default: folded to the pill). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onApprove?: (id: string) => void;
  onDeny?: (id: string) => void;
  onOpen?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Clear done: removes the finished rows (shown when there is one). */
  onClearDone?: () => void;
  labels?: Partial<AgentDockLabels>;
  className?: string;
}

/**
 * Figma pattern "Agent Dock": background agents gathered in a corner. Folded, a pill with a ring per agent that needs
 * you or runs and a count; open, a card with a row per agent, what needs you first: its step, Approve and Deny for its
 * question, Open once done, Retry once failed, and Clear done. Escape folds it and gives focus back to the pill.
 */
export function AgentDock({ agents, open: openProp, defaultOpen = false, onOpenChange, onApprove, onDeny, onOpen, onRetry, onClearDone, labels, className }: AgentDockProps) {
  const t = { ...DOCK_LABELS, ...labels };
  const id = useId();
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const summary = agentDockSummary(agents);
  const rows = agentDockOrder(agents);
  const pillRef = useRef<HTMLButtonElement>(null);
  const collapseRef = useRef<HTMLButtonElement>(null);
  const moved = useRef<'open' | 'fold' | null>(null);

  // Opening moves focus to Collapse; folding (Escape or Collapse) gives it back to the pill.
  useEffect(() => {
    if (moved.current === 'open') collapseRef.current?.focus();
    if (moved.current === 'fold') pillRef.current?.focus();
    moved.current = null;
  }, [open]);

  const toggle = (next: boolean) => {
    moved.current = next ? 'open' : 'fold';
    setOpen(next);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      toggle(false);
    }
  };

  return (
    <div className={['ds-agent-dock', open ? 'ds-agent-dock--open' : 'ds-agent-dock--folded', className].filter(Boolean).join(' ')} onKeyDown={onKeyDown}>
      {open ? (
        <section className="ds-agent-dock__panel" aria-labelledby={`${id}-title`}>
          <div className="ds-agent-dock__header">
            <h3 id={`${id}-title`} className="ds-agent-dock__title">
              {t.title}
            </h3>
            {onClearDone && summary.done + summary.failed > 0 && (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => {
                  // The button goes with the finished rows: focus stays in the dock, on Collapse.
                  onClearDone();
                  collapseRef.current?.focus();
                }}
              >
                {t.clearDone}
              </Button>
            )}
            <Button ref={collapseRef} variant="ghost" size="xs" icon={<RiArrowDownSLine />} aria-label={t.collapse} aria-expanded onClick={() => toggle(false)} />
          </div>
          <ul className="ds-agent-dock__agents">
            {rows.map((agent) => (
              <li key={agent.id} className={`ds-agent-dock__agent ds-agent-dock__agent--${agent.status}`}>
                <span className="ds-agent-dock__status">
                  {agent.status === 'waiting' ? (
                    <Waiting />
                  ) : agent.status === 'running' ? (
                    <Ring progress={agent.progress ?? 0} />
                  ) : agent.status === 'done' ? (
                    <span className="ds-agent-dock__done" aria-hidden>
                      <RiCheckLine />
                    </span>
                  ) : (
                    <span className="ds-agent-dock__failed" aria-hidden>
                      <RiCloseLine />
                    </span>
                  )}
                </span>
                <div className="ds-agent-dock__text">
                  <div className="ds-agent-dock__top">
                    <span className="ds-agent-dock__name">{agent.name}</span>
                    {agent.status === 'waiting' && (
                      <Badge variant="tint" color="amber">
                        {t.needsYou}
                      </Badge>
                    )}
                    <span className="ds-agent-dock__meta">{agent.status === 'running' ? `${Math.round((agent.progress ?? 0) * 100)}%` : agent.time}</span>
                  </div>
                  <p className={['ds-agent-dock__step', agent.shimmer && 'ds-agent-dock__step--shimmer'].filter(Boolean).join(' ')}>{agent.step}</p>
                  {agent.status === 'waiting' && (onApprove || onDeny) && (
                    <div className="ds-agent-dock__actions">
                      {onApprove && (
                        <Button size="xs" onClick={() => onApprove(agent.id)}>
                          {t.approve}
                        </Button>
                      )}
                      {onDeny && (
                        <Button variant="outline" size="xs" onClick={() => onDeny(agent.id)}>
                          {t.deny}
                        </Button>
                      )}
                    </div>
                  )}
                  {agent.status === 'done' && onOpen && (
                    <div className="ds-agent-dock__actions">
                      <Button variant="outline" size="xs" trailingIcon={<RiExternalLinkLine />} onClick={() => onOpen(agent.id)}>
                        {t.open}
                      </Button>
                    </div>
                  )}
                  {agent.status === 'failed' && onRetry && (
                    <div className="ds-agent-dock__actions">
                      <Button variant="outline" size="xs" leadingIcon={<RiRefreshLine />} onClick={() => onRetry(agent.id)}>
                        {t.retry}
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <button ref={pillRef} type="button" className="ds-agent-dock__pill" aria-expanded={false} aria-label={`${t.title}: ${summary.label}`} onClick={() => toggle(true)}>
          <span className="ds-agent-dock__rings" aria-hidden>
            {agentDockRings(agents).map((agent) => (
              <span key={agent.id} className="ds-agent-dock__ring">
                {agent.status === 'waiting' ? <Waiting /> : <Ring progress={agent.progress ?? 0} />}
              </span>
            ))}
          </span>
          {summary.lead && <span className="ds-agent-dock__count">{summary.lead}</span>}
          {summary.needs && <span className="ds-agent-dock__needs">{summary.lead ? `· ${summary.needs}` : summary.needs}</span>}
          <RiArrowUpSLine aria-hidden />
        </button>
      )}
      <span className="ds-agent-dock__live" role="status">
        {summary.needs ?? ''}
      </span>
    </div>
  );
}

export interface LivePillLabels {
  stop: string;
  hide: string;
  openRun: string;
  undo: string;
  /** "Step 2 of 3". */
  step: (step: number, count: number) => string;
  /** The progress bar's text: "2 of 3". */
  progress: (step: number, count: number) => string;
  /** Each step's hidden status word. */
  states: Record<LivePillStepState, string>;
}

const PILL_LABELS: LivePillLabels = {
  stop: 'Stop',
  hide: 'Hide',
  openRun: 'Open run',
  undo: 'Undo',
  step: (s, n) => `Step ${s} of ${n}`,
  progress: (s, n) => `${s} of ${n}`,
  states: { done: 'Done', running: 'Running', upcoming: 'Upcoming' },
};

export interface LivePillProps {
  /** Who works: "Front Desk". */
  agent: ReactNode;
  /** What it does: "Moving 3 visits" (it gives way first in a tight slot). */
  activity?: ReactNode;
  /** The pill's glyph. */
  icon?: ReactNode;
  /** The card's heading: "Move Thursday's visits to Friday". */
  task: ReactNode;
  /** The run's steps. */
  steps: ReactNode[];
  /** The step it works on (0-based; the ones before it are done). */
  current?: number;
  /** "Front Desk · started 10:42". */
  started?: ReactNode;
  state?: LivePillState;
  /** Once it ends: "3 visits moved", "Stopped after 1 of 3". */
  result?: ReactNode;
  /** Whether the card shows. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onStop?: () => void;
  onOpen?: () => void;
  onUndo?: () => void;
  labels?: Partial<LivePillLabels>;
  className?: string;
}

/**
 * Figma pattern "Agent Dock", Live Pill: one agent's run in an app header, a dark pill with the agent, what it does and
 * how far it got. It opens a card with the steps, a progress bar, Stop, Hide and Open run (Escape, Hide or a press
 * outside closes it); when the run ends the pill shows the result, with Undo.
 */
export function LivePill({ agent, activity, icon, task, steps, current = 0, started, state = 'running', result, expanded: expandedProp, defaultExpanded = false, onExpandedChange, onStop, onOpen, onUndo, labels, className }: LivePillProps) {
  const t = { ...PILL_LABELS, ...labels };
  const id = useId();
  const [expandedState, setExpanded] = useControlled(expandedProp, defaultExpanded, onExpandedChange);
  const running = state === 'running';
  const expanded = running && expandedState;
  const progress = livePillProgress(steps.length, current, state);
  const rootRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const wasRunning = useRef(running);

  // The card closes when the run ends; if focus was in it, it moves to Undo.
  useEffect(() => {
    if (wasRunning.current && !running) {
      // The card has gone by now: focus on the page's body means it was in the card.
      const inside = rootRef.current?.contains(document.activeElement) || (expandedState && document.activeElement === document.body);
      if (expandedState) setExpanded(false);
      if (inside) undoRef.current?.focus();
    }
    wasRunning.current = running;
  }, [running, expandedState, setExpanded]);

  // A press outside closes the card.
  useEffect(() => {
    if (!expanded) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setExpanded(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [expanded, setExpanded]);

  const close = () => {
    const inside = rootRef.current?.contains(document.activeElement);
    setExpanded(false);
    if (inside) pillRef.current?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && expanded) {
      event.stopPropagation();
      close();
    }
  };
  const stepText = t.step(progress.step, progress.count);

  return (
    <div ref={rootRef} className={['ds-live-pill', `ds-live-pill--${state}`, expanded && 'ds-live-pill--open', className].filter(Boolean).join(' ')} onKeyDown={onKeyDown}>
      {running ? (
        <button ref={pillRef} type="button" className="ds-live-pill__pill" aria-expanded={expanded} aria-controls={`${id}-card`} onClick={() => setExpanded(!expanded)}>
          <span className="ds-live-pill__icon" aria-hidden>
            {icon}
          </span>
          <span className="ds-live-pill__text">
            <span className="ds-live-pill__top">
              <span className="ds-live-pill__agent">{agent}</span>
              {activity !== undefined && <span className="ds-live-pill__activity">{activity}</span>}
            </span>
            <span className="ds-live-pill__step">
              <span className="ds-live-pill__track" aria-hidden>
                <span className="ds-live-pill__fill" style={{ width: `${progress.share * 100}%` }} />
              </span>
              <span>{stepText}</span>
            </span>
          </span>
          {expanded ? <RiArrowUpSLine aria-hidden /> : <RiArrowDownSLine aria-hidden />}
        </button>
      ) : (
        <div className="ds-live-pill__pill">
          <span className="ds-live-pill__icon" aria-hidden>
            {state === 'done' ? <RiCheckLine /> : <RiStopLine />}
          </span>
          <span className="ds-live-pill__text">
            <span className="ds-live-pill__top">
              <span className="ds-live-pill__agent">{result}</span>
            </span>
          </span>
          {onUndo && (
            <Button ref={undoRef} variant="outline" leadingIcon={<RiArrowGoBackLine />} onClick={onUndo}>
              {t.undo}
            </Button>
          )}
        </div>
      )}
      {expanded && (
        <section id={`${id}-card`} className="ds-live-pill__card" aria-labelledby={`${id}-task`}>
          <div className="ds-live-pill__header">
            <div className="ds-live-pill__name">
              <span id={`${id}-task`} className="ds-live-pill__task">
                {task}
              </span>
              {started !== undefined && <span className="ds-live-pill__started">{started}</span>}
            </div>
            {onStop && (
              <Button variant="outline" size="xs" leadingIcon={<RiStopLine />} onClick={onStop}>
                {t.stop}
              </Button>
            )}
          </div>
          <ol className="ds-live-pill__steps">
            {steps.map((step, i) => (
              <li key={i} className={`ds-live-pill__card-step ds-live-pill__card-step--${progress.states[i]}`}>
                {progress.states[i] === 'done' ? (
                  <span className="ds-live-pill__done" aria-hidden>
                    <RiCheckLine />
                  </span>
                ) : progress.states[i] === 'running' ? (
                  <Spinner size="lg" decorative />
                ) : (
                  <span className="ds-live-pill__upcoming" aria-hidden />
                )}
                <span>
                  <span className="ds-live-pill__live">{t.states[progress.states[i]]}: </span>
                  {step}
                </span>
              </li>
            ))}
          </ol>
          <div className="ds-live-pill__progress" role="progressbar" aria-label={typeof task === 'string' ? task : undefined} aria-valuemin={0} aria-valuemax={progress.count} aria-valuenow={progress.step} aria-valuetext={stepText}>
            <span className="ds-live-pill__bar">
              <span className="ds-live-pill__bar-fill" style={{ width: `${progress.share * 100}%` }} />
            </span>
            <span>{t.progress(progress.step, progress.count)}</span>
          </div>
          <div className="ds-live-pill__footer">
            <Button variant="ghost" size="sm" onClick={close}>
              {t.hide}
            </Button>
            {onOpen && (
              <Button variant="outline" size="sm" trailingIcon={<RiExternalLinkLine />} onClick={onOpen}>
                {t.openRun}
              </Button>
            )}
          </div>
        </section>
      )}
      <span className="ds-live-pill__live" role="status">
        {running ? (
          <>
            {stepText}: {steps[progress.step - 1]}
          </>
        ) : (
          result
        )}
      </span>
    </div>
  );
}
