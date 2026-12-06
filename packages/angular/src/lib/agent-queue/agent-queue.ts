import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, booleanAttribute, computed, contentChildren, inject, input, linkedSignal, numberAttribute, output } from '@angular/core';
import { queueDepthChart } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import {
  riAddLineIcon,
  riCheckLineHidden,
  riCloseLineHidden,
  riListUnorderedHidden,
  riPauseLineIcon,
  riPauseLineLead,
  riPlayLineLead,
  riRefreshLineLead,
  riSparkling2FillHidden,
  riSubtractLineIcon,
  riTimeLineHidden,
} from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-queue*); this component renders ds-react's AgentQueue markup.

/** A job waiting for a worker. */
export interface AgentQueueJob {
  id: string;
  label: string;
  /** Its 12 px icon: the name of an `<ng-template dsAgentQueueIcon>`. */
  icon?: string;
  /** How long it has waited: "15s". */
  wait?: string;
}

/** A worker slot: a model, and the job it runs (none: idle). */
export interface AgentQueueWorker {
  id: string;
  /** Its model: "Sonnet 5.5". */
  name: string;
  /** Its 12 px logo: the name of an `<ng-template dsAgentQueueIcon>`. */
  icon?: string;
  job?: {
    label: string;
    /** How long it has run: "3.1s". */
    time?: string;
    /** How far it got, 0 to 1. */
    progress?: number;
  };
}

/** The latest job that failed. */
export interface AgentQueueFailure {
  id: string;
  job: string;
  /** Where and why: the worker, "timed out after 30s", "12s ago". */
  detail?: string[];
}

export interface AgentQueueLabels {
  title: string;
  live: string;
  paused: string;
  pause: string;
  resume: string;
  workers: string;
  fewer: string;
  more: string;
  waiting: string;
  running: string;
  throughput: string;
  perMinute: string;
  waitP95: string;
  none: string;
  nextUp: string;
  waitingAside: string;
  moreJobs: (count: number) => string;
  nothingWaiting: string;
  busy: (busy: number, total: number) => string;
  allPaused: string;
  allIdle: string;
  idle: string;
  finished: string;
  done: string;
  failed: string;
  retry: string;
  depth: string;
  depthRange: string;
  pausedLegend: string;
  /** The time axis, oldest first. */
  ticks: [string, string, string];
  /** The chart's name for screen readers. */
  depthSummary: (now: number) => string;
}

const LABELS: AgentQueueLabels = {
  title: 'Queue',
  live: 'Live',
  paused: 'Paused',
  pause: 'Pause',
  resume: 'Resume',
  workers: 'Workers',
  fewer: 'Fewer workers',
  more: 'More workers',
  waiting: 'Waiting',
  running: 'Running',
  throughput: 'Throughput',
  perMinute: '/min',
  waitP95: 'Wait p95',
  none: '—',
  nextUp: 'Next up',
  waitingAside: 'waiting',
  moreJobs: (n) => `+${n} more`,
  nothingWaiting: 'Nothing waiting',
  busy: (b, n) => `${b} of ${n} busy`,
  allPaused: 'paused',
  allIdle: 'all idle',
  idle: 'Idle',
  finished: 'Finished',
  done: 'Done',
  failed: 'Failed',
  retry: 'Retry',
  depth: 'Queue depth',
  depthRange: 'jobs waiting, last 2 min',
  pausedLegend: 'Paused by the rate limit',
  ticks: ['2m ago', '1m ago', 'now'],
  depthSummary: (n) => `Queue depth over the last 2 minutes: ${n} ${n === 1 ? 'job' : 'jobs'} waiting now`,
};

