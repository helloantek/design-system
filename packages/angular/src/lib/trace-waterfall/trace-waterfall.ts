import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { formatCount, formatMoney, formatSeconds, timeAxis, traceCost, traceEnd, traceRows, traceSlowest, traceTotals } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { uniqueId } from '../internal/ids';
import { riArrowDownSLineHidden, riArrowRightSLineHidden, riCloseLineHidden, riErrorWarningLineHidden, riSparkling2FillHidden } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-trace-waterfall*); this component renders ds-react's TraceWaterfall markup.

export type TraceSpanKind = 'agent' | 'llm' | 'tool';
export type TraceSpanStatus = 'done' | 'running' | 'failed';

/** An agent, an LLM call or a tool call, with the spans it started. Times are seconds into the run. */
export interface TraceSpan {
  id: string;
  name: string;
  kind: TraceSpanKind;
  /** The model or the tool's provider ("Opus 5.5", "GitHub"). */
  detail?: string;
  /** Its 11 px logo: the name of an `<ng-template dsTraceWaterfallIcon>`. */
  icon?: string;
  start: number;
  /** Seconds it took; a running span grows until `now`, an agent without one ends with its last span. */
  duration?: number;
  status?: TraceSpanStatus;
  /** What it cost itself, in dollars (an agent's row adds its spans). */
  cost?: number;
  tokens?: number;
  /** Why it failed. */
  error?: string;
  /** What it was called with ("pnpm test checkout"). */
  input?: string;
  children?: TraceSpan[];
}

export interface TraceWaterfallLabels {
  title: string;
  live: string;
  done: string;
  failed: string;
  duration: string;
  cost: string;
  tokens: string;
  llmCalls: string;
  toolCalls: string;
  errors: string;
  span: string;
  spans: string;
  slowest: string;
  started: string;
  input: string;
  close: string;
  /** The span's kind in its details: "Tool call · GitHub". */
  kind: Record<TraceSpanKind, string>;
  /** The fold toggle's name: "Researcher: 5 spans". */
  fold: (name: string, count: number) => string;
  running: string;
  money: (amount: number) => string;
}

const LABELS: TraceWaterfallLabels = {
  title: 'Trace',
  live: 'Live',
  done: 'Done',
  failed: 'Failed',
  duration: 'Duration',
  cost: 'Cost',
  tokens: 'Tokens',
  llmCalls: 'LLM calls',
  toolCalls: 'Tool calls',
  errors: 'Errors',
  span: 'Span',
  spans: 'Spans',
  slowest: 'Slowest',
  started: 'Started',
  input: 'Input',
  close: 'Close',
  kind: { agent: 'Agent', llm: 'LLM call', tool: 'Tool call' },
  fold: (name, count) => `${name}: ${count === 1 ? '1 span' : `${count} spans`}`,
  running: 'Running',
  money: formatMoney,
};

const frac = (value: number, scale: number) => String(Math.round((value / scale) * 1e5) / 1e5);

