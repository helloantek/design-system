import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
import { formatRecapSpan, RECAP_CHART, recapCounts, recapCurve, type RecapStatus } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riCloseLineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-agent-recap*); this component renders ds-react's AgentRecap markup.

export type { RecapStatus };

/** Something an agent did, or got stuck on, while you were away. */
export interface RecapItem {
  id: string;
  title: string;
  /** The tool's icon: the name of an `<ng-template dsAgentRecapIcon>`. */
  icon?: string;
  /** One line on it: "Over the $200 auto-approve limit". */
  detail?: string;
  /** When, as shown: "2:14 AM". */
  time: string;
  /** When, in minutes after the recap's start (places its peak). */
  at: number;
  /** How busy it was, 0–1 of the chart's height. */
  size?: number;
  status: RecapStatus;
  /** What pointing at its peak says. */
  summary?: string;
  /** Its buttons, the last one the main action: "Review", "Approve". */
  actions?: string[];
  /** What a person did about it: "Approved". */
  acted?: string;
}

export interface AgentRecapLabels {
  title: string;
  since: (time: string) => string;
  done: string;
  needs: (count: number) => string;
  failed: string;
  columnNeeds: string;
  columnFailed: string;
  columnDone: string;
  peak: (item: RecapItem) => string;
  activity: string;
}

const LABELS: AgentRecapLabels = {
  title: 'While you were away',
  since: (time) => `Since ${time}`,
  done: 'done',
  needs: (count) => (count === 1 ? 'needs you' : 'need you'),
  failed: 'failed',
  columnNeeds: 'Needs you',
  columnFailed: 'Failed',
  columnDone: 'Done',
  peak: (item) => `${item.time}: ${item.title}`,
  activity: 'Activity while you were away',
};

const COLUMNS: RecapStatus[] = ['needs', 'failed', 'done'];
const pct = (x: number) => `${Math.round((x / RECAP_CHART.width) * 100000) / 1000}%`;

