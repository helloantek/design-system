import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, input, model, output } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineHidden, riRefreshLineLead, riRobotLineHidden, riSearchLineHidden, riToolsLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-inbox*); this component renders ds-react's AgentInbox markup.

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
  /** Two lines on what it did or does. */
  summary?: string;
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

const LABELS: AgentInboxLabels = {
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

// The status: a dashed amber ring, a red cross, the Spinner or a green check (14 px; 12 px for a step).
const TASK_MARK = `
  @if (task.status === 'running') {
    <span dsSpinner size="default" [label]="t().status[task.status]" class="ds-agent-inbox__spinner"></span>
  } @else {
    <span [class]="'ds-agent-inbox__mark ds-agent-inbox__mark--' + task.status" role="img" [attr.aria-label]="t().status[task.status]">
      @if (task.status === 'done') {
        ${riCheckLineHidden}
      } @else if (task.status === 'failed') {
        ${riCloseLineHidden}
      }
    </span>
  }`;

const STEP_MARK = `
  @if (step.status === 'running') {
    <span dsSpinner size="sm" [label]="t().status[step.status]" class="ds-agent-inbox__spinner"></span>
  } @else {
    <span [class]="'ds-agent-inbox__mark ds-agent-inbox__mark--' + step.status" role="img" [attr.aria-label]="t().status[step.status]">
      @if (step.status === 'done') {
        ${riCheckLineHidden}
      } @else if (step.status === 'failed') {
        ${riCloseLineHidden}
      }
    </span>
  }`;

const META = `
  @if (task.sources !== undefined) {
    <span class="ds-agent-inbox__meta">${riSearchLineHidden}<span aria-hidden="true">{{ task.sources }}</span><span class="ds-agent-inbox__hidden">{{ t().sources(task.sources) }}</span></span>
  }
  @if (task.tools !== undefined) {
    <span class="ds-agent-inbox__meta">${riToolsLineHidden}<span aria-hidden="true">{{ task.tools }}</span><span class="ds-agent-inbox__hidden">{{ t().tools(task.tools) }}</span></span>
  }`;

const STEPS = `
  @if (task.steps && task.steps.length > 0) {
    <ol class="ds-agent-inbox__steps" [attr.aria-label]="t().steps">
      @for (step of task.steps; track $index) {
        <li [class]="'ds-agent-inbox__step ds-agent-inbox__step--' + step.status">
          ${STEP_MARK}
          <span class="ds-agent-inbox__label">{{ step.label }}</span>
          @if (step.time !== undefined) {
            <span class="ds-agent-inbox__ago">{{ step.time }}</span>
          }
        </li>
      }
    </ol>
  }`;

const ACTIONS = `
  <div class="ds-agent-inbox__actions">
    @switch (task.status) {
      @case ('needs-you') {
        <button dsButton size="sm" (click)="answer(approve, task.id)">{{ t().approve }}</button>
        <button dsButton variant="outline" size="sm" (click)="answer(reject, task.id)">{{ t().reject }}</button>
      }
      @case ('failed') {
        <button dsButton variant="outline" size="sm" (click)="answer(retry, task.id)">${riRefreshLineLead}{{ t().retry }}</button>
      }
      @default {
        <button dsButton variant="outline" size="sm" (click)="openTask.emit(task.id)">{{ t().open }}</button>
      }
    }
  </div>`;

const TITLE = `<button type="button" [id]="id + '-t-' + task.id" class="ds-agent-inbox__title" [attr.aria-expanded]="opened() === task.id" [attr.aria-controls]="opened() === task.id ? id + '-' + task.id : null" (click)="toggle(task.id)">{{ task.title }}</button>`;

/**
 * Figma pattern "Agent Inbox" (`<section dsAgentInbox>`): all your background agent tasks in one calm board. Columns
 * for Needs you, Running and Done with their counts; each task shows a two-line summary, how long it waited or ran,
 * and how many sources and tool calls it used. A task opens in place to its last steps with one next step: Approve or
 * Reject, Retry, or Open. Board or List.
 *
 *     <section dsAgentInbox [tasks]="tasks" (approve)="send($event)" (retry)="retry($event)"></section>
 */
@Component({
  selector: 'section[dsAgentInbox]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsLeadingIcon, DsSpinner, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-agent-inbox',
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.tasks]': 'null',
    '[attr.view]': 'null',
    '[attr.opened]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-agent-inbox__header">
      <h3 class="ds-agent-inbox__heading">
        <span class="ds-agent-inbox__parent">{{ t().parent }}</span><span class="ds-agent-inbox__slash" aria-hidden="true">/</span><span class="ds-agent-inbox__name" [id]="id + '-title'">{{ t().title }}</span>
      </h3>
      @if (summary()) {
        <span class="ds-agent-inbox__summary">{{ summary() }}</span>
      }
      <div dsToggleGroup type="single" [attr.aria-label]="t().view" [value]="view()" (valueChange)="setView($event)">
        <button dsToggle value="board">{{ t().board }}</button>
        <button dsToggle value="list">{{ t().list }}</button>
      </div>
    </header>
    @if (tasks().length === 0) {
      <div class="ds-agent-inbox__empty">
        ${riRobotLineHidden}
        <p class="ds-agent-inbox__empty-title">{{ t().emptyTitle }}</p>
        <p>{{ t().emptyText }}</p>
      </div>
    } @else if (view() === 'board') {
      <div class="ds-agent-inbox__board">
        @for (col of columns(); track col.column) {
          <div [class]="'ds-agent-inbox__column ds-agent-inbox__column--' + col.column">
            <h4 class="ds-agent-inbox__group">
              <span>{{ t().columns[col.column] }}</span>
              <span dsBadge variant="tint" [color]="col.column === 'needs' && col.tasks.length > 0 ? 'amber' : 'neutral'">{{ col.tasks.length }}</span>
            </h4>
            @if (col.tasks.length > 0) {
              <ul class="ds-agent-inbox__tasks">
                @for (task of col.tasks; track task.id) {
                  <li [attr.data-task]="task.id" [class]="'ds-agent-inbox__task ds-agent-inbox__task--' + task.status + (opened() === task.id ? ' ds-agent-inbox__task--open' : '')">
                    <div class="ds-agent-inbox__head">${TASK_MARK}${TITLE}</div>
                    @if (task.summary !== undefined) {
                      <p class="ds-agent-inbox__text">{{ task.summary }}</p>
                    }
                    @if (opened() === task.id) {
                      <div [id]="id + '-' + task.id" class="ds-agent-inbox__details">${STEPS}</div>
                    }
                    <div class="ds-agent-inbox__footer">
                      @if (time(task) !== undefined) {
                        <span class="ds-agent-inbox__time">{{ time(task) }}</span>
                      }
                      ${META}
                    </div>
                    @if (opened() === task.id) {
                      ${ACTIONS}
                    }
                  </li>
                }
              </ul>
            }
          </div>
        }
      </div>
    } @else {
      <div class="ds-agent-inbox__list">
        @for (col of columns(); track col.column) {
          @if (col.tasks.length > 0) {
            <div [class]="'ds-agent-inbox__section ds-agent-inbox__section--' + col.column">
              <h4 class="ds-agent-inbox__group">
                <span>{{ t().columns[col.column] }}</span>
                <span dsBadge variant="tint" [color]="col.column === 'needs' ? 'amber' : 'neutral'">{{ col.tasks.length }}</span>
              </h4>
              <ul class="ds-agent-inbox__rows">
                @for (task of col.tasks; track task.id) {
                  <li [attr.data-task]="task.id" [class]="'ds-agent-inbox__row ds-agent-inbox__row--' + task.status + (opened() === task.id ? ' ds-agent-inbox__row--open' : '')">
                    <div class="ds-agent-inbox__line">
                      ${TASK_MARK}${TITLE}
                      @if (task.summary !== undefined) {
                        <span class="ds-agent-inbox__text">{{ task.summary }}</span>
                      }
                      ${META}
                      @if (time(task) !== undefined) {
                        <span class="ds-agent-inbox__time">{{ time(task) }}</span>
                      }
                    </div>
                    @if (opened() === task.id) {
                      <div [id]="id + '-' + task.id" class="ds-agent-inbox__details">${STEPS}${ACTIONS}</div>
                    }
                  </li>
                }
              </ul>
            </div>
          }
        }
      </div>
    }
  `,
})
export class DsAgentInbox {
  /** The tasks, in the order each column lists them. */
  readonly tasks = input<AgentInboxTask[]>([]);
  /** Board or List. */
  readonly view = model<AgentInboxView>('board');
  /** The task opened in place (its id). */
  readonly opened = model<string | null>(null);
  readonly labels = input<Partial<Omit<AgentInboxLabels, 'columns' | 'status'>> & { columns?: Partial<AgentInboxLabels['columns']>; status?: Partial<AgentInboxLabels['status']> }>({});

  /** The next step of an opened task: Approve or Reject (needs you), Retry (failed), Open (running or done). */
  readonly approve = output<string>();
  readonly reject = output<string>();
  readonly retry = output<string>();
  readonly openTask = output<string>();

  protected readonly id = uniqueId('ds-agent-inbox');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private refocus: string | null = null;

  constructor() {
    // A task answered (Approve, Reject, Retry) usually moves to another column: focus follows its title.
    effect(() => {
      this.tasks();
      const task = this.refocus;
      if (task === null) return;
      this.refocus = null;
      afterNextRender(() => this.host.querySelector<HTMLElement>(`[id="${this.id}-t-${task}"]`)?.focus(), { injector: this.injector });
    });
  }

  protected answer(out: { emit: (id: string) => void }, task: string) {
    this.refocus = task;
    out.emit(task);
  }
  protected readonly t = computed<AgentInboxLabels>(() => {
    const l = this.labels();
    return { ...LABELS, ...l, columns: { ...LABELS.columns, ...l.columns }, status: { ...LABELS.status, ...l.status } };
  });
  protected readonly columns = computed(() => COLUMNS.map((column) => ({ column, tasks: this.tasks().filter((task) => agentInboxColumn(task.status) === column) })));
  protected readonly summary = computed(() => {
    const [needs, running] = this.columns().map((c) => c.tasks.length);
    const t = this.t();
    return [needs! > 0 && `${needs} ${t.needYou(needs!)}`, running! > 0 && `${running} ${t.running}`].filter(Boolean).join(' · ');
  });

  protected time(task: AgentInboxTask): string | undefined {
    const t = this.t();
    return task.status === 'failed' ? t.failed : task.status === 'needs-you' ? (task.time !== undefined ? t.waiting(task.time) : t.status['needs-you']) : task.time;
  }

  protected toggle(id: string) {
    this.opened.set(this.opened() === id ? null : id);
  }

  protected setView(value: string | string[]) {
    if (value === 'board' || value === 'list') this.view.set(value);
  }
}
