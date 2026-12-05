import {
  RiArrowDownSLine,
  RiArrowRightSLine,
  RiClipboardLine,
  RiCloseCircleLine,
  RiPauseLine,
  RiPlayLine,
  RiProgress1Line,
  RiProgress2Line,
  RiProgress3Line,
  RiProgress4Line,
  RiProgress5Line,
  RiProgress6Line,
  RiProgress7Line,
  RiProgress8Line,
  RiRefreshLine,
  RiTimeLine,
} from '@remixicon/react';
import { useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Popover } from '../Popover';

// Styles live in @helloantek/ds-css (classes ds-running-now*); this component only renders the markup.

/** Where a background task stands. */
export type RunningNowStatus = 'running' | 'needs-you' | 'paused' | 'done' | 'failed';

/** One task an agent works on in the background. */
export interface RunningNowTask {
  id: string;
  /** What it is: "Refund queue". */
  title: string;
  /** The step it is on, or where it stopped: "Refunding 18 of 24 orders". */
  detail?: ReactNode;
  status: RunningNowStatus;
  /** Steps done and in all, for the count ("3/4") and the progress icon. */
  done?: number;
  total?: number;
}

export interface RunningNowLabels {
  running: string;
  needYou: (count: number) => string;
  paused: string;
  none: string;
  tasks: string;
  needsYou: string;
  pause: (title: string) => string;
  resume: (title: string) => string;
  retry: (title: string) => string;
  open: string;
  openAll: string;
  emptyTitle: string;
  emptyText: string;
}

const defaultLabels: RunningNowLabels = {
  running: 'running',
  needYou: (n) => (n === 1 ? 'needs you' : 'need you'),
  paused: 'paused',
  none: 'No tasks running',
  tasks: 'Background tasks',
  needsYou: 'Needs you',
  pause: (title) => `Pause ${title}`,
  resume: (title) => `Resume ${title}`,
  retry: (title) => `Retry ${title}`,
  open: 'Open',
  openAll: 'Open Tasks',
  emptyTitle: 'No tasks running',
  emptyText: 'Work you hand to an agent shows up here.',
};

const PROGRESS = [RiProgress1Line, RiProgress2Line, RiProgress3Line, RiProgress4Line, RiProgress5Line, RiProgress6Line, RiProgress7Line, RiProgress8Line];

/** The progress icon: a pie in eighths (at least one), full when done, a cross when failed. */
export function progressStep(task: Pick<RunningNowTask, 'status' | 'done' | 'total'>): number {
  if (task.status === 'done') return 8;
  const share = task.total ? (task.done ?? 0) / task.total : 0;
  return Math.min(7, Math.max(1, Math.round(share * 8)));
}

export interface RunningNowProps {
  /** The tasks, newest first. */
  tasks?: RunningNowTask[];
  /** Pause (running), Resume (paused) and Retry (failed), with the task's id. */
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** Open: a task that needs you, or one that is done. */
  onOpen?: (id: string) => void;
  /** Open Tasks: the page with all of them. */
  onOpenAll?: () => void;
  /** The panel; controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<RunningNowLabels>;
  className?: string;
}

/**
 * The work agents do in the background, from the app header: a pill says what runs and what waits for you; it opens
 * the Background tasks panel, each task with its progress, its step and its count, and Pause, Resume, Retry or Open.
 */
export function RunningNow({ tasks = [], onPause, onResume, onRetry, onOpen, onOpenAll, open: openProp, defaultOpen = false, onOpenChange, labels: labelsProp = {}, className }: RunningNowProps) {
  const t = { ...defaultLabels, ...labelsProp };
  const [own, setOwn] = useState(defaultOpen);
  const open = openProp ?? own;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOwn(next);
    onOpenChange?.(next);
  };
  const count = (status: RunningNowStatus) => tasks.filter((task) => task.status === status).length;
  const running = count('running');
  const waiting = count('needs-you');
  const paused = count('paused');

