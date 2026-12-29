import { RiCheckLine, RiCloseLine, RiCornerDownLeftLine, RiPauseLine, RiPlayLine, RiQuestionAnswerLine, RiRobotLine } from '@remixicon/react';
import { useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Kbd, KbdGroup } from '../Kbd';
import { Spinner } from '../Spinner';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-agent-steering*); this component only renders the markup.

/** Where the run stands: at work, replanning after an interrupt, paused, or done. */
export type AgentSteeringStatus = 'running' | 'replanning' | 'paused' | 'done';

/** Where a step stands: done, at work, paused, stopped by an interrupt, or not started. */
export type AgentSteeringStepStatus = 'done' | 'running' | 'paused' | 'stopped' | 'pending';

/** One step of the run. */
export interface AgentSteeringStep {
  id: string;
  label: ReactNode;
  status: AgentSteeringStepStatus;
  /** What the step is doing, or why it is not: "Drafting", "Paused", "Stopped". */
  activity?: ReactNode;
  /** How long it took, or the live timer: "6s", "0:41". */
  time?: ReactNode;
  /** A line under the title: "Your note, sent as an interrupt". */
  description?: ReactNode;
  /**
   * A note of yours this step took in: `picked-up` while it works on it ("Your note: …", Picked up), `used` once it is
   * done ("With your note: …", in blue).
   */
  note?: { text: ReactNode; state: 'picked-up' | 'used' };
}

/** A note queued for the next step. */
export interface AgentSteeringNote {
  id: string;
  text: ReactNode;
}

export interface AgentSteeringLabels {
  steps: string;
  pause: string;
  resume: string;
  done: string;
  /** The field's name and its placeholders, while it works and paused. */
  field: string;
  placeholder: string;
  pausedPlaceholder: string;
  interrupt: string;
  queue: string;
  /** A queued note: its heading, Now and Remove. */
  joins: string;
  now: string;
  remove: string;
  pickedUp: string;
  yourNote: string;
  withNote: string;
  /** Read out for each step's mark. */
  status: Record<AgentSteeringStepStatus, string>;
  /** The run's status when `statusText` is not given. */
  runStatus: Record<Exclude<AgentSteeringStatus, 'done'>, string>;
}

const defaultLabels: AgentSteeringLabels = {
  steps: 'Steps',
  pause: 'Pause',
  resume: 'Resume',
  done: 'Done',
  field: 'Note for the agent',
  placeholder: 'Add a note for the agent…',
  pausedPlaceholder: 'Notes wait until you resume',
  interrupt: 'Interrupt now',
  queue: 'Queue for next step',
  joins: 'Joins the next step',
  now: 'Now',
  remove: 'Remove note',
  pickedUp: 'Picked up',
  yourNote: 'Your note:',
  withNote: 'With your note:',
  status: { done: 'Done', running: 'Running', paused: 'Paused', stopped: 'Stopped', pending: 'Not started' },
  runStatus: { running: 'Running', replanning: 'Replanning', paused: 'Paused' },
};

export interface AgentSteeringProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** What the agent works on: "Update the pricing page". */
  title: ReactNode;
  /** Under it: the model and where it is, "Sonnet · step 2 of 5"; done, "Sonnet · 5 steps · 4:12". */
  meta?: ReactNode;
  status?: AgentSteeringStatus;
  /** The status in words, with the clock: "Running · 1:24". Defaults to the status's name. */
  statusText?: ReactNode;
  steps: AgentSteeringStep[];
  /** Notes waiting for the next step; they show under the first step not started yet. */
  queued?: AgentSteeringNote[];
  /** The note being written (controlled), or where it starts. */
  note?: string;
  defaultNote?: string;
  onNoteChange?: (note: string) => void;
  /** Queue for next step (Enter) and Interrupt now (Ctrl+Enter or ⌘+Enter), with the note; the field then empties. */
  onQueue?: (note: string) => void;
  onInterrupt?: (note: string) => void;
  /** A queued note's Now (send it as an interrupt) and Remove. */
  onSendNow?: (id: string) => void;
  onRemove?: (id: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  /** Done: an Outline button in the header, "Open pull request". */
  doneAction?: ReactNode;
  onDoneAction?: () => void;
  /** Texts, for other languages. */
  labels?: Partial<AgentSteeringLabels>;
}

function Mark({ status, label }: { status: AgentSteeringStepStatus; label: string }) {
  return (
    <span className={`ds-agent-steering__mark ds-agent-steering__mark--${status}`} role="img" aria-label={label}>
      {status === 'done' && <RiCheckLine aria-hidden />}
      {(status === 'paused' || status === 'stopped') && <RiPauseLine aria-hidden />}
      {status === 'running' && <Spinner decorative />}
    </span>
  );
}

/**
 * Figma pattern "Agent Steering": steer an agent while it works. Write a note and queue it for the next step (Enter),
 * or interrupt now (Ctrl+Enter); a queued note waits under the step it will join, with Now and Remove, and once picked
 * up becomes part of that step. Pause and Resume sit in the header.
 */
