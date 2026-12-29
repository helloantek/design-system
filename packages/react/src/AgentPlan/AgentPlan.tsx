import { RiAddLine, RiCheckLine, RiCloseLine, RiCommandLine, RiCornerDownLeftLine, RiDeleteBinLine, RiDraggable, RiPauseLine, RiPencilLine, RiRefreshLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { Kbd, KbdGroup } from '../Kbd';
import { Spinner } from '../Spinner';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-agent-plan*); this component only renders the markup.

/** Where the plan stands: to review before it starts, running, stopped by a failed step, or done. */
export type AgentPlanStatus = 'review' | 'running' | 'failed' | 'done';

/** Where a step stands while the plan runs. */
export type AgentPlanStepStatus = 'pending' | 'running' | 'done' | 'failed';

/** One step of the plan. */
export interface AgentPlanStep {
  id: string;
  /** What it does: "Export every article". A string, as it can be renamed. */
  label: string;
  /** What it covers: "312 articles with their images". */
  description?: ReactNode;
  /** The tool it uses, in a badge: "drive.export". */
  tool?: ReactNode;
  /** While the plan runs; "pending" by default. */
  status?: AgentPlanStepStatus;
  /** Next to the name while it runs: "Importing" (failed: "Failed" by default). */
  activity?: ReactNode;
  /** How long it took, or has run: "48s". */
  time?: ReactNode;
  /** Failed: why, in words. */
  error?: ReactNode;
}

export interface AgentPlanLabels {
  plan: (steps: number) => string;
  steps: string;
  reorder: string;
  renaming: string;
  drop: (position: number) => string;
  progress: (done: number, total: number) => string;
  allDone: (total: number) => string;
  move: (position: number) => string;
  moved: (position: number) => string;
  rename: (position: number) => string;
  remove: (position: number) => string;
  add: string;
  newStep: string;
  cancel: string;
  run: string;
  pause: string;
  edit: string;
  runAgain: string;
  retry: string;
  failed: string;
}

const defaultLabels: AgentPlanLabels = {
  plan: (n) => `Plan · ${n} ${n === 1 ? 'step' : 'steps'}`,
  steps: 'Steps',
  reorder: 'Drag to reorder',
  renaming: 'Enter to save · Esc to cancel',
  drop: (n) => `Drop to move step ${n}`,
  progress: (done, total) => `${done} of ${total} done`,
  allDone: (n) => `All ${n} steps done`,
  move: (n) => `Move step ${n}`,
  moved: (n) => `Moved to step ${n}`,
  rename: (n) => `Rename step ${n}`,
  remove: (n) => `Remove step ${n}`,
  add: 'Add step',
  newStep: 'New step',
  cancel: 'Cancel',
  run: 'Run plan',
  pause: 'Pause',
  edit: 'Edit plan',
  runAgain: 'Run again',
  retry: 'Retry from here',
  failed: 'Failed',
};

export interface AgentPlanProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** What the plan is for: "Move the help center to the new domain". */
  title: ReactNode;
  /** The steps, in order; controlled (with `onStepsChange`). */
  steps?: AgentPlanStep[];
  /** The steps, uncontrolled. */
  defaultSteps?: AgentPlanStep[];
  /** In review: the steps after a step was renamed, moved, removed or added. */
  onStepsChange?: (steps: AgentPlanStep[]) => void;
  status?: AgentPlanStatus;
  /** Top right: "~6 min" in review, "Running · 2:02", "Stopped at step 4", "Done in 5:13" (in the status's colour). */
  summary?: ReactNode;
  /** In review: the step (id) whose name starts in an Input. */
  defaultRenaming?: string;
  /** Review: Cancel, and Run plan (⌘↵) with the steps. */
  onCancel?: () => void;
  onRun?: (steps: AgentPlanStep[]) => void;
  /** Running: Pause (and Cancel). */
  onPause?: () => void;
  /** Failed: Retry from here on the failed step, Edit plan (and Cancel). */
  onRetry?: (id: string) => void;
  onEdit?: () => void;
  /** Failed: a second button on the failed step, e.g. "Show links". */
  stepAction?: ReactNode;
  onStepAction?: (id: string) => void;
  /** Done: Run again. */
  onRunAgain?: () => void;
  labels?: Partial<AgentPlanLabels>;
}

