import { RiArrowDownSLine, RiArrowUpSLine, RiCheckLine, RiCloseLine, RiCornerDownLeftLine, RiRefreshLine } from '@remixicon/react';
import { useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Kbd } from '../Kbd';
import { Spinner } from '../Spinner';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-agent-trail*); this component only renders the markup.

/** Where a step stands: done, at work, waiting for your OK, failed, or not started. */
export type AgentStepStatus = 'done' | 'running' | 'waiting' | 'failed' | 'pending';

/** A sub-step of the step at work: "Created the refund", "Waiting for the bank". */
export interface AgentSubstep {
  id?: string;
  label: ReactNode;
  /** `running` is the one going on: a blue dot and the words in the text colour. */
  status?: 'done' | 'running';
  /** A value in mono after the words: an id, a file. */
  detail?: ReactNode;
  /** How long it took, or the live time. */
  time?: ReactNode;
}

/** One step of the run. */
export interface AgentStep {
  id?: string;
  label: ReactNode;
  status: AgentStepStatus;
  /** What the step at work is doing, in blue: "Issuing". Waiting and failed steps say "Waiting for you" and "Failed". */
  activity?: ReactNode;
  /** How long it took, or the live timer of the step at work: "4s", "0:12". */
  time?: ReactNode;
  /** A step not started yet that will ask for your OK: a dashed amber ring and "Needs you". */
  needsYou?: boolean;
  /** Under a waiting step, what it will do; under a failed one, what went wrong (red). */
  description?: ReactNode;
  /** Sub-steps of the step at work. */
  substeps?: AgentSubstep[];
}

export interface AgentTrailLabels {
  steps: string;
  needsYou: string;
  waiting: string;
  failed: string;
  decline: string;
  approve: string;
  retry: string;
  skip: string;
  /** The folded row of earlier done steps. */
  earlier: (count: number) => string;
  /** The steps after the shown ones. */
  more: (count: number) => string;
  /** Done, the chevron that opens and folds the trail. */
  show: string;
  hide: string;
  /** Read out for each step's circle. */
  status: Record<AgentStepStatus, string>;
}

const defaultLabels: AgentTrailLabels = {
  steps: 'Steps',
  needsYou: 'Needs you',
  waiting: 'Waiting for you',
  failed: 'Failed',
  decline: 'Decline',
  approve: 'Approve',
  retry: 'Retry step',
  skip: 'Skip',
  earlier: (count) => `${count} earlier step${count === 1 ? '' : 's'}`,
  more: (count) => `${count} more step${count === 1 ? '' : 's'}`,
  show: 'Show steps',
  hide: 'Hide steps',
  status: { done: 'Done', running: 'Running', waiting: 'Waiting for you', failed: 'Failed', pending: 'Not started' },
};

export interface AgentTrailProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** What the run is for: "Refund Ana Silva’s order". Done, what it did: "Refunded Ana Silva’s order". */
  title: ReactNode;
  /** On the right of the title: "3 / 5", "Planning…"; done, "5 steps · 1:32". */
  meta?: ReactNode;
  /** `needs-you` and `failed` put a badge on the right instead of `meta`; `done` folds the trail into one line. */
  status?: 'working' | 'needs-you' | 'failed' | 'done';
  steps: AgentStep[];
  /** Shows only the last this many done steps; the earlier ones fold into a row that opens them. */
  foldDone?: number;
  /** Shows only this many steps after the step at work; the rest become "2 more steps". */
  foldAhead?: number;
  /** The waiting step's buttons: Decline (Esc) and its default button (Enter, ↵). */
  onDecline?: () => void;
  onApprove?: () => void;
  /** The default button's words: "Send email". Defaults to "Approve". */
  approveLabel?: ReactNode;
  /** The failed step's buttons: Retry step and Skip. */
  onRetry?: () => void;
  onSkip?: () => void;
  /** Done, open state (controlled); it starts folded. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Texts, for other languages. */
  labels?: Partial<AgentTrailLabels>;
}

type Row = { kind: 'step'; step: AgentStep; index: number } | { kind: 'earlier'; count: number } | { kind: 'more'; count: number };

