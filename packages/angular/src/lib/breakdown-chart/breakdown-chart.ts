import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model } from '@angular/core';
import { breakdownStack, breakdownTicks } from '@helloantek/ds-core';
import { DsChartTooltip } from '../chart/chart';
import { uniqueId } from '../internal/ids';
import { DsSelect, type SelectOption } from '../select/select';

// Styles live in @helloantek/ds-css (classes ds-breakdown-chart*); this component renders ds-react's BreakdownChart markup.

/** How each bar is split: "Urgent", "High"… in the order they stack, bottom first. */
export interface BreakdownSegment {
  id: string;
  label: string;
  /** Any CSS colour (the drafts use the palette's solid colours, and `var(--ds-border)` for "None"). */
  color?: string;
}

/** One bar and one row of the table: a slice ("Done") with its total and its parts by segment. */
export interface BreakdownRow {
  id: string;
  label: string;
  /** Its icon: the name of an `<ng-template dsBreakdownChartIcon>`. */
  icon?: string;
  /** Its value per segment id; without segments, `total` alone. */
  parts?: Record<string, number>;
  /** Its total (defaults to the sum of its parts). */
  total?: number;
}

export interface BreakdownChartLabels {
  measure: string;
  slice: string;
  segment: string;
  /** A bar read out: "Done, 96 tasks". */
  bar: (row: string, total: number, unit: string) => string;
}

const LABELS: BreakdownChartLabels = {
  measure: 'Measure',
  slice: 'Slice',
  segment: 'Segment',
  bar: (row, total, unit) => `${row}, ${total} ${unit}`,
};

const PLOT = 150;
const pct = (v: number) => Math.round(v * 100000) / 1000;

