import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsPopover, DsPopoverTrigger } from '../popover/popover';
import { DsIcon } from '../slots/slots';
import {
  riArrowDownSLineHidden,
  riArrowRightSLineHidden,
  riClipboardLineHidden,
  riCloseCircleLine,
  riPauseLineIcon,
  riPlayLineIcon,
  riProgress1Line,
  riProgress2Line,
  riProgress3Line,
  riProgress4Line,
  riProgress5Line,
  riProgress6Line,
  riProgress7Line,
  riProgress8Line,
  riRefreshLineIcon,
  riTimeLineHidden,
} from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-running-now*); this component renders ds-react's RunningNow markup.

/** Where a background task stands. */
export type RunningNowStatus = 'running' | 'needs-you' | 'paused' | 'done' | 'failed';

/** One task an agent works on in the background. */
export interface RunningNowTask {
  id: string;
  /** What it is: "Refund queue". */
  title: string;
  /** The step it is on, or where it stopped: "Refunding 18 of 24 orders". */
  detail?: string;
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

const LABELS: RunningNowLabels = {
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

/** The progress icon: a pie in eighths (at least one), full when done. */
export function runningNowProgressStep(task: Pick<RunningNowTask, 'status' | 'done' | 'total'>): number {
  if (task.status === 'done') return 8;
  const share = task.total ? (task.done ?? 0) / task.total : 0;
  return Math.min(7, Math.max(1, Math.round(share * 8)));
}

/**
 * Figma pattern "Running Now" (`<div dsRunningNow>`): the work agents do in the background, from the app header. A
 * pill says what runs and what waits for you; it opens the Background tasks panel, each task with its progress, its
 * step and its count, and Pause, Resume, Retry or Open.
 *
 *     <div dsRunningNow [tasks]="tasks" (pause)="pause($event)" (resume)="resume($event)" (openTask)="show($event)"></div>
 */
@Component({
  selector: 'div[dsRunningNow]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsPopover, DsPopoverTrigger, DsBadge, DsButton, DsIcon],
  host: {
    class: 'ds-running-now',
    '[attr.tasks]': 'null',
    '[attr.open]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div dsPopover aria-label="{{ t().tasks }}" align="end" panelClass="ds-running-now__panel" [open]="open()" (openChange)="open.set($event)">
      <button type="button" dsPopoverTrigger class="ds-running-now__trigger">
        @if (running() > 0 || waiting() > 0) {
          @if (running() > 0) {
            <span class="ds-running-now__group"><span class="ds-running-now__ring"></span><strong>{{ running() }}</strong> {{ t().running }}</span>
          }
          @if (running() > 0 && waiting() > 0) {
            <span class="ds-running-now__separator" aria-hidden="true">·</span>
          }
          @if (waiting() > 0) {
            <span class="ds-running-now__group"><span class="ds-running-now__dot"></span><strong>{{ waiting() }}</strong> {{ t().needYou(waiting()) }}</span>
          }
        } @else if (paused() > 0) {
          <span class="ds-running-now__group">${riTimeLineHidden}<strong>{{ paused() }}</strong> {{ t().paused }}</span>
        } @else {
          <span class="ds-running-now__group"><span class="ds-running-now__ring ds-running-now__ring--idle"></span>{{ t().none }}</span>
        }
        ${riArrowDownSLineHidden}
      </button>
      <p class="ds-running-now__header">
        <span class="ds-running-now__heading">{{ t().tasks }}</span>&ngsp;<span>{{ tasks().length }}</span>
      </p>
      @if (tasks().length > 0) {
        <ul class="ds-running-now__tasks">
          @for (task of tasks(); track task.id) {
            <li [attr.data-task]="task.id" [class]="'ds-running-now__task ds-running-now__task--' + task.status">
              <span class="ds-running-now__progress" aria-hidden="true">
                @if (task.status === 'failed') {
                  ${riCloseCircleLine}
                } @else {
                  @switch (step(task)) {
                    @case (1) {
                      ${riProgress1Line}
                    }
                    @case (2) {
                      ${riProgress2Line}
                    }
                    @case (3) {
                      ${riProgress3Line}
                    }
                    @case (4) {
                      ${riProgress4Line}
                    }
                    @case (5) {
                      ${riProgress5Line}
                    }
                    @case (6) {
                      ${riProgress6Line}
                    }
                    @case (7) {
                      ${riProgress7Line}
                    }
                    @default {
                      ${riProgress8Line}
                    }
                  }
                }
              </span>
              <span class="ds-running-now__text">
                <span class="ds-running-now__title">{{ task.title }}</span>
                @if (task.detail !== undefined) {
                  <span class="ds-running-now__detail">{{ task.detail }}</span>
                }
              </span>
              @if (task.status === 'needs-you') {
                <span dsBadge variant="tint" color="amber">{{ t().needsYou }}</span>
              } @else if (task.total !== undefined) {
                <span class="ds-running-now__count">{{ task.done ?? 0 }}/{{ task.total }}</span>
              }
              @switch (task.status) {
                @case ('running') {
                  <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().pause(task.title)" (click)="pause.emit(task.id)">${riPauseLineIcon}</button>
                }
                @case ('paused') {
                  <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().resume(task.title)" (click)="resume.emit(task.id)">${riPlayLineIcon}</button>
                }
                @case ('failed') {
                  <button dsButton variant="ghost" size="xs" [attr.aria-label]="t().retry(task.title)" (click)="retry.emit(task.id)">${riRefreshLineIcon}</button>
                }
                @default {
                  <button dsButton [variant]="task.status === 'done' ? 'ghost' : 'outline'" size="xs" [attr.aria-label]="t().open + ' ' + task.title" (click)="openTask.emit(task.id)">{{ t().open }}</button>
                }
              }
            </li>
          }
        </ul>
        <button type="button" class="ds-running-now__all" (click)="openAll.emit()">${riClipboardLineHidden}<span>{{ t().openAll }}</span>${riArrowRightSLineHidden}</button>
      } @else {
        <div class="ds-running-now__empty">
          <p class="ds-running-now__empty-title">{{ t().emptyTitle }}</p>
          <p>{{ t().emptyText }}</p>
        </div>
      }
    </div>
  `,
})
export class DsRunningNow {
  /** The tasks, newest first. */
  readonly tasks = input<RunningNowTask[]>([]);
  /** The panel. */
  readonly open = model(false);
  readonly labels = input<Partial<RunningNowLabels>>({});

  /** Pause (running), Resume (paused) and Retry (failed), with the task's id. */
  readonly pause = output<string>();
  readonly resume = output<string>();
  readonly retry = output<string>();
  /** Open: a task that needs you, or one that is done. */
  readonly openTask = output<string>();
  /** Open Tasks: the page with all of them. */
  readonly openAll = output<void>();

  protected readonly t = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly count = (status: RunningNowStatus) => computed(() => this.tasks().filter((task) => task.status === status).length);
  protected readonly running = this.count('running');
  protected readonly waiting = this.count('needs-you');
  protected readonly paused = this.count('paused');
  protected readonly step = runningNowProgressStep;
}
