import { scheduleRowHeight, scheduleShareHigh, sessionUsage } from '@helloantek/ds-core';
import { RiCheckLine, RiErrorWarningLine } from '@remixicon/react';
import { useId, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-scheduled-runs*); this component only renders the markup.

/** A number a task touches: "12" tests, "1" branch. */
export interface ScheduleStat {
  icon?: ReactNode;
  count: number | string;
  /** Read out: "12 tests". */
  label: string;
}

/** An agent task to run in a session. */
export interface ScheduleTask {
  id: string;
  title: string;
  /** Its tool's icon, in `currentColor`. */
  icon?: ReactNode;
  /** Which part of a task split across sessions: "1/2" (the task counts once). */
  part?: string;
  /** The agent and what it does: "Claude Code · 12 tests fail 1 in 20". */
  what?: string;
  stats?: ScheduleStat[];
  /** How much of a session it needs, in percent. */
  share: number;
  /** The session it is placed in; none while it waits to be scheduled. */
  session?: string;
}

/** A usage-limited session: a day and a start time. */
export interface ScheduleSession {
  id: string;
  /** Its day's index in `days`, and its start's in `times`. */
  day: number;
  time: number;
  /** Already over: faded, nothing goes in. */
  past?: boolean;
}

export type ScheduleMode = 'auto' | 'manual';

/** A task picked up (or dragged), and the session it is over. */
export interface ScheduleMoving {
  task: string;
  over?: string;
}

export interface ScheduledRunsLabels {
  title: string;
  sessions: string;
  tasks: (count: number) => string;
  modes: string;
  auto: string;
  manual: string;
  queue: string;
  empty: string;
  free: string;
  used: (percent: number) => string;
  over: (percent: number) => string;
  session: (day: string, time: string) => string;
  moveHere: (day: string, time: string) => string;
}