/** The rows shown: earlier done steps folded into one, the steps after the shown ones into "N more steps". */
function rowsOf(steps: AgentStep[], foldDone: number | undefined, foldAhead: number | undefined, showEarlier: boolean): Row[] {
  const rows: Row[] = steps.map((step, index) => ({ kind: 'step', step, index }));
  let current = steps.findIndex((s) => s.status !== 'done');
  if (current === -1) current = steps.length;
  let tail: Row[] = [];
  if (foldAhead !== undefined && steps.length - current - 1 > foldAhead + 1) {
    const keep = current + 1 + foldAhead;
    tail = [{ kind: 'more', count: steps.length - keep }];
    rows.splice(keep);
  }
  if (!showEarlier && foldDone !== undefined && current > foldDone + 1) {
    rows.splice(0, current - foldDone, { kind: 'earlier', count: current - foldDone });
  }
  return [...rows, ...tail];
}

function StatusMark({ status, needsYou, label }: { status: AgentStepStatus; needsYou?: boolean; label: string }) {
  const kind = status === 'pending' && needsYou ? 'waiting' : status;
  return (
    <span className={`ds-agent-trail__status ds-agent-trail__status--${kind}`} role="img" aria-label={label}>
      {kind === 'done' && <RiCheckLine aria-hidden />}
      {kind === 'failed' && <RiCloseLine aria-hidden />}
      {kind === 'running' && <Spinner decorative />}
      {kind === 'waiting' && (
        <svg viewBox="0 0 16 16" aria-hidden>
          <circle cx="8" cy="8" r="7.25" />
        </svg>
      )}
    </span>
  );
}

/**
 * The steps of one agent run as a quiet trail: done steps green with their time, the step at work with its sub-steps
 * and a live timer, a step that needs you in amber with its two buttons, a failure in red with Retry step and Skip.
 */
