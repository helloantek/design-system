import { RiCheckLine, RiCloseLine, RiRefreshLine, RiRobotLine, RiSearchLine, RiToolsLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-agent-inbox*); this component only renders the markup.

/** Where a background task stands: it waits for you, it failed, it runs or it is done. */
export type AgentInboxStatus = 'needs-you' | 'failed' | 'running' | 'done';

/** Board (a column per state) or List (a group per state). */
export type AgentInboxView = 'board' | 'list';

/** One of the last steps an opened task shows. */
export interface AgentInboxStep {
  id?: string;
  /** What the agent did: "Drafted 48 emails". */
  label: string;
  status: 'done' | 'running' | 'needs-you' | 'failed';
  /** How long ago: "6m". */
  time?: string;
}

/** One task an agent works on in the background. */
export interface AgentInboxTask {
  id: string;
  /** What it is: "Send renewal emails". */
  title: string;
  /** Two lines on what it did or does: "Drafted 48 emails to customers renewing in June…". */
  summary?: ReactNode;
  status: AgentInboxStatus;
  /** How long it has waited ("4m", shown as "Waiting 4m"), or how long it ran ("3m 50s"). */
  time?: string;
  /** How many sources it read and tool calls it made. */
  sources?: number;
  tools?: number;
  /** The last steps, shown when the task is opened. */
  steps?: AgentInboxStep[];
}

export interface AgentInboxLabels {
  parent: string;
  title: string;
  needYou: (count: number) => string;
  running: string;
  board: string;
  list: string;
  view: string;
  columns: { needs: string; running: string; done: string };
  waiting: (time: string) => string;
  failed: string;
  status: Record<AgentInboxStatus, string>;
  sources: (count: number) => string;
  tools: (count: number) => string;
  steps: string;
  approve: string;
  reject: string;
  retry: string;
  open: string;
  emptyTitle: string;
  emptyText: string;
}

const defaultLabels: AgentInboxLabels = {
  parent: 'Agents',
  title: 'Agent inbox',
  needYou: (n) => (n === 1 ? 'needs you' : 'need you'),
  running: 'running',
  board: 'Board',
  list: 'List',
  view: 'View',
  columns: { needs: 'Needs you', running: 'Running', done: 'Done' },
  waiting: (time) => `Waiting ${time}`,
  failed: 'Failed',
  status: { 'needs-you': 'Needs you', failed: 'Failed', running: 'Running', done: 'Done' },
  sources: (n) => (n === 1 ? '1 source' : `${n} sources`),
  tools: (n) => (n === 1 ? '1 tool call' : `${n} tool calls`),
  steps: 'Last steps',
  approve: 'Approve',
  reject: 'Reject',
  retry: 'Retry',
  open: 'Open',
  emptyTitle: 'No agent tasks yet',
  emptyText: 'Tasks you start in the background show up here.',
};

type Column = keyof AgentInboxLabels['columns'];
const COLUMNS: Column[] = ['needs', 'running', 'done'];

/** The column a task sits in: a task that waits for you or failed needs you. */
export function agentInboxColumn(status: AgentInboxStatus): Column {
  return status === 'needs-you' || status === 'failed' ? 'needs' : status;
}

export interface AgentInboxProps {
  /** The tasks, in the order each column lists them. */
  tasks?: AgentInboxTask[];
  /** Board or List; controlled. */
  view?: AgentInboxView;
  defaultView?: AgentInboxView;
  onViewChange?: (view: AgentInboxView) => void;
  /** The task opened in place (its id); controlled. */
  opened?: string | null;
  defaultOpened?: string | null;
  onOpenedChange?: (id: string | null) => void;
  /** The next step of an opened task: Approve or Reject (needs you), Retry (failed), Open (running or done). */
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onRetry?: (id: string) => void;
  onOpen?: (id: string) => void;
  labels?: Partial<Omit<AgentInboxLabels, 'columns' | 'status'>> & { columns?: Partial<AgentInboxLabels['columns']>; status?: Partial<AgentInboxLabels['status']> };
  className?: string;
}

function Mark({ status, label, small }: { status: AgentInboxStep['status']; label: string; small?: boolean }) {
  if (status === 'running') return <Spinner size={small ? 'sm' : 'default'} label={label} className="ds-agent-inbox__spinner" />;
  return (
    <span className={`ds-agent-inbox__mark ds-agent-inbox__mark--${status}`} role="img" aria-label={label}>
      {status === 'done' && <RiCheckLine aria-hidden />}
      {status === 'failed' && <RiCloseLine aria-hidden />}
    </span>
  );
}

