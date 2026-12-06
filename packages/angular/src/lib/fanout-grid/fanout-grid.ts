import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model, numberAttribute, output, signal } from '@angular/core';
import { fanoutCounts, fanoutKeyTarget, fanoutTipPlace, type FanoutStatus } from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowRightLineTrail, riCheckLineHidden, riCloseLineHidden, riGitForkLineHidden, riPlayFillHidden, riRefreshLineHidden, riRefreshLineLead, riTimeLineHidden } from '../internal/remix';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-fanout-grid*); this component renders ds-react's FanoutGrid markup.

export type FanoutTaskStatus = FanoutStatus;

/** One task of the job: a cell on the grid. */
export interface FanoutTask {
  id: string;
  status: FanoutTaskStatus;
  /** What it works on, the title of its card: "Lead #58 · Initech". */
  label?: string;
  /** What happened: "No company website found after 2 tries." */
  detail?: string;
  /** Its model, cost and time: ["Haiku 5.5", "$0.01", "4.2s"]. */
  meta?: string[];
}

export interface FanoutGridLabels {
  title: string;
  tasks: string;
  /** Each status, in the legend and for screen readers. */
  status: Record<FanoutTaskStatus, string>;
  /** A cell without a label. */
  task: (index: number) => string;
  /** The progress: "/ 240". */
  of: (total: number) => string;
  /** Some tasks failed and the rest are done. */
  failedCount: (failed: number) => string;
  /** All done. */
  doneIn: (duration: string) => string;
  /** Retry while tasks still run, and once the rest are done. */
  retryFailed: string;
  retryCount: (failed: number) => string;
  openResults: string;
}

const LABELS: FanoutGridLabels = {
  title: 'Fan-out',
  tasks: 'Tasks',
  status: { done: 'done', running: 'running', retrying: 'retrying', failed: 'failed', waiting: 'waiting' },
  task: (i) => `Task ${i + 1}`,
  of: (n) => `/ ${n}`,
  failedCount: (n) => `${n} failed`,
  doneIn: (d) => `Done in ${d}`,
  retryFailed: 'Retry failed',
  retryCount: (n) => `Retry ${n} failed`,
  openResults: 'Open results',
};

/** The legend's order. */
const ORDER: FanoutTaskStatus[] = ['done', 'running', 'retrying', 'failed', 'waiting'];

/**
 * Figma pattern "Fan-out Grid" (`<section dsFanoutGrid>`): one agent hands a big job to many workers; every task is a
 * cell on a live grid that fills in as they get through it. The header sums up progress, cost and the time left; the
 * legend counts each status; Retry failed sends the failed ones again; hovering or focusing a cell opens its card.
 *
 *     <section dsFanoutGrid job="Enrich 240 leads" [tasks]="tasks" cost="$1.77" left="~8.6s left" (retry)="retry($event)"></section>
 */