  const summary =
    running > 0 || waiting > 0 ? (
      <>
        {running > 0 && (
          <span className="ds-running-now__group">
            <span className="ds-running-now__ring" />
            <strong>{running}</strong> {t.running}
          </span>
        )}
        {running > 0 && waiting > 0 && (
          <span className="ds-running-now__separator" aria-hidden="true">
            ·
          </span>
        )}
        {waiting > 0 && (
          <span className="ds-running-now__group">
            <span className="ds-running-now__dot" />
            <strong>{waiting}</strong> {t.needYou(waiting)}
          </span>
        )}
      </>
    ) : paused > 0 ? (
      <span className="ds-running-now__group">
        <RiTimeLine aria-hidden />
        <strong>{paused}</strong> {t.paused}
      </span>
    ) : (
      <span className="ds-running-now__group">
        <span className="ds-running-now__ring ds-running-now__ring--idle" />
        {t.none}
      </span>
    );

  const action = (task: RunningNowTask) => {
    switch (task.status) {
      case 'running':
        return <Button variant="ghost" size="xs" icon={<RiPauseLine />} aria-label={t.pause(task.title)} onClick={() => onPause?.(task.id)} />;
      case 'paused':
        return <Button variant="ghost" size="xs" icon={<RiPlayLine />} aria-label={t.resume(task.title)} onClick={() => onResume?.(task.id)} />;
      case 'failed':
        return <Button variant="ghost" size="xs" icon={<RiRefreshLine />} aria-label={t.retry(task.title)} onClick={() => onRetry?.(task.id)} />;
      default:
        return (
          <Button variant={task.status === 'done' ? 'ghost' : 'outline'} size="xs" aria-label={`${t.open} ${task.title}`} onClick={() => onOpen?.(task.id)}>
            {t.open}
          </Button>
        );
    }
  };

  return (
    <div className={['ds-running-now', className].filter(Boolean).join(' ')}>
      <Popover
        className="ds-running-now__panel"
        aria-label={t.tasks}
        align="end"
        open={open}
        onOpenChange={setOpen}
        trigger={
          <button type="button" className="ds-running-now__trigger">
            {summary}
            <RiArrowDownSLine aria-hidden />
          </button>
        }
      >
        <p className="ds-running-now__header">
          <span className="ds-running-now__heading">{t.tasks}</span> <span>{tasks.length}</span>
        </p>
        {tasks.length > 0 ? (
          <>
            <ul className="ds-running-now__tasks">
              {tasks.map((task) => {
                const Progress = task.status === 'failed' ? RiCloseCircleLine : PROGRESS[progressStep(task) - 1];
                return (
                  <li key={task.id} data-task={task.id} className={`ds-running-now__task ds-running-now__task--${task.status}`}>
                    <span className="ds-running-now__progress" aria-hidden="true">
                      <Progress />
                    </span>
                    <span className="ds-running-now__text">
                      <span className="ds-running-now__title">{task.title}</span>
                      {task.detail !== undefined && <span className="ds-running-now__detail">{task.detail}</span>}
                    </span>
                    {task.status === 'needs-you' ? (
                      <Badge variant="tint" color="amber">
                        {t.needsYou}
                      </Badge>
                    ) : (
                      task.total !== undefined && <span className="ds-running-now__count">{`${task.done ?? 0}/${task.total}`}</span>
                    )}
                    {action(task)}
                  </li>
                );
              })}
            </ul>
            <button type="button" className="ds-running-now__all" onClick={onOpenAll}>
              <RiClipboardLine aria-hidden />
              <span>{t.openAll}</span>
              <RiArrowRightSLine aria-hidden />
            </button>
          </>
        ) : (
          <div className="ds-running-now__empty">
            <p className="ds-running-now__empty-title">{t.emptyTitle}</p>
            <p>{t.emptyText}</p>
          </div>
        )}
      </Popover>
    </div>
  );
}
