import { graphKeyTarget, sameLayout, workflowDrag, workflowLabelAt, workflowLayout, workflowLinkState, workflowPath, workflowRoute, type Point, type WorkflowPosition, type WorkflowStepState } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiGitBranchLine, RiLayoutGridLine, RiPlayLine, RiRefreshLine } from '@remixicon/react';
import { useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { Switch } from '../Switch';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-workflow-canvas*); this component draws one workflow and its last run.
// Running it is yours: pass the status and each step's state as the run goes.

/** Waiting for its trigger, running now, or stopped by a broken step. */
export type WorkflowStatus = 'live' | 'running' | 'stopped';

export interface WorkflowStep {
  id: string;
  /** What the step is: "Trigger", "AI step", "Condition", "Action". */
  kind: string;
  /** Next to the kind, 14 px, in `currentColor`. */
  icon?: ReactNode;
  title: string;
  /** Under the title: "Every 5 minutes", "7 of 12 done". Red when the step failed. */
  description?: string;
  /** What the footer says while the step is selected: "Backup model: Gemini 4 answered 5 of 5 in 1.2 s". */
  detail?: ReactNode;
}

/** A link from one step to the next. A condition's links carry the answer that takes them ("Yes", "No"). */
export interface WorkflowLink {
  from: string;
  to: string;
  label?: string;
}

export interface WorkflowCanvasLabels {
  status: Record<WorkflowStatus, string>;
  state: Record<WorkflowStepState, string>;
  tidyUp: string;
  run: string;
  running: string;
  retry: string;
  planB: string;
  steps: string;
  /** What a screen reader hears for the answer that leads to a step. */
  branch: (label: string) => string;
}

const LABELS: WorkflowCanvasLabels = {
  status: { live: 'Live', running: 'Running', stopped: 'Stopped' },
  state: { idle: '', running: 'Running', done: 'Done', failed: 'Failed', skipped: 'Skipped' },
  tidyUp: 'Tidy up',
  run: 'Run',
  running: 'Running',
  retry: 'Retry',
  planB: 'Plan B',
  steps: 'Steps',
  branch: (label) => `if ${label}`,
};

const BADGE = {
  live: 'green',
  running: 'blue',
  stopped: 'red',
} as const;

export interface WorkflowCanvasProps {
  name: ReactNode;
  /** Next to the name: "Answers new support tickets". */
  description?: ReactNode;
  status: WorkflowStatus;
  steps: WorkflowStep[];
  links: WorkflowLink[];
  /** Each step's state in this run; a step left out is idle. */
  states?: Readonly<Record<string, WorkflowStepState | undefined>>;
  /** The footer: how the last run went, or how this one goes. Red when stopped. */
  statusText?: ReactNode;
  /** Where each step sits (its top left corner). Tidy up puts them back in columns. Controlled. */
  positions?: Readonly<Record<string, WorkflowPosition>>;
  defaultPositions?: Readonly<Record<string, WorkflowPosition>>;
  onPositionsChange?: (positions: Record<string, WorkflowPosition>) => void;
  /** The selected step (an id), or null. Controlled. */
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  /** The Plan B switch: a backup path when the main one fails. */
  planB?: boolean;
  defaultPlanB?: boolean;
  onPlanBChange?: (on: boolean) => void;
  onRun?: () => void;
  /** When stopped, the main button: "Retry 5 tickets". */
  retryLabel?: ReactNode;
  onRetry?: () => void;
  /** The canvas's height (300). */
  height?: number;
  labels?: Partial<WorkflowCanvasLabels>;
  className?: string;
}

const DRAG_START = 3;

/**
 * Figma pattern "Workflow Canvas": an automation drawn as steps linked left to right, a condition branching into Yes
 * and No. While it runs, the current step pulses and the link to it turns blue; done steps and their links turn green,
 * a broken one red, and a branch the run did not take fades with dashed links. Steps can be dragged; Tidy up puts them
 * back in columns. Clicking a step selects it and the footer tells what it did; arrow keys move between steps.
 */