/** A logo, in `currentColor`: `<ng-template dsTraceWaterfallIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsTraceWaterfallIcon]' })
export class DsTraceWaterfallIcon {
  /** The name spans give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsTraceWaterfallIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Trace Waterfall" (`<section dsTraceWaterfall>`): where the time and money of an agent run go. Every
 * LLM call, tool call and sub-agent is a bar on a timeline, nested under the agent that made it, with its time and
 * cost beside it. A live run grows into now; the slowest call is marked once the run is done; a failed call is red and
 * opens to its error and input; an agent folds into one row of segments with a count. Logos are named templates.
 *
 *     <section dsTraceWaterfall [task]="task" [root]="run" [now]="62" [(folded)]="folded" [(selected)]="open">
 *       <ng-template dsTraceWaterfallIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsTraceWaterfall]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsSpinner],
  host: {
    '[class]': "'ds-trace-waterfall ds-trace-waterfall--' + state()",
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.task]': 'null',
    '[attr.root]': 'null',
    '[attr.now]': 'null',
    '[attr.scale]': 'null',
    '[attr.folded]': 'null',
    '[attr.selected]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-trace-waterfall__header">
      ${riSparkling2FillHidden}
      <h3 class="ds-trace-waterfall__title" [id]="id + '-title'">{{ t().title }}</h3>
      @if (task() !== undefined) {
        <p class="ds-trace-waterfall__task">{{ task() }}</p>
      }
      <span dsBadge variant="tint" [color]="state() === 'live' ? 'blue' : state() === 'failed' ? 'red' : 'green'" class="ds-trace-waterfall__state">{{
        state() === 'live' ? t().live : state() === 'failed' ? t().failed : t().done
      }}</span>
    </header>
    <dl class="ds-trace-waterfall__stats">
      @for (stat of stats(); track stat[0]; let i = $index) {
        <div class="ds-trace-waterfall__stat">
          <dt>{{ stat[0] }}</dt>
          <dd [class.ds-trace-waterfall__errors]="i === 5 && totals().errors > 0">{{ stat[1] }}</dd>
        </div>
      }
    </dl>
    <div class="ds-trace-waterfall__waterfall">
      <div class="ds-trace-waterfall__grid" aria-hidden="true">
        @for (s of ticks(); track s) {
          <span class="ds-trace-waterfall__gridline" [style.--trace-start]="at(s)"></span>
        }
        @if (totals().running) {
          <span class="ds-trace-waterfall__now" [style.--trace-start]="at(nowAt())"></span>
        }
      </div>
      <div class="ds-trace-waterfall__axis" aria-hidden="true">
        <span class="ds-trace-waterfall__span-head">{{ t().span }}</span>
        <span class="ds-trace-waterfall__ticks">
          @for (s of ticks(); track s) {
            <span class="ds-trace-waterfall__tick" [style.--trace-start]="at(s)">{{ tickLabel(s) }}</span>
          }
        </span>
      </div>
      <ul class="ds-trace-waterfall__rows" [attr.aria-label]="t().spans">
        @for (row of rows(); track row.span.id; let index = $index) {
          <li
            [attr.data-span]="row.span.id"
            [class]="rowClass(row.span)"
            [style.--trace-depth]="row.depth"
            (click)="rowClick($event, row.span)"
          >
            <span class="ds-trace-waterfall__label">
              @if (row.span.children?.length) {
                <button
                  type="button"
                  class="ds-trace-waterfall__toggle"
                  [attr.aria-expanded]="isOpen(row.span)"
                  [attr.aria-label]="t().fold(row.span.name, row.span.children.length)"
                  tabindex="-1"
                  (click)="toggle(row.span.id)"
                >
                  @if (isOpen(row.span)) {
                    ${riArrowDownSLineHidden}
                  } @else {
                    ${riArrowRightSLineHidden}
                  }
                </button>
              } @else {
                <span class="ds-trace-waterfall__toggle" aria-hidden="true"></span>
              }
              <span class="ds-trace-waterfall__tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(row.span.icon ?? '') ?? null" /></span>
              <button
                type="button"
                [class]="'ds-trace-waterfall__name ds-trace-waterfall__name--' + row.span.kind"
                aria-haspopup="dialog"
                [attr.aria-expanded]="row.span.id === selected()"
                [attr.aria-controls]="row.span.id === selected() ? detailId : null"
                (click)="select(row.span.id)"
                (keydown)="onRowKey($event, row.span, index)"
              >
                <span class="ds-trace-waterfall__text">{{ row.span.name }}</span>
                @if (row.span.detail) {
                  <span class="ds-trace-waterfall__detail-text">{{ row.span.detail }}</span>
                }
              </button>
              @if (row.span.children?.length && !isOpen(row.span)) {
                <span dsBadge variant="tint" class="ds-trace-waterfall__count">+{{ row.span.children.length }}</span>
              }
            </span>
            <span class="ds-trace-waterfall__lane">
              <span [class]="barClass(row.span)" [style.--trace-start]="at(row.span.start)" [style.--trace-width]="at(end(row.span) - row.span.start)">
                @if (isFolded(row.span)) {
                  @for (child of row.span.children; track child.id) {
                    <span
                      [class]="'ds-trace-waterfall__segment ds-trace-waterfall__segment--' + child.kind"
                      [style.--trace-start]="segment(row.span, child.start - row.span.start)"
                      [style.--trace-width]="segment(row.span, end(child) - child.start)"
                    ></span>
                  }
                }
              </span>
              <span class="ds-trace-waterfall__figures" [style.--trace-start]="at(row.span.start)" [style.--trace-width]="at(end(row.span) - row.span.start)">
                @if (showSpinner(row.span, row.depth)) {
                  <span dsSpinner size="sm" [label]="t().running" class="ds-trace-waterfall__spinner"></span>
                }
                @if (figure(row.span); as text) {
                  <span [class]="'ds-trace-waterfall__figure' + (row.span.status === 'failed' ? ' ds-trace-waterfall__figure--failed' : '')">{{ text }}</span>
                }
                @if (row.span.status === 'failed' && row.span.kind !== 'agent') {
                  <span class="ds-trace-waterfall__error" role="img" [attr.aria-label]="t().failed">${riErrorWarningLineHidden}</span>
                }
                @if (row.span.id === slowest()) {
                  <span dsBadge variant="tint" color="amber" class="ds-trace-waterfall__slowest">{{ t().slowest }}</span>
                }
              </span>
            </span>
          </li>
        }
      </ul>
      @if (open(); as span) {
        <div
          class="ds-trace-waterfall__detail"
          [id]="detailId"
          role="dialog"
          [attr.aria-label]="span.name"
          [style.visibility]="detailTop() === null ? 'hidden' : null"
          [style.top.px]="detailTop()"
          (keydown.escape)="$event.preventDefault(); close()"
        >
          <div class="ds-trace-waterfall__detail-head">
            <span class="ds-trace-waterfall__detail-tile" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(span.icon ?? '') ?? null" /></span>
            <span class="ds-trace-waterfall__detail-who">
              <span class="ds-trace-waterfall__detail-name">{{ span.name }}</span>
              <span class="ds-trace-waterfall__detail-kind">{{ kindLabel(span) }}</span>
            </span>
            <span dsBadge variant="tint" [color]="span.status === 'failed' ? 'red' : span.status === 'running' ? 'blue' : 'green'">{{ statusLabel(span) }}</span>
            <button type="button" class="ds-trace-waterfall__close" [attr.aria-label]="t().close" (click)="close()">${riCloseLineHidden}</button>
          </div>
          <dl class="ds-trace-waterfall__numbers">
            <div>
              <dt>{{ t().duration }}</dt>
              <dd>{{ seconds(end(span) - span.start) }}</dd>
            </div>
            <div>
              <dt>{{ t().started }}</dt>
              <dd>{{ started(span) }}</dd>
            </div>
            <div>
              <dt>{{ t().cost }}</dt>
              <dd>{{ t().money(cost(span)) }}</dd>
            </div>
            @if (span.tokens !== undefined) {
              <div>
                <dt>{{ t().tokens }}</dt>
                <dd>{{ count(span.tokens) }}</dd>
              </div>
            }
          </dl>
          @if (span.status === 'failed' && span.error) {
            <p class="ds-trace-waterfall__failure">${riErrorWarningLineHidden}{{ span.error }}</p>
          }
          @if (span.input !== undefined) {
            <div class="ds-trace-waterfall__input">
              <span>{{ t().input }}</span>
              <code>{{ span.input }}</code>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DsTraceWaterfall {
  /** What the run was asked to do: "Launch the new pricing page by Friday". */
  readonly task = input<string>();
  /** The run's first agent, with every span under it. */
  readonly root = input.required<TraceSpan>();
  /** Seconds since the run started; running spans grow until then. */
  readonly now = input(0);
  /** Seconds the timeline spans; by default whole ticks past the run. */
  readonly scale = input<number>();
  /** The folded agents (span ids). Two-way: `[(folded)]`. */
  readonly folded = model<string[]>([]);
  /** The span whose details are open, or null. Two-way: `[(selected)]`. */
  readonly selected = model<string | null>(null);
  readonly labels = input<Partial<TraceWaterfallLabels>>({});

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly id = uniqueId('ds-trace-waterfall');
  protected readonly detailId = `${this.id}-detail`;
  private readonly iconTemplates = contentChildren(DsTraceWaterfallIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));

  protected readonly t = computed<TraceWaterfallLabels>(() => {
    const labels = this.labels();
    return { ...LABELS, ...labels, kind: { ...LABELS.kind, ...labels.kind } };
  });
  protected readonly totals = computed(() => traceTotals(this.root(), this.now()));
  private readonly axis = computed(() => {
    const scale = this.scale();
    return scale ? { tick: timeAxis(scale).tick, scale } : timeAxis(this.totals().duration);
  });
  protected readonly ticks = computed(() => {
    const { tick, scale } = this.axis();
    return Array.from({ length: Math.ceil(scale / tick - 1e-9) }, (_, i) => i * tick);
  });
  protected readonly rows = computed(() => traceRows(this.root(), this.folded()));
  protected readonly slowest = computed(() => (this.totals().running ? undefined : traceSlowest(this.root())));
  protected readonly state = computed(() => (this.totals().running ? 'live' : this.root().status === 'failed' ? 'failed' : 'done'));
  protected readonly open = computed(() => {
    const selected = this.selected();
    return selected ? this.rows().find((row) => row.span.id === selected)?.span : undefined;
  });
  protected readonly stats = computed(() => {
    const t = this.t();
    const totals = this.totals();
    return [
      [t.duration, formatSeconds(totals.duration)],
      [t.cost, t.money(totals.cost)],
      [t.tokens, formatCount(totals.tokens)],
      [t.llmCalls, String(totals.llmCalls)],
      [t.toolCalls, String(totals.toolCalls)],
      [t.errors, String(totals.errors)],
    ] as const;
  });
  protected readonly nowAt = computed(() => Math.min(this.now(), this.axis().scale));
  protected readonly detailTop = signal<number | null>(null);

  constructor() {
    // The details float over the waterfall's top right corner, or under the row when it sits higher than they reach.
    afterRenderEffect(() => {
      const span = this.open();
      this.rows();
      if (!span) return this.detailTop.set(null);
      const el = this.host.querySelector<HTMLElement>('.ds-trace-waterfall__waterfall');
      const row = el?.querySelector<HTMLElement>(`[data-span="${CSS.escape(span.id)}"]`);
      const detail = el?.querySelector<HTMLElement>('.ds-trace-waterfall__detail');
      if (!row || !detail) return;
      const gap = 4;
      const fits = row.offsetTop - gap >= gap + detail.offsetHeight;
      this.detailTop.set(fits ? gap : row.offsetTop + row.offsetHeight + gap);
    });
  }

  protected at(value: number) {
    return frac(value, this.axis().scale);
  }

  protected end(span: TraceSpan) {
    return traceEnd(span, this.now());
  }

  /** A fraction of an agent's own bar. */
  protected segment(agent: TraceSpan, value: number) {
    return frac(value, this.end(agent) - agent.start);
  }

  protected tickLabel(s: number) {
    return s === 0 ? '0s' : formatSeconds(s).replace(/ 00s$/, '');
  }

  protected isOpen(span: TraceSpan) {
    return (span.children?.length ?? 0) > 0 && !this.folded().includes(span.id);
  }

  protected isFolded(span: TraceSpan) {
    return span.kind === 'agent' && (span.children?.length ?? 0) > 0 && this.folded().includes(span.id);
  }

  protected rowClass(span: TraceSpan) {
    return ['ds-trace-waterfall__row', span.id === this.selected() && 'ds-trace-waterfall__row--selected', span.status === 'failed' && 'ds-trace-waterfall__row--failed'].filter(Boolean).join(' ');
  }

  protected barClass(span: TraceSpan) {
    return `ds-trace-waterfall__bar ds-trace-waterfall__bar--${span.kind === 'agent' ? 'agent' : span.kind} ds-trace-waterfall__bar--${span.status ?? 'done'}`;
  }

  protected showSpinner(span: TraceSpan, depth: number) {
    return span.status === 'running' && (depth === 0 || span.kind !== 'agent');
  }

  protected figure(span: TraceSpan) {
    const time = formatSeconds(this.end(span) - span.start);
    if (span.kind === 'agent') return this.isFolded(span) ? `${time} · ${this.t().money(traceCost(span))}` : '';
    const status = span.status ?? 'done';
    if (status === 'running') return '';
    return span.cost === undefined || status === 'failed' ? time : `${time} · ${this.t().money(span.cost)}`;
  }

  protected kindLabel(span: TraceSpan) {
    return [this.t().kind[span.kind], span.detail].filter(Boolean).join(' · ');
  }

  protected statusLabel(span: TraceSpan) {
    const t = this.t();
    return span.status === 'failed' ? t.failed : span.status === 'running' ? t.running : t.done;
  }

  protected seconds(value: number) {
    return formatSeconds(value);
  }

  protected started(span: TraceSpan) {
    return formatSeconds(span.start, true);
  }

  protected cost(span: TraceSpan) {
    return traceCost(span);
  }

  protected count(value: number) {
    return formatCount(value);
  }

  protected toggle(span: string) {
    const now = this.folded();
    this.folded.set(now.includes(span) ? now.filter((f) => f !== span) : [...now, span]);
  }

  protected select(span: string) {
    this.selected.set(this.selected() === span ? null : span);
  }

  protected rowClick(event: MouseEvent, span: TraceSpan) {
    if ((event.target as HTMLElement).closest('button')) return;
    this.select(span.id);
  }

  protected close() {
    const back = this.selected();
    this.selected.set(null);
    if (back) this.host.querySelector<HTMLElement>(`[data-span="${CSS.escape(back)}"] .ds-trace-waterfall__name`)?.focus();
  }

  protected onRowKey(event: KeyboardEvent, span: TraceSpan, index: number) {
    const all = [...this.host.querySelectorAll<HTMLButtonElement>('.ds-trace-waterfall__name')];
    const open = this.isOpen(span);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') all[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
    else if (event.key === 'Home') all[0]?.focus();
    else if (event.key === 'End') all[all.length - 1]?.focus();
    else if (event.key === 'ArrowRight' && span.children?.length && !open) this.toggle(span.id);
    else if (event.key === 'ArrowLeft' && open) this.toggle(span.id);
    else if (event.key === 'Escape' && this.selected()) this.selected.set(null);
    else return;
    event.preventDefault();
  }
}