/**
 * All your background agent tasks in one calm board: columns for Needs you, Running and Done with their counts; each
 * task shows a two-line summary, how long it waited or ran, and how many sources and tool calls it used. A task opens
 * in place to its last steps with one next step: Approve or Reject, Retry, or Open. Board or List.
 */
export function AgentInbox({
  tasks = [],
  view: viewProp,
  defaultView = 'board',
  onViewChange,
  opened: openedProp,
  defaultOpened = null,
  onOpenedChange,
  onApprove,
  onReject,
  onRetry,
  onOpen,
  labels: labelsProp = {},
  className,
}: AgentInboxProps) {
  const t: AgentInboxLabels = { ...defaultLabels, ...labelsProp, columns: { ...defaultLabels.columns, ...labelsProp.columns }, status: { ...defaultLabels.status, ...labelsProp.status } };
  const id = useId();
  const [ownView, setOwnView] = useState(defaultView);
  const view = viewProp ?? ownView;
  const setView = (next: AgentInboxView) => {
    if (viewProp === undefined) setOwnView(next);
    onViewChange?.(next);
  };
  const [ownOpened, setOwnOpened] = useState(defaultOpened);
  const opened = openedProp === undefined ? ownOpened : openedProp;
  const setOpened = (next: string | null) => {
    if (openedProp === undefined) setOwnOpened(next);
    onOpenedChange?.(next);
  };

  // A task answered (Approve, Reject, Retry) usually moves to another column: focus follows its title.
  const refocus = useRef<string | null>(null);
  useEffect(() => {
    if (refocus.current === null) return;
    document.getElementById(`${id}-t-${refocus.current}`)?.focus();
    refocus.current = null;
  }, [tasks, id]);
  const answer = (handler: ((id: string) => void) | undefined, task: string) => {
    refocus.current = task;
    handler?.(task);
  };

  const columns = COLUMNS.map((column) => ({ column, tasks: tasks.filter((task) => agentInboxColumn(task.status) === column) }));
  const needs = columns[0]!.tasks.length;
  const running = columns[1]!.tasks.length;
  const summary = [needs > 0 && `${needs} ${t.needYou(needs)}`, running > 0 && `${running} ${t.running}`].filter(Boolean).join(' · ');

  const time = (task: AgentInboxTask) =>
    task.status === 'failed' ? t.failed : task.status === 'needs-you' ? (task.time !== undefined ? t.waiting(task.time) : t.status['needs-you']) : task.time;

  const meta = (task: AgentInboxTask) => (
    <>
      {task.sources !== undefined && (
        <span className="ds-agent-inbox__meta">
          <RiSearchLine aria-hidden />
          <span aria-hidden="true">{task.sources}</span>
          <span className="ds-agent-inbox__hidden">{t.sources(task.sources)}</span>
        </span>
      )}
      {task.tools !== undefined && (
        <span className="ds-agent-inbox__meta">
          <RiToolsLine aria-hidden />
          <span aria-hidden="true">{task.tools}</span>
          <span className="ds-agent-inbox__hidden">{t.tools(task.tools)}</span>
        </span>
      )}
    </>
  );

  const details = (task: AgentInboxTask) => (
    <>
      {task.steps !== undefined && task.steps.length > 0 && (
        <ol className="ds-agent-inbox__steps" aria-label={t.steps}>
          {task.steps.map((step, i) => (
            <li key={step.id ?? i} className={`ds-agent-inbox__step ds-agent-inbox__step--${step.status}`}>
              <Mark status={step.status} label={t.status[step.status]} small />
              <span className="ds-agent-inbox__label">{step.label}</span>
              {step.time !== undefined && <span className="ds-agent-inbox__ago">{step.time}</span>}
            </li>
          ))}
        </ol>
      )}
    </>
  );

  const actions = (task: AgentInboxTask) => (
    <div className="ds-agent-inbox__actions">
      {task.status === 'needs-you' ? (
        <>
          <Button size="sm" onClick={() => answer(onApprove, task.id)}>
            {t.approve}
          </Button>
          <Button variant="outline" size="sm" onClick={() => answer(onReject, task.id)}>
            {t.reject}
          </Button>
        </>
      ) : task.status === 'failed' ? (
        <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={() => answer(onRetry, task.id)}>
          {t.retry}
        </Button>
      ) : (
        <Button variant="outline" size="sm" onClick={() => onOpen?.(task.id)}>
          {t.open}
        </Button>
      )}
    </div>
  );

  const titleButton = (task: AgentInboxTask, open: boolean) => (
    <button type="button" id={`${id}-t-${task.id}`} className="ds-agent-inbox__title" aria-expanded={open} aria-controls={open ? `${id}-${task.id}` : undefined} onClick={() => setOpened(open ? null : task.id)}>
      {task.title}
    </button>
  );

  return (
    <section className={['ds-agent-inbox', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <header className="ds-agent-inbox__header">
        <h3 className="ds-agent-inbox__heading">
          <span className="ds-agent-inbox__parent">{t.parent}</span>
          <span className="ds-agent-inbox__slash" aria-hidden="true">
            /
          </span>
          <span className="ds-agent-inbox__name" id={`${id}-title`}>
            {t.title}
          </span>
        </h3>
        {summary && <span className="ds-agent-inbox__summary">{summary}</span>}
        <ToggleGroup type="single" aria-label={t.view} value={view} onValueChange={(value) => value && setView(value as AgentInboxView)}>
          <ToggleGroupItem value="board">{t.board}</ToggleGroupItem>
          <ToggleGroupItem value="list">{t.list}</ToggleGroupItem>
        </ToggleGroup>
      </header>
      {tasks.length === 0 ? (
        <div className="ds-agent-inbox__empty">
          <RiRobotLine aria-hidden />
          <p className="ds-agent-inbox__empty-title">{t.emptyTitle}</p>
          <p>{t.emptyText}</p>
        </div>
      ) : view === 'board' ? (
        <div className="ds-agent-inbox__board">
          {columns.map(({ column, tasks: list }) => (
            <div key={column} className={`ds-agent-inbox__column ds-agent-inbox__column--${column}`}>
              <h4 className="ds-agent-inbox__group">
                <span>{t.columns[column]}</span>
                <Badge variant="tint" color={column === 'needs' && list.length > 0 ? 'amber' : 'neutral'}>
                  {list.length}
                </Badge>
              </h4>
              {list.length > 0 && (
                <ul className="ds-agent-inbox__tasks">
                  {list.map((task) => {
                    const open = opened === task.id;
                    return (
                      <li key={task.id} data-task={task.id} className={['ds-agent-inbox__task', `ds-agent-inbox__task--${task.status}`, open && 'ds-agent-inbox__task--open'].filter(Boolean).join(' ')}>
                        <div className="ds-agent-inbox__head">
                          <Mark status={task.status} label={t.status[task.status]} />
                          {titleButton(task, open)}
                        </div>
                        {task.summary !== undefined && <p className="ds-agent-inbox__text">{task.summary}</p>}
                        {open && <div id={`${id}-${task.id}`} className="ds-agent-inbox__details">{details(task)}</div>}
                        <div className="ds-agent-inbox__footer">
                          {time(task) !== undefined && <span className="ds-agent-inbox__time">{time(task)}</span>}
                          {meta(task)}
                        </div>
                        {open && actions(task)}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="ds-agent-inbox__list">
          {columns
            .filter(({ tasks: list }) => list.length > 0)
            .map(({ column, tasks: list }) => (
              <div key={column} className={`ds-agent-inbox__section ds-agent-inbox__section--${column}`}>
                <h4 className="ds-agent-inbox__group">
                  <span>{t.columns[column]}</span>
                  <Badge variant="tint" color={column === 'needs' ? 'amber' : 'neutral'}>
                    {list.length}
                  </Badge>
                </h4>
                <ul className="ds-agent-inbox__rows">
                  {list.map((task) => {
                    const open = opened === task.id;
                    return (
                      <li key={task.id} data-task={task.id} className={['ds-agent-inbox__row', `ds-agent-inbox__row--${task.status}`, open && 'ds-agent-inbox__row--open'].filter(Boolean).join(' ')}>
                        <div className="ds-agent-inbox__line">
                          <Mark status={task.status} label={t.status[task.status]} />
                          {titleButton(task, open)}
                          {task.summary !== undefined && <span className="ds-agent-inbox__text">{task.summary}</span>}
                          {meta(task)}
                          {time(task) !== undefined && <span className="ds-agent-inbox__time">{time(task)}</span>}
                        </div>
                        {open && (
                          <div id={`${id}-${task.id}`} className="ds-agent-inbox__details">
                            {details(task)}
                            {actions(task)}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
        </div>
      )}
    </section>
  );
}