interface Drag {
  id: string;
  /** Where the step lands, as an index among the other steps. */
  over: number;
  /** The lifted step's top, in the card. */
  top: number;
  /** The pointer's offset from the lifted step's top. */
  offset: number;
}

/**
 * The steps an agent means to take: to review before it starts (rename, reorder, remove, add, then Run plan) and to
 * follow while it runs, each step done, running or still to do, with its time; the step that failed says why.
 */
export const AgentPlan = withRef(function AgentPlan({
  title,
  steps: stepsProp,
  defaultSteps = [],
  onStepsChange,
  status = 'review',
  summary,
  defaultRenaming,
  onCancel,
  onRun,
  onPause,
  onRetry,
  onEdit,
  stepAction,
  onStepAction,
  onRunAgain,
  labels: labelsProp = {},
  ref,
  className,
  onKeyDown,
  ...rest
}: AgentPlanProps) {
  const id = useId();
  const t = { ...defaultLabels, ...labelsProp };
  const [own, setOwn] = useState(defaultSteps);
  const steps = stepsProp ?? own;
  const setSteps = (next: AgentPlanStep[]) => {
    if (stepsProp === undefined) setOwn(next);
    onStepsChange?.(next);
  };
  const review = status === 'review';
  const [renaming, setRenaming] = useState<string | null>(defaultRenaming ?? null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [moved, setMoved] = useState<number | null>(null);
  const root = useRef<HTMLElement | null>(null);
  const refocus = useRef<string | null>(null);

  // After a move, a removal or a rename, focus goes back to the step's grip (or name), or to Add step.
  useEffect(() => {
    const target = refocus.current;
    if (target === null || !root.current) return;
    refocus.current = null;
    root.current.querySelector<HTMLElement>(target)?.focus();
  });

  const setRef = (node: HTMLElement | null) => {
    root.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= steps.length || to === from) return;
    const next = [...steps];
    const [step] = next.splice(from, 1);
    next.splice(to, 0, step);
    setSteps(next);
    setMoved(to + 1);
    refocus.current = `[data-step="${CSS.escape(step.id)}"] .ds-agent-plan__grip`;
  };

  const remove = (index: number) => {
    const next = steps.filter((_, i) => i !== index);
    setSteps(next);
    const after = next[index] ?? next[index - 1];
    refocus.current = after ? `[data-step="${CSS.escape(after.id)}"] .ds-agent-plan__label` : '.ds-agent-plan__add';
  };

  const rename = (stepId: string, label: string) => {
    setRenaming(null);
    const trimmed = label.trim();
    if (trimmed && steps.some((s) => s.id === stepId && s.label !== trimmed)) setSteps(steps.map((s) => (s.id === stepId ? { ...s, label: trimmed } : s)));
    refocus.current = `[data-step="${CSS.escape(stepId)}"] .ds-agent-plan__label`;
  };

  const add = () => {
    const step: AgentPlanStep = {
      id: `${id}-${Date.now().toString(36)}`,
      label: t.newStep,
    };
    setSteps([...steps, step]);
    setRenaming(step.id);
  };

  // Pointer drag on a grip: the step lifts, follows the pointer and lands where the blue line is.
  const startDrag = (event: ReactPointerEvent<HTMLButtonElement>, step: AgentPlanStep) => {
    if (event.button !== 0 || !root.current) return;
    const row = event.currentTarget.closest('li');
    if (!row) return;
    event.preventDefault();
    const card = root.current.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    const offset = event.clientY - box.top;
    // The other steps' middles, measured once: the lifted step leaves its place.
    const middles = [...root.current.querySelectorAll<HTMLElement>('.ds-agent-plan__steps > [data-step]')]
      .filter((li) => li !== row)
      .map((li) => {
        const r = li.getBoundingClientRect();
        return r.top + r.height / 2;
      });
    const index = steps.indexOf(step);
    setDrag({ id: step.id, over: index, top: box.top - card.top, offset });
    const onMove = (e: PointerEvent) => {
      const over = middles.filter((m) => m < e.clientY).length;
      setDrag({
        id: step.id,
        over,
        top: e.clientY - offset - card.top,
        offset,
      });
    };
    const finish = (commit: boolean) => (e: PointerEvent | globalThis.KeyboardEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', esc, true);
      setDrag(null);
      if (commit && 'clientY' in e) move(index, middles.filter((m) => m < e.clientY).length);
      else refocus.current = `[data-step="${CSS.escape(step.id)}"] .ds-agent-plan__grip`;
    };
    const up = finish(true);
    const cancel = finish(false);
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      cancel(e);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', esc, true);
  };

  const gripKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      move(index, index + (event.key === 'ArrowUp' ? -1 : 1));
    }
  };

  // ⌘↵ (Ctrl+Enter) runs the plan from anywhere in the card, unless a name is being edited.
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !review || renaming !== null) return;
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      onRun?.(steps);
    }
  };

  const done = steps.filter((s) => s.status === 'done').length;
  const dragged = drag ? steps.find((s) => s.id === drag.id) : undefined;
  const listed = dragged ? steps.filter((s) => s !== dragged) : steps;
  const hint = (() => {
    if (renaming !== null) return t.renaming;
    if (drag) return t.drop(drag.over + 1);
    if (review) return moved !== null ? t.moved(moved) : t.reorder;
    return done === steps.length ? t.allDone(steps.length) : t.progress(done, steps.length);
  })();

  const mark = (step: AgentPlanStep) => {
    const state = step.status ?? 'pending';
    return (
      <span className="ds-agent-plan__mark">
        {state === 'done' && <RiCheckLine aria-hidden />}
        {state === 'failed' && <RiCloseLine aria-hidden />}
        {state === 'running' && <Spinner decorative />}
      </span>
    );
  };

  const text = (step: AgentPlanStep, position: number, lifted = false) => {
    const state = step.status ?? 'pending';
    const activity = step.activity ?? (state === 'failed' ? t.failed : undefined);
    return (
      <div className="ds-agent-plan__text">
        <div className="ds-agent-plan__row">
          {review && !lifted ? (
            <button
              type="button"
              className="ds-agent-plan__label"
              aria-label={`${step.label}, ${t.rename(position)}`}
              onDoubleClick={() => setRenaming(step.id)}
              onClick={(event) => event.detail === 0 && setRenaming(step.id)}
            >
              {step.label}
            </button>
          ) : (
            <span className="ds-agent-plan__label">{step.label}</span>
          )}
          {!review && state !== 'pending' && activity !== undefined && state !== 'done' && <span className="ds-agent-plan__activity">{activity}</span>}
          {!review && step.time !== undefined && <span className="ds-agent-plan__time">{step.time}</span>}
        </div>
        {state === 'failed' && !review ? (
          <>
            {step.error !== undefined && <p className="ds-agent-plan__error">{step.error}</p>}
            <div className="ds-agent-plan__actions">
              <Button variant="outline" size="xs" leadingIcon={<RiRefreshLine />} onClick={() => onRetry?.(step.id)}>
                {t.retry}
              </Button>
              {stepAction !== undefined && (
                <Button variant="ghost" size="xs" onClick={() => onStepAction?.(step.id)}>
                  {stepAction}
                </Button>
              )}
            </div>
          </>
        ) : (
          status !== 'done' &&
          (step.description !== undefined || step.tool !== undefined) && (
            <div className="ds-agent-plan__detail">
              <span className="ds-agent-plan__description">{step.description}</span>
              {step.tool !== undefined && (
                <Badge variant="tint" color="neutral">
                  {step.tool}
                </Badge>
              )}
            </div>
          )
        )}
      </div>
    );
  };

  const stateClass = (step: AgentPlanStep) => (review ? '' : ` ds-agent-plan__step--${step.status ?? 'pending'}`);
  const rows: ReactNode[] = listed.map((step, index) => {
    const position = index + 1;
    if (review && renaming === step.id)
      return (
        <li key={step.id} data-step={step.id} className="ds-agent-plan__step">
          <span className="ds-agent-plan__number" aria-hidden="true">
            {position}
          </span>
          <Input
            aria-label={t.rename(position)}
            defaultValue={step.label}
            autoFocus={defaultRenaming !== step.id}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                rename(step.id, event.currentTarget.value);
              } else if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                setRenaming(null);
                refocus.current = `[data-step="${CSS.escape(step.id)}"] .ds-agent-plan__label`;
              }
            }}
            onBlur={(event) => renaming === step.id && rename(step.id, event.currentTarget.value)}
          />
        </li>
      );
    return (
      <li key={step.id} data-step={step.id} className={`ds-agent-plan__step${stateClass(step)}`}>
        {review ? (
          <>
            <button
              type="button"
              className="ds-agent-plan__grip"
              aria-label={t.move(position)}
              aria-keyshortcuts="ArrowUp ArrowDown"
              onPointerDown={(event) => startDrag(event, step)}
              onKeyDown={(event) => gripKey(event, index)}
            >
              <RiDraggable aria-hidden />
            </button>
            <span className="ds-agent-plan__number" aria-hidden="true">
              {position}
            </span>
          </>
        ) : (
          mark(step)
        )}
        {text(step, position)}
        {review && <Button variant="ghost" size="xs" icon={<RiDeleteBinLine />} aria-label={t.remove(position)} className="ds-agent-plan__remove" onClick={() => remove(index)} />}
      </li>
    );
  });
  if (drag) rows.splice(drag.over, 0, <li key="drop" className="ds-agent-plan__drop" aria-hidden="true" />);

  return (
    <section {...rest} ref={setRef} aria-labelledby={`${id}-title`} className={['ds-agent-plan', `ds-agent-plan--${status}`, className].filter(Boolean).join(' ')} onKeyDown={handleKeyDown}>
      <header className="ds-agent-plan__header">
        <p className="ds-agent-plan__meta">
          <span>{t.plan(steps.length)}</span>
          {summary !== undefined && <span className="ds-agent-plan__summary">{summary}</span>}
        </p>
        <h3 id={`${id}-title`} className="ds-agent-plan__title">
          {title}
        </h3>
      </header>
      <ol className="ds-agent-plan__steps" aria-label={t.steps}>
        {rows}
        {review && (
          <li>
            <button type="button" className="ds-agent-plan__add" onClick={add}>
              <RiAddLine aria-hidden />
              {t.add}
            </button>
          </li>
        )}
      </ol>
      <footer className="ds-agent-plan__footer">
        <span className="ds-agent-plan__hint" role="status">
          {hint}
        </span>
        {review && (
          <>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              {t.cancel}
            </Button>
            <Button
              size="sm"
              aria-keyshortcuts="Meta+Enter Control+Enter"
              trailingIcon={
                <KbdGroup>
                  <Kbd size="sm" variant="inverted" icon={<RiCommandLine />} label="Command" />
                  <Kbd size="sm" variant="inverted" icon={<RiCornerDownLeftLine />} label="Enter" />
                </KbdGroup>
              }
              onClick={() => onRun?.(steps)}
            >
              {t.run}
            </Button>
          </>
        )}
        {status === 'running' && (
          <Button variant="ghost" size="sm" leadingIcon={<RiPauseLine />} onClick={onPause}>
            {t.pause}
          </Button>
        )}
        {status === 'failed' && (
          <Button variant="ghost" size="sm" leadingIcon={<RiPencilLine />} onClick={onEdit}>
            {t.edit}
          </Button>
        )}
        {(status === 'running' || status === 'failed') && (
          <Button variant="outline" size="sm" onClick={onCancel}>
            {t.cancel}
          </Button>
        )}
        {status === 'done' && (
          <Button variant="ghost" size="sm" leadingIcon={<RiRefreshLine />} onClick={onRunAgain}>
            {t.runAgain}
          </Button>
        )}
      </footer>
      {dragged && drag && (
        <div className="ds-agent-plan__step ds-agent-plan__step--lifted" aria-hidden="true" style={{ top: drag.top }}>
          <span className="ds-agent-plan__grip">
            <RiDraggable />
          </span>
          <span className="ds-agent-plan__number">{steps.indexOf(dragged) + 1}</span>
          {text(dragged, steps.indexOf(dragged) + 1, true)}
        </div>
      )}
    </section>
  );
});