const LABELS: ScheduledRunsLabels = {
  title: 'This week',
  sessions: '5-hour sessions',
  tasks: (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`,
  modes: 'Scheduling',
  auto: 'Auto',
  manual: 'Manual',
  queue: 'To schedule',
  empty: 'Everything is scheduled',
  free: 'Free',
  used: (percent) => `${percent}% used`,
  over: (percent) => `${percent}% · over the limit`,
  session: (day, time) => `${day}, ${time}`,
  moveHere: (day, time) => `Move here: ${day}, ${time}`,
};

export interface ScheduledRunsProps {
  /** The days' labels: "Tue 27". */
  days: string[];
  /** The sessions' start times: "07:00". */
  times: string[];
  sessions: ScheduleSession[];
  tasks: ScheduleTask[];
  /** The logos of the agents taking part, in `currentColor`. */
  agents?: ReactNode;
  /** The session under way (its id): a red line marks now. */
  now?: string;
  mode?: ScheduleMode;
  defaultMode?: ScheduleMode;
  onModeChange?: (mode: ScheduleMode) => void;
  /** A note under the header: what Auto did, or a session over its limit. */
  notice?: { tone: 'success' | 'danger'; text: ReactNode; action?: string };
  onNoticeAction?: () => void;
  /** The task being moved, and the session it is over. */
  moving?: ScheduleMoving | null;
  defaultMoving?: ScheduleMoving | null;
  onMovingChange?: (moving: ScheduleMoving | null) => void;
  /** Put a task in a session. */
  onMove?: (task: string, session: string) => void;
  labels?: Partial<ScheduledRunsLabels>;
  className?: string;
}

/**
 * Figma pattern "Scheduled Runs": agent tasks sorted into a week of usage-limited sessions. Each task shows its agent,
 * what it touches and how much of a session it needs; each session fills up to its limit, and a big task is split
 * across two (1/2, 2/2). Auto places everything; in Manual you pick up a task (or drag it) and see the session fill
 * before you drop it. A session over its limit says so.
 */
export function ScheduledRuns({
  days,
  times,
  sessions,
  tasks,
  agents,
  now,
  mode: modeProp,
  defaultMode = 'manual',
  onModeChange,
  notice,
  onNoticeAction,
  moving: movingProp,
  defaultMoving = null,
  onMovingChange,
  onMove,
  labels,
  className,
}: ScheduledRunsProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [modeState, setModeState] = useState<ScheduleMode>(defaultMode);
  const mode = modeProp ?? modeState;
  const [movingState, setMovingState] = useState<ScheduleMoving | null>(defaultMoving);
  const moving = movingProp !== undefined ? movingProp : movingState;
  const setMoving = (next: ScheduleMoving | null) => {
    if (movingProp === undefined) setMovingState(next);
    onMovingChange?.(next);
  };
  const moved = moving ? tasks.find((task) => task.id === moving.task) : undefined;
  // While a task is over a session, it shows there and the usage counts it.
  const preview = moved && moving?.over ? tasks.map((task) => (task.id === moved.id ? { ...task, session: moving.over } : task)) : tasks;
  const queue = preview.filter((task) => !task.session);
  const drop = (session: string) => {
    if (!moving) return;
    onMove?.(moving.task, session);
    setMoving(null);
  };

  const card = (task: ScheduleTask, kind: 'queued' | 'placed' | 'ghost' | 'lifted') => {
    const content = (
      <>
        <span className="ds-scheduled-runs__task-head">
          {task.icon}
          <strong>{task.title}</strong>
          {task.part && <span className="ds-scheduled-runs__part">{task.part}</span>}
        </span>
        {task.what && <span className="ds-scheduled-runs__what">{task.what}</span>}
        <span className="ds-scheduled-runs__meta">
          {task.stats?.map((stat) => (
            <span key={stat.label} className="ds-scheduled-runs__stat" title={stat.label}>
              {stat.icon}
              {stat.count}
            </span>
          ))}
          <Badge className={['ds-scheduled-runs__share', scheduleShareHigh(task.share) && 'ds-scheduled-runs__share--high'].filter(Boolean).join(' ')}>{`${task.share}%`}</Badge>
        </span>
      </>
    );
    const cls = ['ds-scheduled-runs__task', kind === 'ghost' && 'ds-scheduled-runs__task--ghost', kind === 'lifted' && 'ds-scheduled-runs__task--lifted', kind === 'queued' && moving?.task === task.id && 'ds-scheduled-runs__task--picked']
      .filter(Boolean)
      .join(' ');
    if (kind === 'queued')
      return (
        <button
          type="button"
          className={cls}
          data-task={task.id}
          aria-pressed={moving?.task === task.id}
          draggable
          onClick={() => setMoving(moving?.task === task.id ? null : { task: task.id })}
          onDragStart={(event: DragEvent) => {
            event.dataTransfer.setData('text/plain', task.id);
            setMoving({ task: task.id });
          }}
          onDragEnd={() => setMoving(null)}
        >
          {content}
        </button>
      );
    return (
      <div className={cls} data-task={task.id} aria-hidden={kind === 'ghost' || kind === 'lifted' ? 'true' : undefined}>
        {content}
      </div>
    );
  };

  const rows = times.map((time, r) => {
    const row = sessions.filter((s) => s.time === r).sort((a, b) => a.day - b.day);
    const most = Math.max(0, ...row.map((s) => preview.filter((task) => task.session === s.id).length));
    return { time, r, row, most };
  });

  return (
    <section
      className={['ds-scheduled-runs', className].filter(Boolean).join(' ')}
      aria-labelledby={`${id}-title`}
      onKeyDown={(event: KeyboardEvent) => event.key === 'Escape' && moving && setMoving(null)}
    >
      <header className="ds-scheduled-runs__header">
        <h3 className="ds-scheduled-runs__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <span className="ds-scheduled-runs__sub">{t.sessions}</span>
        {agents && (
          <span className="ds-scheduled-runs__agents" aria-hidden="true">
            {agents}
          </span>
        )}
        <span className="ds-scheduled-runs__count">{t.tasks(tasks.filter((task) => !task.part || task.part.startsWith('1/')).length)}</span>
        <ToggleGroup
          type="single"
          aria-label={t.modes}
          value={mode}
          onValueChange={(value) => {
            if (!value) return;
            if (modeProp === undefined) setModeState(value as ScheduleMode);
            onModeChange?.(value as ScheduleMode);
          }}
        >
          <ToggleGroupItem value="auto">{t.auto}</ToggleGroupItem>
          <ToggleGroupItem value="manual">{t.manual}</ToggleGroupItem>
        </ToggleGroup>
      </header>
      {notice && (
        <div className={`ds-scheduled-runs__notice ds-scheduled-runs__notice--${notice.tone}`} role="status">
          {notice.tone === 'success' ? <RiCheckLine aria-hidden /> : <RiErrorWarningLine aria-hidden />}
          <p>{notice.text}</p>
          {notice.action && (
            <Button variant={notice.tone === 'success' ? 'ghost' : 'outline'} size="sm" onClick={onNoticeAction}>
              {notice.action}
            </Button>
          )}
        </div>
      )}
      <div className="ds-scheduled-runs__body">
        <div className="ds-scheduled-runs__queue" role="group" aria-labelledby={`${id}-queue`}>
          <h4 className="ds-scheduled-runs__queue-head">
            <span id={`${id}-queue`}>{t.queue}</span>
            <Badge className="ds-scheduled-runs__total">{queue.length}</Badge>
          </h4>
          {queue.length ? (
            <ul className="ds-scheduled-runs__tasks">
              {queue.map((task) => (
                <li key={task.id}>{card(task, 'queued')}</li>
              ))}
            </ul>
          ) : (
            <p className="ds-scheduled-runs__empty">
              <span className="ds-scheduled-runs__mark" aria-hidden="true">
                <RiCheckLine aria-hidden />
              </span>
              <span>{t.empty}</span>
            </p>
          )}
        </div>
        <div className="ds-scheduled-runs__week">
          <div className="ds-scheduled-runs__days" aria-hidden="true">
            {days.map((day) => (
              <Badge key={day} className="ds-scheduled-runs__day">
                {day}
              </Badge>
            ))}
          </div>
          {rows.map(({ time, row, most }) => (
            <div key={time} className="ds-scheduled-runs__row" style={{ minHeight: scheduleRowHeight(most) }}>
              <span className="ds-scheduled-runs__time">{time}</span>
              {row.map((session) => {
                const usage = sessionUsage(preview, session.id);
                const placed = preview.filter((task) => task.session === session.id);
                const target = !!moving && moving.over === session.id;
                const open = !!moving && !session.past;
                return (
                  <div
                    key={session.id}
                    className={[
                      'ds-scheduled-runs__session',
                      session.past && 'ds-scheduled-runs__session--past',
                      target && 'ds-scheduled-runs__session--target',
                      usage.state === 'over' && 'ds-scheduled-runs__session--over',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    data-session={session.id}
                    role={open ? 'button' : 'group'}
                    tabIndex={open ? 0 : undefined}
                    aria-label={open ? t.moveHere(days[session.day], time) : t.session(days[session.day], time)}
                    onMouseEnter={open ? () => setMoving({ task: moving!.task, over: session.id }) : undefined}
                    onFocus={open ? () => setMoving({ task: moving!.task, over: session.id }) : undefined}
                    onClick={open ? () => drop(session.id) : undefined}
                    onKeyDown={open ? (event: KeyboardEvent) => (event.key === 'Enter' || event.key === ' ') && (event.preventDefault(), drop(session.id)) : undefined}
                    onDragOver={
                      open
                        ? (event: DragEvent) => {
                            event.preventDefault();
                            if (moving?.over !== session.id) setMoving({ task: moving!.task, over: session.id });
                          }
                        : undefined
                    }
                    onDrop={
                      open
                        ? (event: DragEvent) => {
                            event.preventDefault();
                            drop(session.id);
                          }
                        : undefined
                    }
                  >
                    {placed.length > 0 && (
                      <ul className="ds-scheduled-runs__tasks">
                        {placed.map((task) => (
                          <li key={task.id}>{card(task, target && task.id === moved?.id ? 'ghost' : 'placed')}</li>
                        ))}
                      </ul>
                    )}
                    <span className="ds-scheduled-runs__usage" aria-hidden="true">
                      <span className={`ds-scheduled-runs__bar ds-scheduled-runs__bar--${usage.state}`} style={{ width: `${Math.min(usage.used, 100)}%` }} />
                    </span>
                    <span className="ds-scheduled-runs__used">{usage.state === 'free' ? t.free : usage.state === 'over' ? t.over(usage.used) : t.used(usage.used)}</span>
                    {target && moved && card(moved, 'lifted')}
                    {now === session.id && <span className="ds-scheduled-runs__now" aria-hidden="true" />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
