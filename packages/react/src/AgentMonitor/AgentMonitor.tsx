import { RiArrowDownSLine, RiArrowRightSLine, RiCheckLine, RiCloseLine, RiCornerDownLeftLine, RiErrorWarningLine, RiPauseLine, RiPlayLine, RiRefreshLine, RiRobotLine } from '@remixicon/react';
import { useId, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Badge, type BadgeColor } from '../Badge';
import { Button } from '../Button';
import { Kbd } from '../Kbd';
import { Popover } from '../Popover';
import { Spinner } from '../Spinner';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-agent-monitor*); this component only renders the markup.

/** Where the agent stands. */
export type AgentMonitorStatus = 'running' | 'needs-you' | 'paused' | 'finished' | 'failed';

/** A finished step: the tool it used, what it did, how long it took; a click opens its details. */
export interface AgentMonitorStep {
  id?: string;
  label: ReactNode;
  /** The tool's name, the title of the details: "GitHub". */
  tool?: string;
  /** The tool's 16 px logo, in `currentColor`. */
  icon?: ReactNode;
  /** How long it took: "1.9s". */
  time?: ReactNode;
  /** The same in seconds, for its length on the time strip. */
  seconds?: number;
  /** In the details: what it did. */
  description?: ReactNode;
  /** In the details, in mono: the value it worked on. */
  detail?: ReactNode;
}

/** What the well shows: the step it is on and its clock; paused, where it stopped; finished, the outcome; failed, why. */
export interface AgentMonitorNow {
  label: ReactNode;
  /** The tool's logo while it runs (the tile shows pause, check or warning in the other states). */
  icon?: ReactNode;
  /** "0:42"; paused, how long it has waited. */
  clock?: ReactNode;
  /** How long the step has run, for the current segment of the time strip. */
  seconds?: number;
}

/** What it asks your OK for: "Ready to publish v4.2.0" and the exact command. */
export interface AgentMonitorAsk {
  title: ReactNode;
  icon?: ReactNode;
  command: ReactNode;
}

export interface AgentMonitorLabels {
  status: Record<AgentMonitorStatus, string>;
  steps: string;
  fold: string;
  unfold: string;
  decline: string;
  allow: string;
  pause: string;
  resume: string;
  cancel: string;
  retry: string;
  runAgain: string;
  log: string;
}

const defaultLabels: AgentMonitorLabels = {
  status: { running: 'Running', 'needs-you': 'Needs you', paused: 'Paused', finished: 'Finished', failed: 'Failed' },
  steps: 'Finished steps',
  fold: 'Fold',
  unfold: 'Unfold',
  decline: 'Decline',
  allow: 'Allow',
  pause: 'Pause',
  resume: 'Resume',
  cancel: 'Cancel',
  retry: 'Retry',
  runAgain: 'Run again',
  log: 'Log',
};

const BADGE: Record<AgentMonitorStatus, BadgeColor> = { running: 'blue', 'needs-you': 'amber', paused: 'neutral', finished: 'green', failed: 'red' };

export interface AgentMonitorProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** The agent: "Release agent". */
  name: ReactNode;
  /** Under the name: the model and where it works, "Sonnet · design-system". */
  description?: ReactNode;
  /** The agent's 16 px icon; a robot by default. */
  icon?: ReactNode;
  /** The bill so far: "$0.04". */
  cost?: ReactNode;
  status?: AgentMonitorStatus;
  /** The well (and the folded bar). */
  now?: AgentMonitorNow;
  /** Needs you: what it asks for, in place of the well. Esc or Decline declines, Enter or Allow allows. */
  ask?: AgentMonitorAsk;
  onDecline?: () => void;
  onAllow?: () => void;
  /** Allow's words: "Publish". */
  allowLabel?: ReactNode;
  /** The finished steps, in the order they ran; the time strip shows them all, the list the last `shownSteps`. */
  steps?: AgentMonitorStep[];
  /** Default 3. */
  shownSteps?: number;
  /** The step (index in `steps`) whose details start open. */
  defaultOpenStep?: number;
  /** How far it is: "4 / 6". */
  progress?: ReactNode;
  /** The footer: Pause and Cancel while it runs, Cancel when it needs you, Resume and Cancel paused, Run again finished, Retry failed. */
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onRunAgain?: () => void;
  onRetry?: () => void;
  onLog?: () => void;
  /** Open (the card) or folded (one bar); controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<AgentMonitorLabels>;
}

function StatusIcon({ status, icon }: { status: AgentMonitorStatus; icon?: ReactNode }) {
  if (status === 'paused') return <RiPauseLine aria-hidden />;
  if (status === 'finished') return <RiCheckLine aria-hidden />;
  if (status === 'failed' || status === 'needs-you') return <RiErrorWarningLine aria-hidden />;
  return <>{icon}</>;
}

/**
 * One agent at work, as a compact card: who it is, the bill so far and its status; the step it is on and its clock;
 * where the time went; the last finished steps, each opening its details; the controls and the log.
 */