/** A row's icon, in `currentColor`: `<ng-template dsBreakdownChartIcon="check"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsBreakdownChartIcon]' })
export class DsBreakdownChartIcon {
  /** The name rows give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsBreakdownChartIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Breakdown Chart" (`<section dsBreakdownChart>`): a count split two ways at once. Pick what to
 * measure, what each bar is (slice) and how each bar is split (segment); the bars stack the segments in category
 * colours, and the table under them holds the same numbers. Pointing at a bar (or focusing it) lights its row in the
 * table and shows its breakdown; with no segment the bars are one colour; with nothing to count the plot says so.
 *
 *     <section dsBreakdownChart title="Sprint 24" unit="tasks" [measures]="measures" [slices]="slices" [segmentOptions]="options"
 *              sliceLabel="Status" measureLabel="Tasks" [segments]="priorities" [rows]="statuses">
 *       <ng-template dsBreakdownChartIcon="check"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsBreakdownChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsChartTooltip, DsSelect],
  host: {
    class: 'ds-breakdown-chart',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.title]': 'null',
    '[attr.unit]': 'null',
    '[attr.total]': 'null',
    '[attr.measures]': 'null',
    '[attr.measure]': 'null',
    '[attr.slices]': 'null',
    '[attr.slice]': 'null',
    '[attr.segmentOptions]': 'null',
    '[attr.segmentBy]': 'null',
    '[attr.sliceLabel]': 'null',
    '[attr.measureLabel]': 'null',
    '[attr.segments]': 'null',
    '[attr.rows]': 'null',
    '[attr.max]': 'null',
    '[attr.empty]': 'null',
    '[attr.active]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <ng-template #icon let-name><ng-container [ngTemplateOutlet]="icons().get(name ?? '') ?? null" /></ng-template>
    <header class="ds-breakdown-chart__header">
      <h3 class="ds-breakdown-chart__title" [id]="id + '-title'">{{ title() }}</h3>
      <span class="ds-breakdown-chart__total"><strong>{{ sum() }}</strong> {{ unit() }}</span>
    </header>
    <div class="ds-breakdown-chart__pickers">
      <div class="ds-breakdown-chart__picker">
        <span aria-hidden="true">{{ t().measure }}</span>
        <ds-select size="sm" [options]="measures()" [(value)]="measure" [aria-label]="t().measure" />
      </div>
      <div class="ds-breakdown-chart__picker">
        <span aria-hidden="true">{{ t().slice }}</span>
        <ds-select size="sm" [options]="slices()" [(value)]="slice" [aria-label]="t().slice" />
      </div>
      <div class="ds-breakdown-chart__picker">
        <span aria-hidden="true">{{ t().segment }}</span>
        <ds-select size="sm" [options]="segmentOptions()" [(value)]="segmentBy" [aria-label]="t().segment" />
      </div>
    </div>
    <div class="ds-breakdown-chart__chart">
      <div class="ds-breakdown-chart__plot">
        <div class="ds-breakdown-chart__grid" aria-hidden="true">
          @for (tick of axis(); track tick) {
            <span></span>
          }
        </div>
        @if (!nothing()) {
          @for (bar of bars(); track bar.row.id) {
            <button
              type="button"
              [class]="bar.row.id === active() ? 'ds-breakdown-chart__bar ds-breakdown-chart__bar--active' : 'ds-breakdown-chart__bar'"
              [style.left.%]="bar.left"
              [attr.aria-label]="t().bar(bar.row.label, bar.total, unit())"
              [attr.aria-describedby]="bar.row.id === active() && segments().length ? id + '-tip' : null"
              (pointerenter)="setActive(bar.row.id)"
              (pointerleave)="setActive(null)"
              (focus)="setActive(bar.row.id)"
              (blur)="setActive(null)"
              (keydown.escape)="setActive(null)"
            >
              @for (part of bar.parts; track part.id) {
                <span class="ds-breakdown-chart__part" [style.bottom.px]="part.bottom" [style.height.px]="part.height" [style.--breakdown-color]="part.color"></span>
              }
            </button>
          }
        }
        @if (nothing() && empty()) {
          <p class="ds-breakdown-chart__empty">{{ empty() }}</p>
        }
        @if (tooltip(); as tip) {
          <div
            dsChartTooltip
            [id]="id + '-tip'"
            role="tooltip"
            [class]="tip.after ? 'ds-breakdown-chart__tooltip ds-breakdown-chart__tooltip--after' : 'ds-breakdown-chart__tooltip'"
            [style.left.%]="tip.left"
            [label]="tip.label"
            [items]="tip.items"
          ></div>
        }
      </div>
      <div class="ds-breakdown-chart__ticks" aria-hidden="true">
        @for (tick of axis(); track tick) {
          <span [style.top.%]="tickTop(tick)">{{ tick }}</span>
        }
      </div>
      <div class="ds-breakdown-chart__icons" aria-hidden="true">
        @for (bar of bars(); track bar.row.id) {
          <span [style.left.%]="bar.left"><ng-container [ngTemplateOutlet]="icon" [ngTemplateOutletContext]="{ $implicit: bar.row.icon }" /></span>
        }
      </div>
    </div>
    <table class="ds-breakdown-chart__table">
      <thead>
        <tr>
          <th scope="col">{{ sliceLabel() }}</th>
          <th scope="col">{{ measureLabel() }}</th>
          @for (s of segments(); track s.id) {
            <th scope="col">
              <span class="ds-breakdown-chart__head"><span class="ds-breakdown-chart__swatch" [style.--breakdown-color]="s.color"></span>{{ s.label }}</span>
            </th>
          }
          @if (!segments().length) {
            <td class="ds-breakdown-chart__fill"></td>
          }
        </tr>
      </thead>
      <tbody>
        @for (bar of bars(); track bar.row.id) {
          <tr [class]="bar.row.id === active() ? 'ds-breakdown-chart__row ds-breakdown-chart__row--active' : 'ds-breakdown-chart__row'">
            <th scope="row">
              <span class="ds-breakdown-chart__name"><ng-container [ngTemplateOutlet]="icon" [ngTemplateOutletContext]="{ $implicit: bar.row.icon }" />{{ bar.row.label }}</span>
            </th>
            <td>{{ bar.total }}</td>
            @for (s of segments(); track s.id) {
              <td>{{ bar.row.parts?.[s.id] ?? 0 }}</td>
            }
            @if (!segments().length) {
              <td class="ds-breakdown-chart__fill"></td>
            }
          </tr>
        }
      </tbody>
    </table>
    @if (segments().length > 0) {
      <ul class="ds-breakdown-chart__legend" [attr.aria-label]="t().segment">
        @for (s of segments(); track s.id) {
          <li><span class="ds-breakdown-chart__swatch" [style.--breakdown-color]="s.color"></span>{{ s.label }}</li>
        }
      </ul>
    }
  `,
})
export class DsBreakdownChart {
  /** What is counted: "Sprint 24". */
  readonly title = input.required<string>();
  /** What a count is: "tasks". */
  readonly unit = input.required<string>();
  /** The total in the header (defaults to the rows' totals added up). */
  readonly total = input<number>();
  /** The pickers' options and values (two-way bindable): what to measure, what each bar is and how it is split. */
  readonly measures = input.required<SelectOption[]>();
  readonly measure = model<string | string[] | null>(null);
  readonly slices = input.required<SelectOption[]>();
  readonly slice = model<string | string[] | null>(null);
  readonly segmentOptions = input.required<SelectOption[]>();
  readonly segmentBy = model<string | string[] | null>(null);
  /** The table's first two heads: the slice ("Status") and the measure ("Tasks"). */
  readonly sliceLabel = input.required<string>();
  readonly measureLabel = input.required<string>();
  /** The segments, bottom of the stack first; none draws plain bars and a two-column table. */
  readonly segments = input<BreakdownSegment[]>([]);
  readonly rows = input.required<BreakdownRow[]>();
  /** The top of the value axis (defaults to a round number over the tallest bar). */
  readonly max = input<number>();
  /** Said in the plot when every row is 0. */
  readonly empty = input<string>();
  /** The bar pointed at (its row id); two-way bindable. */
  readonly active = model<string | null>(null);
  readonly labels = input<Partial<BreakdownChartLabels>>({});

  protected readonly id = uniqueId('ds-breakdown-chart');
  private readonly iconTemplates = contentChildren(DsBreakdownChartIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<BreakdownChartLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly totals = computed(() => this.rows().map((row) => row.total ?? Object.values(row.parts ?? {}).reduce((a, b) => a + b, 0)));
  protected readonly sum = computed(() => this.total() ?? this.totals().reduce((a, b) => a + b, 0));
  protected readonly nothing = computed(() => this.totals().every((v) => v === 0));
  private readonly ticks = computed(() => breakdownTicks(Math.max(0, ...this.totals())));
  private readonly top = computed(() => this.max() ?? this.ticks()[0]);
  protected readonly axis = computed(() => {
    const max = this.max();
    const ticks = this.ticks();
    return max ? ticks.map((_, i) => max - (i * max) / (ticks.length - 1)) : ticks;
  });
  protected readonly bars = computed(() => {
    const rows = this.rows();
    const segments = this.segments();
    const totals = this.totals();
    const top = this.top();
    return rows.map((row, i) => ({
      row,
      total: totals[i],
      left: pct((i + 0.5) / Math.max(rows.length, 1)),
      parts: breakdownStack(segments.length ? segments.map((s) => ({ id: s.id, value: row.parts?.[s.id] ?? 0 })) : [{ id: 'total', value: totals[i] }], top, PLOT).map((part) => ({
        ...part,
        color: segments.find((s) => s.id === part.id)?.color,
      })),
    }));
  });
  protected readonly tooltip = computed(() => {
    const rows = this.rows();
    const segments = this.segments();
    const shown = rows.findIndex((row) => row.id === this.active());
    if (shown < 0 || !segments.length) return null;
    const row = rows[shown];
    return {
      left: pct((shown + 0.5) / rows.length),
      after: (shown + 0.5) / rows.length < 0.5,
      label: row.label,
      items: segments
        .slice()
        .reverse()
        .map((s) => ({ label: s.label, value: String(row.parts?.[s.id] ?? 0), color: s.color })),
    };
  });

  protected tickTop(tick: number) {
    return pct(1 - tick / this.top());
  }

  protected setActive(next: string | null) {
    if (next !== this.active()) this.active.set(next);
  }
}