@Component({
  selector: 'section[dsFanoutGrid]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsLeadingIcon, DsTrailingIcon],
  host: {
    class: 'ds-fanout-grid',
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.job]': 'null',
    '[attr.tasks]': 'null',
    '[attr.columns]': 'null',
    '[attr.cost]': 'null',
    '[attr.left]': 'null',
    '[attr.duration]': 'null',
    '[attr.opened]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-fanout-grid__header">
      ${riGitForkLineHidden}
      <h3 class="ds-fanout-grid__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (job() !== undefined) {
        <span class="ds-fanout-grid__job">{{ job() }}</span>
      }
      <p class="ds-fanout-grid__progress">
        <span class="ds-fanout-grid__value">{{ counts().done }}</span>
        <span>{{ t().of(counts().total) }}</span>
        @if (cost() !== undefined) {
          <span class="ds-fanout-grid__value">{{ cost() }}</span>
        }
        @if (status(); as s) {
          <span [class]="'ds-fanout-grid__status' + s.tone">{{ s.text }}</span>
        }
      </p>
    </header>
    <div class="ds-fanout-grid__body">
      <div class="ds-fanout-grid__field" (mouseleave)="onMouseLeave()">
        <div class="ds-fanout-grid__grid" role="grid" [attr.aria-label]="t().tasks" (keydown)="onKeyDown($event)" (focusout)="onFocusOut($event)">
          @for (row of rows(); track $index; let r = $index) {
            <div class="ds-fanout-grid__row" role="row">
              @for (task of row; track task.id; let c = $index) {
                <span
                  [class]="'ds-fanout-grid__cell ds-fanout-grid__cell--' + task.status + (task.id === opened() ? ' ds-fanout-grid__cell--open' : '')"
                  role="gridcell"
                  [attr.data-task]="task.id"
                  [attr.tabindex]="r * columns() + c === focus() ? 0 : -1"
                  [attr.aria-label]="(task.label ?? t().task(r * columns() + c)) + ': ' + t().status[task.status]"
                  [attr.aria-describedby]="task.id === opened() ? id + '-tip' : null"
                  (mouseenter)="setOpened(task.id)"
                  (focus)="onCellFocus(r * columns() + c, task.id)"
                ></span>
              }
            </div>
          }
        </div>
        @if (open(); as o) {
          <div class="ds-fanout-grid__tip" role="tooltip" [id]="id + '-tip'" [style.left.px]="o.left" [style.top.px]="o.top">
            <p class="ds-fanout-grid__tip-title">
              <span [class]="'ds-fanout-grid__mark ds-fanout-grid__mark--' + o.task.status" role="img" [attr.aria-label]="t().status[o.task.status]">
                @switch (o.task.status) {
                  @case ('done') {
                    ${riCheckLineHidden}
                  }
                  @case ('running') {
                    ${riPlayFillHidden}
                  }
                  @case ('retrying') {
                    ${riRefreshLineHidden}
                  }
                  @case ('failed') {
                    ${riCloseLineHidden}
                  }
                  @default {
                    ${riTimeLineHidden}
                  }
                }
              </span>
              <span class="ds-fanout-grid__tip-label">{{ o.task.label ?? t().task(o.index) }}</span>
            </p>
            @if (o.task.detail !== undefined) {
              <p class="ds-fanout-grid__tip-text">{{ o.task.detail }}</p>
            }
            @if (o.task.meta?.length) {
              <p class="ds-fanout-grid__meta">
                @for (item of o.task.meta; track $index) {
                  <span>{{ item }}</span>
                }
              </p>
            }
          </div>
        }
      </div>
      <div class="ds-fanout-grid__legend">
        <ul class="ds-fanout-grid__counts">
          @for (s of legend(); track s) {
            <li class="ds-fanout-grid__count" [attr.data-status]="s">
              <span [class]="'ds-fanout-grid__swatch ds-fanout-grid__cell--' + s" aria-hidden="true"></span>
              <span class="ds-fanout-grid__value">{{ counts()[s] }}</span>
              <span>{{ t().status[s] }}</span>
            </li>
          }
        </ul>
        @if (counts().failed > 0) {
          <button dsButton variant="outline" size="sm" class="ds-fanout-grid__action" (click)="retry.emit(failedIds())">${riRefreshLineLead}{{ counts().finished ? t().retryCount(counts().failed) : t().retryFailed }}</button>
        } @else if (counts().finished && tasks().length > 0) {
          <button dsButton variant="outline" size="sm" class="ds-fanout-grid__action" (click)="openResults.emit()">{{ t().openResults }}${riArrowRightLineTrail}</button>
        }
      </div>
    </div>
  `,
})
export class DsFanoutGrid {
  /** The job handed out: "Enrich 240 leads". */
  readonly job = input<string>();
  /** Every task, in order: a cell each, `columns` to a row. */
  readonly tasks = input<FanoutTask[]>([]);
  readonly columns = input(40, { transform: (value: unknown) => numberAttribute(value, 40) });
  /** What it cost so far: "$1.77". */
  readonly cost = input<string>();
  /** While tasks wait, run or retry: the time left, "~8.6s left". */
  readonly left = input<string>();
  /** Once all are done: how long it took, "2m 14s". */
  readonly duration = input<string>();
  /** The task whose card is open (hovered or focused). Two-way: `[(opened)]`. */
  readonly opened = model<string | null>(null);
  readonly labels = input<Partial<Omit<FanoutGridLabels, 'status'>> & { status?: Partial<FanoutGridLabels['status']> }>({});

  /** Retry failed: the failed tasks' ids. */
  readonly retry = output<string[]>();
  /** Open results, once all are done. */
  readonly openResults = output<void>();

  protected readonly id = uniqueId('ds-fanout-grid');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly ownFocus = signal(0);

  protected readonly t = computed<FanoutGridLabels>(() => {
    const l = this.labels();
    return { ...LABELS, ...l, status: { ...LABELS.status, ...l.status } };
  });
  protected readonly counts = computed(() => fanoutCounts(this.tasks()));
  protected readonly focus = computed(() => Math.min(Math.max(0, this.ownFocus()), Math.max(0, this.tasks().length - 1)));
  protected readonly rows = computed(() => {
    const tasks = this.tasks(), columns = this.columns(), rows: FanoutTask[][] = [];
    for (let i = 0; i < tasks.length; i += columns) rows.push(tasks.slice(i, i + columns));
    return rows;
  });
  protected readonly open = computed(() => {
    const index = this.tasks().findIndex((task) => task.id === this.opened());
    if (index < 0) return null;
    return { task: this.tasks()[index], index, ...fanoutTipPlace(index, { columns: this.columns() }) };
  });
  protected readonly legend = computed(() => ORDER.filter((s) => this.counts()[s] > 0));
  protected readonly failedIds = computed(() => this.tasks().filter((task) => task.status === 'failed').map((task) => task.id));
  protected readonly status = computed(() => {
    const c = this.counts(), t = this.t();
    if (!c.finished) return this.left() === undefined ? null : { text: this.left()!, tone: '' };
    if (c.failed > 0) return { text: t.failedCount(c.failed), tone: ' ds-fanout-grid__status--failed' };
    return this.duration() === undefined ? null : { text: t.doneIn(this.duration()!), tone: ' ds-fanout-grid__status--done' };
  });

  protected setOpened(id: string | null) {
    if (id !== this.opened()) this.opened.set(id);
  }

  protected onCellFocus(index: number, id: string) {
    this.ownFocus.set(index);
    this.setOpened(id);
  }

  protected onMouseLeave() {
    if (!this.host.querySelector('.ds-fanout-grid__grid')?.contains(document.activeElement)) this.setOpened(null);
  }

  protected onFocusOut(event: FocusEvent) {
    if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) this.setOpened(null);
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.opened() !== null) {
      event.preventDefault();
      this.setOpened(null);
      return;
    }
    const next = fanoutKeyTarget(this.focus(), event.key, { columns: this.columns(), count: this.tasks().length }, event.ctrlKey || event.metaKey);
    if (next === null) return;
    event.preventDefault();
    this.ownFocus.set(next);
    this.host.querySelectorAll<HTMLElement>('[role="gridcell"]')[next]?.focus();
  }
}