export const AgentTrail = withRef(function AgentTrail({
  title,
  meta,
  status = 'working',
  steps,
  foldDone,
  foldAhead,
  onDecline,
  onApprove,
  approveLabel,
  onRetry,
  onSkip,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  labels: labelsProp = {},
  className,
  onKeyDown,
  ...rest
}: AgentTrailProps) {
  const id = useId();
  const labels = { ...defaultLabels, ...labelsProp, status: { ...defaultLabels.status, ...labelsProp.status } };
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [showEarlier, setShowEarlier] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const done = status === 'done';
  const open = done ? (openProp ?? ownOpen) : true;
  const toggle = () => {
    if (openProp === undefined) setOwnOpen(!open);
    onOpenChange?.(!open);
  };
  const waiting = steps.some((s) => s.status === 'waiting');

  // Esc declines and Enter approves while a step waits and focus is in the trail, except on other controls.
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !waiting) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      onDecline?.();
    } else if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button, a, input, textarea, select, [contenteditable="true"]')) {
      event.preventDefault();
      onApprove?.();
    }
  };

  const rows = rowsOf(steps, foldDone, foldAhead, showEarlier);

  const renderStep = (step: AgentStep, key: string | number) => {
    const current = step.status === 'running' || step.status === 'waiting' || step.status === 'failed';
    const activity = step.status === 'waiting' ? (step.activity ?? labels.waiting) : step.status === 'failed' ? (step.activity ?? labels.failed) : step.status === 'running' ? step.activity : undefined;
    return (
      <li key={key} className={['ds-agent-trail__step', `ds-agent-trail__step--${step.status}`, current && 'ds-agent-trail__step--current'].filter(Boolean).join(' ')}>
        <div className="ds-agent-trail__rail">
          <StatusMark status={step.status} needsYou={step.needsYou} label={step.status === 'pending' && step.needsYou ? labels.needsYou : labels.status[step.status]} />
          <span className="ds-agent-trail__connector" aria-hidden />
        </div>
        <div className="ds-agent-trail__body">
          <div className="ds-agent-trail__row">
            <span className="ds-agent-trail__label">{step.label}</span>
            {activity !== undefined && <span className="ds-agent-trail__activity">{activity}</span>}
            {step.status === 'pending' && step.needsYou && (
              <Badge variant="tint" color="amber">
                {labels.needsYou}
              </Badge>
            )}
            {step.time !== undefined && <span className="ds-agent-trail__time">{step.time}</span>}
          </div>
          {step.substeps && step.substeps.length > 0 && (
            <ul className="ds-agent-trail__substeps">
              {step.substeps.map((sub, i) => (
                <li key={sub.id ?? i} className={['ds-agent-trail__substep', sub.status === 'running' && 'ds-agent-trail__substep--running'].filter(Boolean).join(' ')}>
                  <span className="ds-agent-trail__dot" aria-hidden />
                  <span className="ds-agent-trail__label">{sub.label}</span>
                  {sub.detail !== undefined && <code className="ds-agent-trail__detail">{sub.detail}</code>}
                  {sub.time !== undefined && <span className="ds-agent-trail__time">{sub.time}</span>}
                </li>
              ))}
            </ul>
          )}
          {step.description !== undefined && <p className="ds-agent-trail__description">{step.description}</p>}
          {step.status === 'waiting' && (
            <div className="ds-agent-trail__actions">
              <Button variant="outline" size="sm" trailingIcon={<Kbd size="sm">Esc</Kbd>} aria-keyshortcuts="Escape" onClick={onDecline}>
                {labels.decline}
              </Button>
              <Button size="sm" trailingIcon={<Kbd size="sm" variant="inverted" icon={<RiCornerDownLeftLine />} label="Enter" />} aria-keyshortcuts="Enter" onClick={onApprove}>
                {approveLabel ?? labels.approve}
              </Button>
            </div>
          )}
          {step.status === 'failed' && (
            <div className="ds-agent-trail__actions">
              <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={onRetry}>
                {labels.retry}
              </Button>
              <Button variant="ghost" size="sm" onClick={onSkip}>
                {labels.skip}
              </Button>
            </div>
          )}
        </div>
      </li>
    );
  };

  return (
    <section
      {...rest}
      aria-labelledby={`${id}-title`}
      tabIndex={waiting ? -1 : undefined}
      onKeyDown={handleKeyDown}
      className={['ds-agent-trail', done && 'ds-agent-trail--done', done && open && 'ds-agent-trail--open', className].filter(Boolean).join(' ')}
    >
      {done ? (
        <div className="ds-agent-trail__summary">
          <StatusMark status="done" label={labels.status.done} />
          <h3 className="ds-agent-trail__title" id={`${id}-title`}>
            {title}
          </h3>
          {meta !== undefined && <span className="ds-agent-trail__meta">{meta}</span>}
          <Button
            variant="ghost"
            size="xs"
            icon={open ? <RiArrowUpSLine /> : <RiArrowDownSLine />}
            aria-label={open ? labels.hide : labels.show}
            aria-expanded={open}
            aria-controls={`${id}-steps`}
            onClick={toggle}
          />
        </div>
      ) : (
        <header className="ds-agent-trail__header">
          <h3 className="ds-agent-trail__title" id={`${id}-title`}>
            {title}
          </h3>
          {status === 'needs-you' ? (
            <Badge variant="tint" color="amber">
              {labels.needsYou}
            </Badge>
          ) : status === 'failed' ? (
            <Badge variant="tint" color="red">
              {labels.failed}
            </Badge>
          ) : (
            meta !== undefined && <span className="ds-agent-trail__meta">{meta}</span>
          )}
        </header>
      )}
      <ol ref={list} className="ds-agent-trail__steps" id={`${id}-steps`} aria-label={labels.steps} tabIndex={-1} hidden={!open}>
        {rows.map((row) =>
          row.kind === 'step' ? (
            renderStep(row.step, row.step.id ?? row.index)
          ) : (
            <li key={row.kind} className={`ds-agent-trail__step ds-agent-trail__step--${row.kind === 'earlier' ? 'done' : 'pending'} ds-agent-trail__step--${row.kind}`}>
              <div className="ds-agent-trail__rail">
                <StatusMark status={row.kind === 'earlier' ? 'done' : 'pending'} label={labels.status[row.kind === 'earlier' ? 'done' : 'pending']} />
                <span className="ds-agent-trail__connector" aria-hidden />
              </div>
              <div className="ds-agent-trail__body">
                {row.kind === 'earlier' ? (
                  <button
                    type="button"
                    className="ds-agent-trail__fold"
                    aria-expanded={false}
                    onClick={() => {
                      setShowEarlier(true);
                      // The row goes away with the steps it held: focus stays in the trail.
                      requestAnimationFrame(() => list.current?.focus());
                    }}
                  >
                    {labels.earlier(row.count)}
                    <RiArrowDownSLine aria-hidden />
                  </button>
                ) : (
                  <div className="ds-agent-trail__row">
                    <span className="ds-agent-trail__label">{labels.more(row.count)}</span>
                  </div>
                )}
              </div>
            </li>
          ),
        )}
      </ol>
    </section>
  );
});