export function WorkflowCanvas({
  name,
  description,
  status,
  steps,
  links,
  states = {},
  statusText,
  positions: positionsProp,
  defaultPositions,
  onPositionsChange,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  planB: planBProp,
  defaultPlanB = false,
  onPlanBChange,
  onRun,
  retryLabel,
  onRetry,
  height = 300,
  labels,
  className,
}: WorkflowCanvasProps) {
  const t = { ...LABELS, ...labels, status: { ...LABELS.status, ...labels?.status }, state: { ...LABELS.state, ...labels?.state } };
  const id = useId();
  const ids = steps.map((step) => step.id);
  // Figma's 300 px canvas puts the middle row 117 px down, leaving room above for the labels of a top branch.
  const tidy = workflowLayout(ids, links, { top: Math.round(117 + (height - 300) / 2) });
  const [placed, setPlaced] = useControlled<Readonly<Record<string, WorkflowPosition>>>(positionsProp, defaultPositions ?? tidy, onPositionsChange as (value: Readonly<Record<string, WorkflowPosition>>) => void);
  const at = (step: string) => placed[step] ?? tidy[step];
  const [selected, setSelected] = useControlled(selectedProp, defaultSelected, onSelectedChange);
  const [planB, setPlanB] = useControlled(planBProp, defaultPlanB, onPlanBChange);

  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<{ step: string; x: number; y: number; from: WorkflowPosition; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, step: string) => {
    if (event.button !== 0) return;
    drag.current = { step, x: event.clientX, y: event.clientY, from: at(step), moved: false };
    dragged.current = false;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = event.clientX - d.x;
    const dy = event.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < DRAG_START) return;
    d.moved = true;
    const box = canvas.current;
    const next = workflowDrag(d.from, dx, dy, { width: box?.clientWidth ?? Infinity, height: box?.clientHeight ?? height });
    setPlaced({ ...Object.fromEntries(ids.map((step) => [step, at(step)])), [d.step]: next });
  };
  const onPointerUp = () => {
    dragged.current = drag.current?.moved ?? false;
    drag.current = null;
  };
  const onClick = (step: string) => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    setSelected(step === selected ? null : step);
  };

  const focusStep = (step: string) => canvas.current?.querySelector<HTMLElement>(`[data-step="${CSS.escape(step)}"]`)?.focus();
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && selected !== null) {
      event.preventDefault();
      setSelected(null);
      return;
    }
    const current = ids.indexOf((event.target as HTMLElement).getAttribute?.('data-step') ?? '');
    if (current < 0) return;
    const next = graphKeyTarget(
      ids.map((step) => [at(step).x, at(step).y] as Point),
      current,
      event.key,
    );
    if (next === null) return;
    event.preventDefault();
    focusStep(ids[next]);
  };

  const routes = links.map((link) => (at(link.from) && at(link.to) ? workflowRoute(at(link.from), at(link.to)) : null));
  const branchOf = (step: string) => links.find((link) => link.to === step && link.label)?.label;
  const open = steps.find((step) => step.id === selected && step.detail !== undefined);
  const footer = open ? open.detail : statusText;

  return (
    <section aria-labelledby={`${id}-name`} aria-busy={status === 'running' || undefined} className={['ds-workflow-canvas', className].filter(Boolean).join(' ')}>
      <div className="ds-workflow-canvas__header">
        <span className="ds-workflow-canvas__icon" aria-hidden="true">
          <RiGitBranchLine />
        </span>
        <h3 id={`${id}-name`} className="ds-workflow-canvas__name">
          {name}
        </h3>
        {description !== undefined && <span className="ds-workflow-canvas__description">{description}</span>}
        <Badge variant="tint" color={BADGE[status]}>
          {t.status[status]}
        </Badge>
        <span className="ds-workflow-canvas__actions">
          <Button variant="ghost" size="sm" leadingIcon={<RiLayoutGridLine />} onClick={() => !sameLayout(placed, tidy) && setPlaced(tidy)}>
            {t.tidyUp}
          </Button>
          {status === 'stopped' ? (
            <Button size="sm" leadingIcon={<RiRefreshLine />} onClick={onRetry}>
              {retryLabel ?? t.retry}
            </Button>
          ) : (
            <Button size="sm" leadingIcon={<RiPlayLine />} disabled={status === 'running'} onClick={onRun}>
              {status === 'running' ? t.running : t.run}
            </Button>
          )}
        </span>
      </div>
      <div className="ds-workflow-canvas__canvas" style={{ height }} ref={canvas} onKeyDown={onKeyDown}>
        <svg className="ds-workflow-canvas__links" aria-hidden="true">
          {links.map((link, index) => {
            const route = routes[index];
            return route && <path key={`${link.from}-${link.to}`} className={`ds-workflow-canvas__link ds-workflow-canvas__link--${workflowLinkState(states, link.to)}`} d={workflowPath(route)} />;
          })}
        </svg>
        {links.map((link, index) => {
          const route = routes[index];
          if (!route || !link.label) return null;
          const state = workflowLinkState(states, link.to);
          const place = workflowLabelAt(route);
          return (
            <span key={`${link.from}-${link.to}`} className={`ds-workflow-canvas__label${state === 'skipped' ? ' ds-workflow-canvas__label--skipped' : ''}`} style={{ left: place.x, top: place.y }} aria-hidden="true">
              <Badge variant={state === 'done' ? 'tint' : 'soft'} color={state === 'done' ? 'green' : 'neutral'}>
                {link.label}
              </Badge>
            </span>
          );
        })}
        <ul className="ds-workflow-canvas__steps" aria-label={t.steps}>
          {steps.map((step) => {
            const state = states[step.id] ?? 'idle';
            const place = at(step.id);
            const branch = branchOf(step.id);
            return (
              <li key={step.id} className={`ds-workflow-canvas__item ds-workflow-canvas__item--${state}`} style={{ left: place.x, top: place.y }}>
                {state === 'running' && (
                  <>
                    <span className="ds-workflow-canvas__pulse" aria-hidden="true" />
                    <span className="ds-workflow-canvas__pulse ds-workflow-canvas__pulse--outer" aria-hidden="true" />
                  </>
                )}
                <button
                  type="button"
                  className={`ds-workflow-canvas__step ds-workflow-canvas__step--${state}`}
                  data-step={step.id}
                  aria-pressed={step.id === selected}
                  aria-current={state === 'running' ? 'step' : undefined}
                  onClick={() => onClick(step.id)}
                  onPointerDown={(event) => onPointerDown(event, step.id)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  <span className="ds-workflow-canvas__kind">
                    <span className="ds-workflow-canvas__kind-icon" aria-hidden="true">
                      {step.icon}
                    </span>
                    <span className="ds-workflow-canvas__kind-text">{step.kind}</span>
                    {(state === 'done' || state === 'failed') && (
                      <span className={`ds-workflow-canvas__mark ds-workflow-canvas__mark--${state}`} aria-hidden="true">
                        {state === 'done' ? <RiCheckLine /> : <RiCloseLine />}
                      </span>
                    )}
                    {state === 'running' && <Spinner size="sm" decorative />}
                  </span>
                  <span className="ds-workflow-canvas__title">{step.title}</span>
                  {step.description !== undefined && <span className="ds-workflow-canvas__step-description">{step.description}</span>}
                  {branch !== undefined && <span className="ds-workflow-canvas__sr">, {t.branch(branch)}</span>}
                  {state !== 'idle' && <span className="ds-workflow-canvas__sr">, {t.state[state]}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="ds-workflow-canvas__footer">
        <p className={`ds-workflow-canvas__status${status === 'stopped' && !open ? ' ds-workflow-canvas__status--stopped' : ''}`} aria-live="polite">
          {footer}
        </p>
        <span id={`${id}-planb`} className="ds-workflow-canvas__plan-b">
          {t.planB}
        </span>
        <Switch size="sm" aria-labelledby={`${id}-planb`} checked={planB} onCheckedChange={setPlanB} />
      </div>
    </section>
  );
}