export const AgentSteering = withRef(function AgentSteering({
  ref,
  title,
  meta,
  status = 'running',
  statusText,
  steps,
  queued = [],
  note: noteProp,
  defaultNote = '',
  onNoteChange,
  onQueue,
  onInterrupt,
  onSendNow,
  onRemove,
  onPause,
  onResume,
  doneAction,
  onDoneAction,
  labels: labelsProp = {},
  className,
  ...rest
}: AgentSteeringProps) {
  const t = { ...defaultLabels, ...labelsProp };
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const [own, setOwn] = useState(defaultNote);
  const note = noteProp ?? own;
  const setNote = (next: string) => {
    if (noteProp === undefined) setOwn(next);
    onNoteChange?.(next);
  };

  const send = (how: 'queue' | 'interrupt') => {
    const text = note.trim();
    field.current?.focus();
    if (!text) return;
    (how === 'queue' ? onQueue : onInterrupt)?.(text);
    setNote('');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send(event.ctrlKey || event.metaKey ? 'interrupt' : 'queue');
  };

  // Queued notes join the first step not started yet.
  const joins = queued.length > 0 ? Math.max(0, steps.findIndex((step) => step.status === 'pending')) : -1;

  return (
    <section
      {...rest}
      ref={ref}
      className={['ds-agent-steering', `ds-agent-steering--${status}`, className].filter(Boolean).join(' ')}
      aria-labelledby={`${id}-title`}
    >
      <header className="ds-agent-steering__header">
        <span className="ds-agent-steering__avatar" aria-hidden="true">
          <RiRobotLine />
        </span>
        <div className="ds-agent-steering__task">
          <h3 className="ds-agent-steering__title" id={`${id}-title`}>
            {title}
          </h3>
          {meta !== undefined && <p className="ds-agent-steering__meta">{meta}</p>}
        </div>
        {status === 'done' ? (
          <>
            <Badge variant="tint" color="green">
              {t.done}
            </Badge>
            {doneAction !== undefined && (
              <Button variant="outline" size="xs" onClick={onDoneAction}>
                {doneAction}
              </Button>
            )}
          </>
        ) : (
          <>
            <p className="ds-agent-steering__status" role="status">
              <span className="ds-agent-steering__dot" />
              {statusText ?? t.runStatus[status]}
            </p>
            {status === 'paused' ? (
              <Button variant="outline" size="xs" leadingIcon={<RiPlayLine />} onClick={onResume}>
                {t.resume}
              </Button>
            ) : (
              <Button variant="outline" size="xs" icon={<RiPauseLine />} aria-label={t.pause} onClick={onPause} />
            )}
          </>
        )}
      </header>
      <ol className="ds-agent-steering__steps" aria-label={t.steps}>
        {steps.map((step, index) => (
          <li key={step.id} data-step={step.id} className={`ds-agent-steering__step ds-agent-steering__step--${step.status}`}>
            <div className="ds-agent-steering__rail">
              <Mark status={step.status} label={t.status[step.status]} />
              <span className="ds-agent-steering__connector" aria-hidden="true" />
            </div>
            <div className="ds-agent-steering__body">
              <div className="ds-agent-steering__row">
                <span className="ds-agent-steering__label">{step.label}</span>
                {step.activity !== undefined && <span className="ds-agent-steering__activity">{step.activity}</span>}
                {step.time !== undefined && <span className="ds-agent-steering__time">{step.time}</span>}
              </div>
              {step.description !== undefined && <p className="ds-agent-steering__description">{step.description}</p>}
              {step.note?.state === 'picked-up' && (
                <p className="ds-agent-steering__picked">
                  <RiQuestionAnswerLine aria-hidden />
                  <span>
                    {t.yourNote} {step.note.text}
                  </span>{' '}
                  <span className="ds-agent-steering__activity">{t.pickedUp}</span>
                </p>
              )}
              {step.note?.state === 'used' && (
                <p className="ds-agent-steering__used">
                  {t.withNote} {step.note.text}
                </p>
              )}
              {index === joins &&
                queued.map((item) => (
                  <div key={item.id} className="ds-agent-steering__queued" role="group" aria-labelledby={`${id}-${item.id}`} data-note={item.id}>
                    <div className="ds-agent-steering__queued-head">
                      <p className="ds-agent-steering__queued-label" id={`${id}-${item.id}`}>
                        <RiQuestionAnswerLine aria-hidden />
                        {t.joins}
                      </p>
                      <Button variant="ghost" size="xs" onClick={() => onSendNow?.(item.id)}>
                        {t.now}
                      </Button>
                      <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.remove} onClick={() => onRemove?.(item.id)} />
                    </div>
                    <p className="ds-agent-steering__queued-text">{item.text}</p>
                  </div>
                ))}
            </div>
          </li>
        ))}
      </ol>
      {status !== 'done' && (
        <div className="ds-agent-steering__steer">
          <div className="ds-agent-steering__field">
            <textarea
              ref={field}
              className="ds-agent-steering__input"
              rows={1}
              aria-label={t.field}
              placeholder={status === 'paused' ? t.pausedPlaceholder : t.placeholder}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              onKeyDown={onKeyDown}
            />
            <div className="ds-agent-steering__actions">
              <Button
                variant="ghost"
                size="xs"
                aria-keyshortcuts="Control+Enter Meta+Enter"
                trailingIcon={
                  <KbdGroup>
                    <Kbd size="sm">Ctrl</Kbd>
                    <Kbd size="sm" icon={<RiCornerDownLeftLine />} label="Enter" />
                  </KbdGroup>
                }
                onClick={() => send('interrupt')}
              >
                {t.interrupt}
              </Button>
              <Button size="xs" aria-keyshortcuts="Enter" trailingIcon={<Kbd size="sm" variant="inverted" icon={<RiCornerDownLeftLine />} label="Enter" />} onClick={() => send('queue')}>
                {t.queue}
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