export const AgentMonitor = withRef(function AgentMonitor({
  name,
  description,
  icon,
  cost,
  status = 'running',
  now,
  ask,
  onDecline,
  onAllow,
  allowLabel,
  steps = [],
  shownSteps = 3,
  defaultOpenStep,
  progress,
  onPause,
  onResume,
  onCancel,
  onRunAgain,
  onRetry,
  onLog,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  labels: labelsProp = {},
  className,
  onKeyDown,
  ...rest
}: AgentMonitorProps) {
  const id = useId();
  const labels = { ...defaultLabels, ...labelsProp, status: { ...defaultLabels.status, ...labelsProp.status } };
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openProp ?? ownOpen;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  };
  const [selected, setSelected] = useState<number | null>(defaultOpenStep ?? null);
  const asking = status === 'needs-you' && ask !== undefined;
  const first = Math.max(0, steps.length - shownSteps);

  // Esc declines and Enter allows while it asks and focus is in the card, except on other controls.
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !asking || !open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      onDecline?.();
    } else if (event.key === 'Enter' && !(event.target as HTMLElement).closest('button, a, input, textarea, select, [contenteditable="true"]')) {
      event.preventDefault();
      onAllow?.();
    }
  };

  const grow = (seconds: number | undefined) => ({ '--grow': Math.sqrt(Math.max(seconds ?? 1, 0.01)).toFixed(2) }) as CSSProperties;
  const tools = [...new Map(steps.filter((s) => s.tool !== undefined && s.icon !== undefined).map((s) => [s.tool, s.icon])).entries()];
  const badge = (
    <Badge variant="tint" color={BADGE[status]}>
      {labels.status[status]}
    </Badge>
  );

  return (
    <section
      {...rest}
      aria-labelledby={`${id}-name`}
      tabIndex={asking ? -1 : undefined}
      className={['ds-agent-monitor', `ds-agent-monitor--${status}`, !open && 'ds-agent-monitor--folded', className].filter(Boolean).join(' ')}
      onKeyDown={handleKeyDown}
    >
      {open ? (
        <>
          <header className="ds-agent-monitor__header">
            <span className="ds-agent-monitor__avatar" aria-hidden="true">
              {icon ?? <RiRobotLine />}
            </span>
            <div className="ds-agent-monitor__agent">
              <h3 id={`${id}-name`} className="ds-agent-monitor__name">
                {name}
              </h3>
              {description !== undefined && <p className="ds-agent-monitor__model">{description}</p>}
            </div>
            {cost !== undefined && <span className="ds-agent-monitor__cost">{cost}</span>}
            {badge}
            <Button variant="ghost" size="xs" icon={<RiArrowDownSLine />} aria-label={labels.fold} aria-expanded={true} onClick={() => setOpen(false)} />
          </header>
          <div className="ds-agent-monitor__body">
            {asking ? (
              <div className="ds-agent-monitor__ask" role="group" aria-labelledby={`${id}-ask`}>
                <p id={`${id}-ask`} className="ds-agent-monitor__ask-title">
                  {ask.icon !== undefined && <span className="ds-agent-monitor__logo" aria-hidden="true">{ask.icon}</span>}
                  {ask.title}
                </p>
                <code className="ds-agent-monitor__command">{ask.command}</code>
                <div className="ds-agent-monitor__actions">
                  <Button variant="outline" size="sm" trailingIcon={<Kbd size="sm">Esc</Kbd>} aria-keyshortcuts="Escape" onClick={onDecline}>
                    {labels.decline}
                  </Button>
                  <Button size="sm" trailingIcon={<Kbd size="sm" variant="inverted" icon={<RiCornerDownLeftLine />} label="Enter" />} aria-keyshortcuts="Enter" onClick={onAllow}>
                    {allowLabel ?? labels.allow}
                  </Button>
                </div>
              </div>
            ) : (
              now !== undefined && (
                <div className="ds-agent-monitor__well" role="status">
                  <span className="ds-agent-monitor__tile" aria-hidden="true">
                    <StatusIcon status={status} icon={now.icon} />
                  </span>
                  <span className="ds-agent-monitor__now">{now.label}</span>
                  {now.clock !== undefined && <span className="ds-agent-monitor__clock">{now.clock}</span>}
                </div>
              )
            )}
            <div className="ds-agent-monitor__strip" aria-hidden="true">
              {steps.map((step, index) => (
                <span
                  key={step.id ?? index}
                  className={['ds-agent-monitor__segment', selected === index && 'ds-agent-monitor__segment--selected'].filter(Boolean).join(' ')}
                  style={grow(step.seconds)}
                  onClick={index >= first ? () => setSelected(index) : undefined}
                />
              ))}
              {status !== 'finished' && <span className="ds-agent-monitor__segment ds-agent-monitor__segment--current" style={grow(now?.seconds)} />}
            </div>
            {steps.length > 0 && (
              <ul className="ds-agent-monitor__steps" aria-label={labels.steps}>
                {steps.slice(first).map((step, i) => {
                  const index = first + i;
                  return (
                    <li key={step.id ?? index}>
                      <Popover
                        className="ds-agent-monitor__details"
                        aria-label={step.tool ?? (typeof step.label === 'string' ? step.label : undefined)}
                        open={selected === index}
                        onOpenChange={(next) => setSelected(next ? index : null)}
                        trigger={
                          <button type="button" className="ds-agent-monitor__step">
                            {step.icon !== undefined && (
                              <span className="ds-agent-monitor__logo" aria-hidden="true">
                                {step.icon}
                              </span>
                            )}
                            <span className="ds-agent-monitor__label">{step.label}</span>
                            {step.time !== undefined && <span className="ds-agent-monitor__time">{step.time}</span>}
                          </button>
                        }
                      >
                        <div className="ds-agent-monitor__tool">
                          {step.icon !== undefined && (
                            <span className="ds-agent-monitor__logo" aria-hidden="true">
                              {step.icon}
                            </span>
                          )}
                          <span className="ds-agent-monitor__tool-name">{step.tool ?? step.label}</span>
                          {step.time !== undefined && <span className="ds-agent-monitor__time">{step.time}</span>}
                        </div>
                        {step.description !== undefined && <p className="ds-agent-monitor__description">{step.description}</p>}
                        {step.detail !== undefined && <code className="ds-agent-monitor__detail">{step.detail}</code>}
                      </Popover>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <footer className="ds-agent-monitor__footer">
            {status === 'running' && (
              <Button variant="ghost" size="xs" leadingIcon={<RiPauseLine />} onClick={onPause}>
                {labels.pause}
              </Button>
            )}
            {status === 'paused' && (
              <Button variant="ghost" size="xs" leadingIcon={<RiPlayLine />} onClick={onResume}>
                {labels.resume}
              </Button>
            )}
            {(status === 'running' || status === 'needs-you' || status === 'paused') && (
              <Button variant="ghost" size="xs" leadingIcon={<RiCloseLine />} onClick={onCancel}>
                {labels.cancel}
              </Button>
            )}
            {status === 'finished' && (
              <Button variant="ghost" size="xs" leadingIcon={<RiRefreshLine />} onClick={onRunAgain}>
                {labels.runAgain}
              </Button>
            )}
            {status === 'failed' && (
              <Button variant="ghost" size="xs" leadingIcon={<RiRefreshLine />} onClick={onRetry}>
                {labels.retry}
              </Button>
            )}
            {progress !== undefined && <span className="ds-agent-monitor__progress">{progress}</span>}
            <Button variant="ghost" size="xs" trailingIcon={<RiArrowRightSLine />} className="ds-agent-monitor__log" onClick={onLog}>
              {labels.log}
            </Button>
          </footer>
        </>
      ) : (
        <div className="ds-agent-monitor__bar">
          <h3 id={`${id}-name`} className="ds-agent-monitor__hidden">
            {name}
          </h3>
          {status === 'running' ? (
            <Spinner size="sm" decorative />
          ) : (
            <span className="ds-agent-monitor__mark" aria-hidden="true">
              <StatusIcon status={status} />
            </span>
          )}
          <span className="ds-agent-monitor__now">{asking ? ask.title : now?.label}</span>
          {status !== 'running' && <span className="ds-agent-monitor__hidden">{labels.status[status]}</span>}
          {tools.length > 0 && (
            <span className="ds-agent-monitor__tools" aria-hidden="true">
              {tools.map(([tool, toolIcon]) => (
                <span key={tool} className="ds-agent-monitor__logo">
                  {toolIcon}
                </span>
              ))}
            </span>
          )}
          {now?.clock !== undefined && <span className="ds-agent-monitor__clock">{now.clock}</span>}
          {cost !== undefined && <span className="ds-agent-monitor__cost">{cost}</span>}
          <Button variant="ghost" size="xs" icon={<RiArrowDownSLine />} aria-label={labels.unfold} aria-expanded={false} onClick={() => setOpen(true)} />
        </div>
      )}
    </section>
  );
});
