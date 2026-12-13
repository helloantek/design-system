import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { scheduleRowHeight, scheduleShareHigh, sessionUsage } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riErrorWarningLineHidden } from '../internal/remix';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-scheduled-runs*); this component renders ds-react's ScheduledRuns markup.

/** A number a task touches: "12" tests, "1" branch. */
export interface ScheduleStat {
  /** The name of an `<ng-template dsScheduledRunsIcon>`. */
  icon?: string;
  count: number | string;
  /** Read out: "12 tests". */
  label: string;
}

/** An agent task to run in a session. */
export interface ScheduleTask {
  id: string;
  title: string;
  /** Its tool's icon: the name of an `<ng-template dsScheduledRunsIcon>`. */
  icon?: string;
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

export interface ScheduleNotice {
  tone: 'success' | 'danger';
  text: string;
  action?: string;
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

type CardKind = 'queued' | 'placed' | 'ghost' | 'lifted';

/** An icon, in `currentColor`: `<ng-template dsScheduledRunsIcon="github"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsScheduledRunsIcon]' })
export class DsScheduledRunsIcon {
  /** The name tasks, stats and `agents` give. */
  readonly name = input.required<string>({ alias: 'dsScheduledRunsIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Scheduled Runs" (`<section dsScheduledRuns>`): agent tasks sorted into a week of usage-limited
 * sessions. Each task shows its agent, what it touches and how much of a session it needs; each session fills up to
 * its limit, and a big task is split across two (1/2, 2/2). Auto places everything; in Manual you pick up a task (or
 * drag it) and see the session fill before you drop it. A session over its limit says so. Icons are named templates.
 *
 *     <section dsScheduledRuns [days]="days" [times]="times" [sessions]="sessions" [tasks]="tasks" (move)="move($event)">
 *       <ng-template dsScheduledRunsIcon="github"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsScheduledRuns]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-scheduled-runs',
    '[attr.aria-labelledby]': 'id + "-title"',
    '(keydown)': 'escape($event)',
    '[attr.days]': 'null',
    '[attr.times]': 'null',
    '[attr.sessions]': 'null',
    '[attr.tasks]': 'null',
    '[attr.agents]': 'null',
    '[attr.now]': 'null',
    '[attr.mode]': 'null',
    '[attr.notice]': 'null',
    '[attr.moving]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #icon let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <ng-template #card let-task>
      <span class="ds-scheduled-runs__task-head"
        ><ng-container [ngTemplateOutlet]="icon" [ngTemplateOutletContext]="{ $implicit: task.icon }" /><strong>{{ task.title }}</strong
        >@if (task.part) {<span class="ds-scheduled-runs__part">{{ task.part }}</span>}</span
      >
      @if (task.what) {
        <span class="ds-scheduled-runs__what">{{ task.what }}</span>
      }
      <span class="ds-scheduled-runs__meta">
        @for (stat of task.stats ?? []; track stat.label) {
          <span class="ds-scheduled-runs__stat" [attr.title]="stat.label"
            ><ng-container [ngTemplateOutlet]="icon" [ngTemplateOutletContext]="{ $implicit: stat.icon }" />{{ stat.count }}</span
          >
        }
        <span dsBadge class="ds-scheduled-runs__share" [class.ds-scheduled-runs__share--high]="high(task.share)">{{ task.share }}%</span>
      </span>
    </ng-template>
    <header class="ds-scheduled-runs__header">
      <h3 class="ds-scheduled-runs__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-scheduled-runs__sub">{{ t().sessions }}</span>
      @if (agents().length > 0) {
        <span class="ds-scheduled-runs__agents" aria-hidden="true">
          @for (agent of agents(); track agent) {
            <ng-container [ngTemplateOutlet]="icon" [ngTemplateOutletContext]="{ $implicit: agent }" />
          }
        </span>
      }
      <span class="ds-scheduled-runs__count">{{ t().tasks(count()) }}</span>
      <div dsToggleGroup type="single" [attr.aria-label]="t().modes" [value]="mode()" (valueChange)="setMode($event)">
        <button dsToggle [value]="'auto'">{{ t().auto }}</button>
        <button dsToggle [value]="'manual'">{{ t().manual }}</button>
      </div>
    </header>
    @if (notice(); as n) {
      <div [class]="'ds-scheduled-runs__notice ds-scheduled-runs__notice--' + n.tone" role="status">
        @if (n.tone === 'success') {
          ${riCheckLineHidden}
        } @else {
          ${riErrorWarningLineHidden}
        }
        <p>{{ n.text }}</p>
        @if (n.action) {
          <button dsButton [variant]="n.tone === 'success' ? 'ghost' : 'outline'" size="sm" (click)="noticeAction.emit()">{{ n.action }}</button>
        }
      </div>
    }
    <div class="ds-scheduled-runs__body">
      <div class="ds-scheduled-runs__queue" role="group" [attr.aria-labelledby]="id + '-queue'">
        <h4 class="ds-scheduled-runs__queue-head">
          <span [id]="id + '-queue'">{{ t().queue }}</span>
          <span dsBadge class="ds-scheduled-runs__total">{{ queue().length }}</span>
        </h4>
        @if (queue().length > 0) {
          <ul class="ds-scheduled-runs__tasks">
            @for (task of queue(); track task.id) {
              <li>
                <button
                  type="button"
                  [class]="cardClass(task, 'queued')"
                  [attr.data-task]="task.id"
                  [attr.aria-pressed]="moving()?.task === task.id"
                  draggable="true"
                  (click)="moving.set(moving()?.task === task.id ? null : { task: task.id })"
                  (dragstart)="dragStart($event, task.id)"
                  (dragend)="moving.set(null)"
                >
                  <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: task }" />
                </button>
              </li>
            }
          </ul>
        } @else {
          <p class="ds-scheduled-runs__empty">
            <span class="ds-scheduled-runs__mark" aria-hidden="true">${riCheckLineHidden}</span>
            <span>{{ t().empty }}</span>
          </p>
        }
      </div>
      <div class="ds-scheduled-runs__week">
        <div class="ds-scheduled-runs__days" aria-hidden="true">
          @for (day of days(); track day) {
            <span dsBadge class="ds-scheduled-runs__day">{{ day }}</span>
          }
        </div>
        @for (row of rows(); track row.time) {
          <div class="ds-scheduled-runs__row" [style.min-height.px]="row.height">
            <span class="ds-scheduled-runs__time">{{ row.time }}</span>
            @for (s of row.sessions; track s.session.id) {
              <div
                [class]="s.cls"
                [attr.data-session]="s.session.id"
                [attr.role]="s.open ? 'button' : 'group'"
                [attr.tabindex]="s.open ? 0 : null"
                [attr.aria-label]="s.open ? t().moveHere(days()[s.session.day], row.time) : t().session(days()[s.session.day], row.time)"
                (mouseenter)="hover(s.open, s.session.id)"
                (focus)="hover(s.open, s.session.id)"
                (click)="s.open && drop(s.session.id)"
                (keydown)="sessionKey($event, s.open, s.session.id)"
                (dragover)="dragOver($event, s.open, s.session.id)"
                (drop)="dropEvent($event, s.open, s.session.id)"
              >
                @if (s.placed.length > 0) {
                  <ul class="ds-scheduled-runs__tasks">
                    @for (task of s.placed; track task.id) {
                      <li>
                        <div [class]="cardClass(task, s.target && task.id === moved()?.id ? 'ghost' : 'placed')" [attr.data-task]="task.id" [attr.aria-hidden]="s.target && task.id === moved()?.id ? 'true' : null">
                          <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: task }" />
                        </div>
                      </li>
                    }
                  </ul>
                }
                <span class="ds-scheduled-runs__usage" aria-hidden="true"
                  ><span [class]="'ds-scheduled-runs__bar ds-scheduled-runs__bar--' + s.usage.state" [style.width]="s.width"></span
                ></span>
                <span class="ds-scheduled-runs__used">{{ s.usedText }}</span>
                @if (s.target && moved(); as task) {
                  <div [class]="cardClass(task, 'lifted')" [attr.data-task]="task.id" aria-hidden="true">
                    <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: task }" />
                  </div>
                }
                @if (now() === s.session.id) {
                  <span class="ds-scheduled-runs__now" aria-hidden="true"></span>
                }
              </div>
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class DsScheduledRuns {
  /** The days' labels: "Tue 27". */
  readonly days = input.required<string[]>();
  /** The sessions' start times: "07:00". */
  readonly times = input.required<string[]>();
  readonly sessions = input.required<ScheduleSession[]>();
  readonly tasks = input.required<ScheduleTask[]>();
  /** The agents taking part: names of `<ng-template dsScheduledRunsIcon>`s. */
  readonly agents = input<string[]>([]);
  /** The session under way (its id): a red line marks now. */
  readonly now = input<string>();
  /** Auto or Manual; two-way bindable. */
  readonly mode = model<ScheduleMode>('manual');
  /** A note under the header: what Auto did, or a session over its limit. */
  readonly notice = input<ScheduleNotice>();
  /** The task being moved, and the session it is over; two-way bindable. */
  readonly moving = model<ScheduleMoving | null>(null);
  readonly labels = input<Partial<ScheduledRunsLabels>>({});
  /** The notice's button. */
  readonly noticeAction = output<void>();
  /** Put a task in a session. */
  readonly move = output<{ task: string; session: string }>();

  protected readonly id = uniqueId('ds-scheduled-runs');
  private readonly iconTemplates = contentChildren(DsScheduledRunsIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<ScheduledRunsLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly count = computed(() => this.tasks().filter((task) => !task.part || task.part.startsWith('1/')).length);
  protected readonly moved = computed(() => {
    const moving = this.moving();
    return moving ? this.tasks().find((task) => task.id === moving.task) : undefined;
  });
  // While a task is over a session, it shows there and the usage counts it.
  protected readonly preview = computed(() => {
    const moved = this.moved();
    const over = this.moving()?.over;
    return moved && over ? this.tasks().map((task) => (task.id === moved.id ? { ...task, session: over } : task)) : this.tasks();
  });
  protected readonly queue = computed(() => this.preview().filter((task) => !task.session));
  protected readonly rows = computed(() => {
    const preview = this.preview();
    const moving = this.moving();
    const t = this.t();
    return this.times().map((time, r) => {
      const row = this.sessions()
        .filter((s) => s.time === r)
        .sort((a, b) => a.day - b.day);
      const most = Math.max(0, ...row.map((s) => preview.filter((task) => task.session === s.id).length));
      return {
        time,
        height: scheduleRowHeight(most),
        sessions: row.map((session) => {
          const usage = sessionUsage(preview, session.id);
          const target = !!moving && moving.over === session.id;
          return {
            session,
            usage,
            target,
            open: !!moving && !session.past,
            placed: preview.filter((task) => task.session === session.id),
            width: `${Math.min(usage.used, 100)}%`,
            usedText: usage.state === 'free' ? t.free : usage.state === 'over' ? t.over(usage.used) : t.used(usage.used),
            cls: [
              'ds-scheduled-runs__session',
              session.past && 'ds-scheduled-runs__session--past',
              target && 'ds-scheduled-runs__session--target',
              usage.state === 'over' && 'ds-scheduled-runs__session--over',
            ]
              .filter(Boolean)
              .join(' '),
          };
        }),
      };
    });
  });

  protected high(share: number) {
    return scheduleShareHigh(share);
  }

  protected cardClass(task: ScheduleTask, kind: CardKind) {
    return [
      'ds-scheduled-runs__task',
      kind === 'ghost' && 'ds-scheduled-runs__task--ghost',
      kind === 'lifted' && 'ds-scheduled-runs__task--lifted',
      kind === 'queued' && this.moving()?.task === task.id && 'ds-scheduled-runs__task--picked',
    ]
      .filter(Boolean)
      .join(' ');
  }

  protected setMode(value: string | string[]) {
    if (!value || Array.isArray(value)) return;
    this.mode.set(value as ScheduleMode);
  }

  protected escape(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.moving()) this.moving.set(null);
  }

  protected dragStart(event: DragEvent, task: string) {
    event.dataTransfer?.setData('text/plain', task);
    this.moving.set({ task });
  }

  protected hover(open: boolean, session: string) {
    const moving = this.moving();
    if (open && moving && moving.over !== session) this.moving.set({ task: moving.task, over: session });
  }

  protected drop(session: string) {
    const moving = this.moving();
    if (!moving) return;
    this.move.emit({ task: moving.task, session });
    this.moving.set(null);
  }

  protected sessionKey(event: KeyboardEvent, open: boolean, session: string) {
    if (!open || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    this.drop(session);
  }

  protected dragOver(event: DragEvent, open: boolean, session: string) {
    if (!open) return;
    event.preventDefault();
    this.hover(open, session);
  }

  protected dropEvent(event: DragEvent, open: boolean, session: string) {
    if (!open) return;
    event.preventDefault();
    this.drop(session);
  }
}