/** An icon or logo, in `currentColor`: `<ng-template dsAgentQueueIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentQueueIcon]' })
export class DsAgentQueueIcon {
  /** The name jobs and workers give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentQueueIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Queue" (`<section dsAgentQueue>`): a job queue that feeds a fixed number of agent workers: what
 * waits, what runs where, how fast it goes and how long jobs wait; what finished and failed, the latest failure with
 * Retry, and the queue depth over the last minutes. Pause or resume it, and add or remove workers. Icons are named
 * templates.
 *
 *     <section dsAgentQueue name="agent-jobs" [workers]="workers" [waiting]="16" [(paused)]="paused" (retry)="retry($event)">
 *       <ng-template dsAgentQueueIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentQueue]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsIcon, DsLeadingIcon],
  host: {
    '[class]': "'ds-agent-queue' + (isPaused() ? ' ds-agent-queue--paused' : '')",
    '[attr.aria-labelledby]': "id + '-title'",
    '[attr.name]': 'null',
    '[attr.paused]': 'null',
    '[attr.defaultPaused]': 'null',
    '[attr.notice]': 'null',
    '[attr.workers]': 'null',
    '[attr.minWorkers]': 'null',
    '[attr.maxWorkers]': 'null',
    '[attr.waiting]': 'null',
    '[attr.next]': 'null',
    '[attr.throughput]': 'null',
    '[attr.waitP95]': 'null',
    '[attr.done]': 'null',
    '[attr.failed]': 'null',
    '[attr.failure]': 'null',
    '[attr.depth]': 'null',
    '[attr.pausedFrom]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #iconOf let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <header class="ds-agent-queue__header">
      ${riListUnorderedHidden}
      <h3 class="ds-agent-queue__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (name() !== undefined) {
        <span class="ds-agent-queue__name">{{ name() }}</span>
      }
      <span dsBadge variant="tint" [color]="isPaused() ? 'amber' : 'green'">{{ isPaused() ? t().paused : t().live }}</span>
      <button dsButton variant="outline" size="sm" class="ds-agent-queue__toggle" (click)="togglePaused()">@if (isPaused()) {${riPlayLineLead}} @else {${riPauseLineLead}}{{ isPaused() ? t().resume : t().pause }}</button>
      <div class="ds-agent-queue__size" role="group" [attr.aria-labelledby]="id + '-title-size'">
        <span [id]="id + '-title-size'">{{ t().workers }}</span>
        <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().fewer" [disabled]="workers().length <= minWorkers()" (click)="workersChange.emit(workers().length - 1)">${riSubtractLineIcon}</button>
        <span class="ds-agent-queue__count" aria-live="polite">{{ workers().length }}</span>
        <button dsButton variant="ghost" size="sm" [attr.aria-label]="t().more" [disabled]="workers().length >= maxWorkers()" (click)="workersChange.emit(workers().length + 1)">${riAddLineIcon}</button>
      </div>
    </header>
    @if (isPaused() && notice() !== undefined) {
      <p class="ds-agent-queue__notice">${riTimeLineHidden}{{ notice() }}</p>
    }
    <dl class="ds-agent-queue__stats">
      <div class="ds-agent-queue__stat ds-agent-queue__stat--waiting">
        <dt>{{ t().waiting }}</dt>
        <dd><span class="ds-agent-queue__value">{{ waiting() }}</span></dd>
      </div>
      <div class="ds-agent-queue__stat">
        <dt>{{ t().running }}</dt>
        <dd><span class="ds-agent-queue__value">{{ busy() }}</span><span class="ds-agent-queue__unit">/{{ workers().length }}</span></dd>
      </div>
      <div class="ds-agent-queue__stat">
        <dt>{{ t().throughput }}</dt>
        <dd><span class="ds-agent-queue__value">{{ isPaused() ? 0 : throughput() }}</span><span class="ds-agent-queue__unit">{{ t().perMinute }}</span></dd>
      </div>
      <div class="ds-agent-queue__stat ds-agent-queue__stat--wait">
        <dt>{{ t().waitP95 }}</dt>
        <dd><span class="ds-agent-queue__value">{{ waitP95() ?? t().none }}</span></dd>
      </div>
    </dl>
    <div class="ds-agent-queue__middle">
      <div class="ds-agent-queue__next">
        <h4 class="ds-agent-queue__heading"><span>{{ t().nextUp }}</span><span class="ds-agent-queue__aside">{{ t().waitingAside }}</span></h4>
        @if (next().length === 0) {
          <p class="ds-agent-queue__nothing">{{ t().nothingWaiting }}</p>
        } @else {
          <ol class="ds-agent-queue__jobs">
            @for (job of next(); track job.id) {
              <li class="ds-agent-queue__job">
                @if (job.icon !== undefined) {
                  <span class="ds-agent-queue__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: job.icon }" /></span>
                }
                <span class="ds-agent-queue__label">{{ job.label }}</span>
                @if (job.wait !== undefined) {
                  <span class="ds-agent-queue__wait">{{ job.wait }}</span>
                }
              </li>
            }
          </ol>
          @if (more() > 0) {
            <p class="ds-agent-queue__more">{{ t().moreJobs(more()) }}</p>
          }
        }
      </div>
      <div class="ds-agent-queue__pool">
        <h4 class="ds-agent-queue__heading"><span>{{ t().workers }}</span><span class="ds-agent-queue__aside">{{ aside() }}</span></h4>
        <ul class="ds-agent-queue__workers">
          @for (worker of workers(); track worker.id) {
            <li class="ds-agent-queue__worker" [attr.data-worker]="worker.id">
              <span class="ds-agent-queue__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="iconOf" [ngTemplateOutletContext]="{ $implicit: worker.icon }" /></span>
              <span class="ds-agent-queue__model">{{ worker.name }}</span>
              @if (worker.job && !isPaused()) {
                <span class="ds-agent-queue__slot">
                  <span class="ds-agent-queue__bar" [style.width.%]="progress(worker)"></span>
                  ${riSparkling2FillHidden}
                  <span class="ds-agent-queue__label">{{ worker.job.label }}</span>
                  @if (worker.job.time !== undefined) {
                    <span class="ds-agent-queue__time">{{ worker.job.time }}</span>
                  }
                </span>
              } @else if (isPaused()) {
                <span dsBadge border class="ds-agent-queue__state">${riPauseLineIcon}{{ t().paused }}</span>
              } @else {
                <span dsBadge border class="ds-agent-queue__state">{{ t().idle }}</span>
              }
            </li>
          }
        </ul>
      </div>
      <div class="ds-agent-queue__finished">
        <h4 class="ds-agent-queue__heading"><span>{{ t().finished }}</span></h4>
        <p class="ds-agent-queue__total ds-agent-queue__total--done">
          <span class="ds-agent-queue__kind"><span class="ds-agent-queue__mark ds-agent-queue__mark--done" aria-hidden="true">${riCheckLineHidden}</span>{{ t().done }}</span>
          <span class="ds-agent-queue__value">{{ done() }}</span>
        </p>
        <p [class]="'ds-agent-queue__total ds-agent-queue__total--failed' + (failed() > 0 ? ' ds-agent-queue__total--some' : '') + (failure() ? ' ds-agent-queue__total--alert' : '')">
          <span class="ds-agent-queue__kind"><span class="ds-agent-queue__mark ds-agent-queue__mark--failed" aria-hidden="true">${riCloseLineHidden}</span>{{ t().failed }}</span>
          <span class="ds-agent-queue__value">{{ failed() }}</span>
        </p>
      </div>
    </div>
    @if (failure(); as latest) {
      <div class="ds-agent-queue__failure">
        <span class="ds-agent-queue__mark ds-agent-queue__mark--failed" role="img" [attr.aria-label]="t().failed">${riCloseLineHidden}</span>
        <p class="ds-agent-queue__failure-text">
          <span class="ds-agent-queue__failure-job">{{ latest.job }}</span>
          @if (latest.detail?.length) {
            <span class="ds-agent-queue__failure-detail">{{ latest.detail!.join(' · ') }}</span>
          }
        </p>
        <button dsButton variant="outline" size="sm" (click)="retry.emit(latest.id)">${riRefreshLineLead}{{ t().retry }}</button>
      </div>
    }
    @if (chart(); as c) {
      <div class="ds-agent-queue__depth">
        <div class="ds-agent-queue__depth-top">
          <h4 class="ds-agent-queue__heading">{{ t().depth }}</h4>
          @if (c.paused) {
            <span class="ds-agent-queue__legend">{{ t().pausedLegend }}</span>
            <span aria-hidden="true">·</span>
          }
          <span>{{ t().depthRange }}</span>
        </div>
        <div class="ds-agent-queue__chart" role="img" [attr.aria-label]="t().depthSummary(c.now.value)">
          <div class="ds-agent-queue__y" aria-hidden="true">
            <span>{{ c.max }}</span>
            <span>{{ c.max / 2 }}</span>
            <span>0</span>
          </div>
          <div class="ds-agent-queue__plot" aria-hidden="true">
            <svg viewBox="0 0 572 80" preserveAspectRatio="none">
              @if (c.paused) {
                <rect class="ds-agent-queue__band" [attr.x]="c.paused.x" [attr.width]="572 - c.paused.x" height="80" />
              }
              <path class="ds-agent-queue__grid" d="M0 0.5H572M0 40H572M0 79.5H572" />
              <path class="ds-agent-queue__area" [attr.d]="c.area" />
              <path class="ds-agent-queue__line" [attr.d]="c.line" />
              @if (c.paused) {
                <path class="ds-agent-queue__area ds-agent-queue__area--paused" [attr.d]="c.paused.area" />
                <path class="ds-agent-queue__line ds-agent-queue__line--paused" [attr.d]="c.paused.line" />
              }
            </svg>
            <span class="ds-agent-queue__dot" [style.left.%]="c.now.left" [style.top.%]="c.now.top"></span>
            <span [class]="'ds-agent-queue__now' + (c.now.below ? ' ds-agent-queue__now--below' : '')" [style.left.%]="c.now.left" [style.top.%]="c.now.top">{{ c.now.value }}</span>
          </div>
          <div class="ds-agent-queue__x" aria-hidden="true">
            @for (tick of t().ticks; track tick) {
              <span>{{ tick }}</span>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class DsAgentQueue {
  /** The queue's name, in mono: "agent-jobs". */
  readonly name = input<string | undefined>(undefined);
  /** Workers stop taking jobs; new jobs keep queueing. Two-way: `[(paused)]`. */
  readonly paused = input<boolean | undefined>(undefined);
  readonly defaultPaused = input(false, { transform: booleanAttribute });
  readonly pausedChange = output<boolean>();
  /** Why it is paused, in the amber line under the header. */
  readonly notice = input<string | undefined>(undefined);
  /** The worker slots. */
  readonly workers = input<AgentQueueWorker[]>([]);
  readonly minWorkers = input(1, { transform: (value: unknown) => numberAttribute(value, 1) });
  readonly maxWorkers = input(8, { transform: (value: unknown) => numberAttribute(value, 8) });
  /** Asks for one worker more or fewer (− and +, between `minWorkers` and `maxWorkers`). */
  readonly workersChange = output<number>();
  /** How many jobs wait in all. */
  readonly waiting = input(0, { transform: (value: unknown) => numberAttribute(value, 0) });
  /** The first jobs in line; "+N more" counts the rest of `waiting`. */
  readonly next = input<AgentQueueJob[]>([]);
  /** Jobs per minute. */
  readonly throughput = input(0, { transform: (value: unknown) => numberAttribute(value, 0) });
  /** The 95th percentile wait: "15s". */
  readonly waitP95 = input<string | undefined>(undefined);
  readonly done = input(0, { transform: (value: unknown) => numberAttribute(value, 0) });
  readonly failed = input(0, { transform: (value: unknown) => numberAttribute(value, 0) });
  /** The latest failure, with Retry (`retry`). */
  readonly failure = input<AgentQueueFailure | undefined>(undefined);
  /** Retry the failed job (its id). */
  readonly retry = output<string>();
  /** How many jobs waited over the last 2 minutes, oldest first. */
  readonly depth = input<number[]>([]);
  /** The index in `depth` the pause began at: from there the line is amber on an amber band. */
  readonly pausedFrom = input<number | undefined>(undefined);
  readonly labels = input<Partial<AgentQueueLabels>>({});

  protected readonly id = uniqueId('ds-agent-queue');
  private readonly iconTemplates = contentChildren(DsAgentQueueIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<AgentQueueLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly ownPaused = linkedSignal(() => this.defaultPaused());
  protected readonly isPaused = computed(() => this.paused() ?? this.ownPaused());
  protected readonly busy = computed(() => (this.isPaused() ? 0 : this.workers().filter((worker) => worker.job).length));
  protected readonly aside = computed(() => {
    const t = this.t(), busy = this.busy();
    return this.isPaused() ? t.allPaused : busy === 0 ? t.allIdle : t.busy(busy, this.workers().length);
  });
  protected readonly more = computed(() => this.waiting() - this.next().length);
  protected readonly chart = computed(() => queueDepthChart(this.depth(), { pausedFrom: this.isPaused() ? this.pausedFrom() : undefined }));

  protected togglePaused() {
    const paused = !this.isPaused();
    if (this.paused() === undefined) this.ownPaused.set(paused);
    this.pausedChange.emit(paused);
  }

  protected progress(worker: AgentQueueWorker) {
    return Math.round(Math.min(1, Math.max(0, worker.job?.progress ?? 0)) * 1000) / 10;
  }
}