/** A tool's icon, in `currentColor`: `<ng-template dsAgentRecapIcon="slack"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsAgentRecapIcon]' })
export class DsAgentRecapIcon {
  /** The name items give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsAgentRecapIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Agent Recap" (`<section dsAgentRecap>`): what the agents did while you were away. The night is a
 * small activity chart with a peak per event, its dot coloured by how it ended; under it a board of what needs you,
 * what failed and what's done, each acted on right on the card. Pointing at a peak shows that moment; a quiet night
 * says so instead of a board. Icons are named templates.
 *
 *     <section dsAgentRecap since="6:40 PM" [span]="810" [axis]="axis" [items]="items" (action)="act($event)">
 *       <ng-template dsAgentRecapIcon="slack"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsAgentRecap]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton],
  host: {
    class: 'ds-agent-recap',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.since]': 'null',
    '[attr.span]': 'null',
    '[attr.axis]': 'null',
    '[attr.items]': 'null',
    '[attr.quiet]': 'null',
    '[attr.limit]': 'null',
    '[attr.peak]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #mark let-status>
      <span [class]="'ds-agent-recap__mark ds-agent-recap__mark--' + status" aria-hidden="true">
        @if (status === 'done') {
          ${riCheckLineHidden}
        } @else if (status === 'failed') {
          ${riCloseLineHidden}
        }
      </span>
    </ng-template>
    <header class="ds-agent-recap__header">
      <div class="ds-agent-recap__heading">
        <h3 class="ds-agent-recap__title" [id]="id + '-title'">{{ t().title }}</h3>
        <span class="ds-agent-recap__since">{{ t().since(since()) }}<span dsBadge class="ds-agent-recap__span">{{ spanText() }}</span></span>
      </div>
      <span class="ds-agent-recap__counts">
        <span [class]="countClass('done', counts().done)"><strong>{{ counts().done }}</strong>{{ t().done }}</span>
        <span [class]="countClass('needs', counts().needs)"><strong>{{ counts().needs }}</strong>{{ t().needs(counts().needs) }}</span>
        <span [class]="countClass('failed', counts().failed)"><strong>{{ counts().failed }}</strong>{{ t().failed }}</span>
      </span>
    </header>
    <div [class]="isQuiet() ? 'ds-agent-recap__body ds-agent-recap__body--quiet' : 'ds-agent-recap__body'">
      <div class="ds-agent-recap__activity" role="group" [attr.aria-label]="t().activity">
        <div class="ds-agent-recap__grid"></div>
        <svg class="ds-agent-recap__chart" [attr.viewBox]="viewBox" preserveAspectRatio="none" aria-hidden="true">
          <path class="ds-agent-recap__area" [attr.d]="curve().area" />
          <path class="ds-agent-recap__line" [attr.d]="curve().line" />
        </svg>
        @for (dot of curve().dots; track dot.event.id) {
          <button
            type="button"
            [class]="'ds-agent-recap__dot ds-agent-recap__dot--' + dot.event.status"
            [style.left]="pct(dot.x)"
            [style.top.px]="dot.y"
            [attr.aria-label]="t().peak(dot.event)"
            [attr.aria-describedby]="peak() === dot.event.id && dot.event.summary ? id + '-peak' : null"
            (mouseenter)="peak.set(dot.event.id)"
            (mouseleave)="peak.set(null)"
            (focus)="peak.set(dot.event.id)"
            (blur)="peak.set(null)"
          ></button>
        }
        @if (shown(); as s) {
          <div class="ds-agent-recap__peak" role="tooltip" [id]="id + '-peak'" [style.right]="'calc(100% - ' + pct(s.x) + ' + 12.5px)'" [style.top.px]="s.y - 8.5">
            <span class="ds-agent-recap__peak-head">
              <ng-container [ngTemplateOutlet]="mark" [ngTemplateOutletContext]="{ $implicit: s.event.status }" />
              <strong>{{ s.event.time }}</strong>
            </span>
            <p>{{ s.event.summary }}</p>
          </div>
        }
        @if (axis(); as labels) {
          <div class="ds-agent-recap__axis" aria-hidden="true">
            @for (label of labels; track label) {
              <span>{{ label }}</span>
            }
          </div>
        }
      </div>
      @if (isQuiet()) {
        <p class="ds-agent-recap__quiet">
          <ng-container [ngTemplateOutlet]="mark" [ngTemplateOutletContext]="{ $implicit: 'done' }" />
          <span>{{ quiet() }}</span>
        </p>
      } @else {
        <div class="ds-agent-recap__board">
          @for (status of columns; track status) {
            <div [class]="'ds-agent-recap__column ds-agent-recap__column--' + status" role="group" [attr.aria-labelledby]="id + '-' + status">
              <h4 class="ds-agent-recap__column-head">
                <ng-container [ngTemplateOutlet]="mark" [ngTemplateOutletContext]="{ $implicit: status }" />
                <span [id]="id + '-' + status">{{ columnName(status) }}</span>
                <span dsBadge class="ds-agent-recap__total">{{ column(status).length }}</span>
              </h4>
              @if (column(status).length > 0) {
                <ul class="ds-agent-recap__items">
                  @for (item of column(status).slice(0, limit()); track item.id) {
                    <li [class]="item.acted ? 'ds-agent-recap__item ds-agent-recap__item--acted' : 'ds-agent-recap__item'" [attr.data-item]="item.id">
                      <span class="ds-agent-recap__item-head"
                        ><ng-container [ngTemplateOutlet]="icons().get(item.icon ?? '') ?? null" /><strong>{{ item.title }}</strong></span
                      >
                      <span class="ds-agent-recap__meta">
                        <span class="ds-agent-recap__detail">{{ item.detail }}</span>
                        <span class="ds-agent-recap__time">{{ item.time }}</span>
                      </span>
                      <span class="ds-agent-recap__actions">
                        @if (item.acted) {
                          <ng-container [ngTemplateOutlet]="mark" [ngTemplateOutletContext]="{ $implicit: 'done' }" />
                          <span class="ds-agent-recap__acted">{{ item.acted }}</span>
                        }
                        @for (label of item.actions ?? []; track label; let last = $last) {
                          <button dsButton [variant]="status !== 'done' && last ? 'outline' : 'ghost'" size="sm" (click)="action.emit({ item: item.id, action: label })">
                            {{ label }}
                          </button>
                        }
                      </span>
                    </li>
                  }
                </ul>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DsAgentRecap {
  /** When the recap starts: "6:40 PM". */
  readonly since = input.required<string>();
  /** How long it covers, in minutes. */
  readonly span = input.required<number>();
  /** The axis' labels, spread from start to end. */
  readonly axis = input<string[]>();
  readonly items = input.required<RecapItem[]>();
  /** Said instead of the board when nothing needs you and nothing failed. */
  readonly quiet = input<string>();
  /** Cards shown per column (the newest). */
  readonly limit = input(3);
  /** The event whose peak is pointed at (its id). */
  readonly peak = model<string | null>(null);
  readonly labels = input<Partial<AgentRecapLabels>>({});

  /** A card's button. */
  readonly action = output<{ item: string; action: string }>();

  protected readonly id = uniqueId('ds-agent-recap');
  protected readonly columns = COLUMNS;
  protected readonly viewBox = `0 0 ${RECAP_CHART.width} ${RECAP_CHART.height}`;
  protected readonly pct = pct;
  private readonly iconTemplates = contentChildren(DsAgentRecapIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<AgentRecapLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly counts = computed(() => recapCounts(this.items()));
  protected readonly curve = computed(() => recapCurve(this.items(), this.span()));
  protected readonly spanText = computed(() => formatRecapSpan(this.span()));
  protected readonly isQuiet = computed(() => this.quiet() !== undefined && this.counts().needs === 0 && this.counts().failed === 0);
  protected readonly shown = computed(() => {
    const dot = this.curve().dots.find((d) => d.event.id === this.peak());
    return dot?.event.summary ? dot : null;
  });

  protected countClass(key: string, n: number) {
    return ['ds-agent-recap__count', `ds-agent-recap__count--${key}`, n === 0 && 'ds-agent-recap__count--none'].filter(Boolean).join(' ');
  }

  protected column(status: RecapStatus) {
    return this.items().filter((item) => item.status === status);
  }

  protected columnName(status: RecapStatus) {
    const t = this.t();
    return status === 'needs' ? t.columnNeeds : status === 'failed' ? t.columnFailed : t.columnDone;
  }
}
