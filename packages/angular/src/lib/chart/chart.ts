import { ChangeDetectionStrategy, Component, Directive, booleanAttribute, computed, input, linkedSignal, model, numberAttribute } from '@angular/core';
import { chartColor, chartIndexAt, chartKeyTarget, clampPct, linearPath, monotonePath, niceMax, stepPath, type ChartPoint } from '@helloantek/ds-core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-chart*); these components compute the geometry and render ds-react's
// Chart markup. The colours, the value scale and the line paths come from ds-core, shared with ds-react.

export { chartColor, niceMax };

/** One series of a cartesian chart: a numeric field of every row. */
export interface ChartSeries {
  /** The field of each row holding the series' values. */
  key: string;
  /** Its name in the tooltip, legend and data table. */
  label: string;
  /** Any CSS colour; defaults to the chart colours in turn (`var(--ds-chart-7)`, `var(--ds-chart-3)`, …). */
  color?: string;
}

/** A row of chart data: the category (`index` field) and one number per series. */
export type ChartRow = Record<string, string | number>;

/** Figma "Swatch" Variant. */
export type ChartSwatchVariant = 'default' | 'line' | 'line-horizontal' | 'dashed' | 'dashed-horizontal';

/** One row of a chart tooltip. */
export interface ChartTooltipItem {
  label: string;
  value: string;
  color?: string;
  swatch?: ChartSwatchVariant;
}

/** One entry of a chart legend. */
export interface ChartLegendItem {
  label: string;
  color?: string;
  /** A total under the name (`variant="totals"`) or after it. */
  value?: string;
  swatch?: ChartSwatchVariant;
}

/** A dashed line at a value (Figma "Chart Reference Line"). */
export interface ChartReference {
  value: number;
  label?: string;
}

/** A value axis beside the plot. */
export interface ChartValueAxis {
  /** `start` (left) or `end` (right, as in the listening-time demo). */
  side?: 'start' | 'end';
  /** The values to label, e.g. `[0, 240]`. */
  ticks: number[];
  /** Text of a tick (default `1,234`). */
  format?: (value: number) => string;
}

/** One slice, ring or arc. */
export interface ChartDatum {
  label: string;
  value: number;
  /** Any CSS colour; defaults to the chart colours in turn. */
  color?: string;
}

const defaultFormat = (value: number) => value.toLocaleString('en-US');
const num = (row: ChartRow, key: string) => {
  const v = row[key];
  return typeof v === 'number' ? v : Number(v) || 0;
};
const optionalNumber = (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v));

/* ----------------------------------------------------------------------------------------------------------------
 * Parts
 * -------------------------------------------------------------------------------------------------------------- */

/** Figma "Swatch" on a `<span>`: the colour key of a series. Decorative: hidden from screen readers. */
@Directive({
  selector: 'span[dsChartSwatch]',
  host: {
    'aria-hidden': 'true',
    '[class]': "variant() === 'default' ? 'ds-chart-swatch' : 'ds-chart-swatch ds-chart-swatch--' + variant()",
    '[style.--chart-color]': 'color() ?? null',
    '[attr.variant]': 'null',
    '[attr.color]': 'null',
  },
})
export class DsChartSwatch {
  /** Figma Variant (default a 10 px square). */
  readonly variant = input<ChartSwatchVariant>('default');
  /** Any CSS colour. */
  readonly color = input<string>();
}

/** Figma "Chart Tooltip" on a `<div>`: the values at a point of a chart. The charts render it on hover; it also works on its own. */
@Component({
  selector: 'div[dsChartTooltip]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsChartSwatch],
  host: { class: 'ds-chart-tooltip', '[attr.label]': 'null', '[attr.items]': 'null', '[attr.description]': 'null' },
  template: `
    @if (label() !== undefined) {
      <p class="ds-chart-tooltip__label">{{ label() }}</p>
    }
    <ul class="ds-chart-tooltip__rows">
      @for (item of items(); track $index) {
        <li class="ds-chart-tooltip__row">
          <span dsChartSwatch [variant]="item.swatch ?? 'default'" [color]="item.color ?? color($index)"></span>
          <span class="ds-chart-tooltip__name">{{ item.label }}</span>
          <span class="ds-chart-tooltip__value">{{ item.value }}</span>
        </li>
      }
    </ul>
    @if (description() !== undefined) {
      <p class="ds-chart-tooltip__description">{{ description() }}</p>
    }
  `,
})
export class DsChartTooltip {
  /** Figma "Label": what the tooltip is about, e.g. "July". */
  readonly label = input<string>();
  /** One row per series: a swatch, its name and its value. */
  readonly items = input<ChartTooltipItem[]>([]);
  /** Figma "Description": a note under a line. */
  readonly description = input<string>();
  protected readonly color = chartColor;
}

/** The colour key of a chart on a `<ul>`, as in the Figma demos' headers ("Delivery", "Pickup") and "Totals" cards. */
@Component({
  selector: 'ul[dsChartLegend]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsChartSwatch],
  host: {
    '[class]': "variant() === 'totals' ? 'ds-chart-legend ds-chart-legend--totals' : 'ds-chart-legend'",
    '[style.--chart-legend-columns]': "variant() === 'totals' ? (columns() ?? items().length) : null",
    '[attr.items]': 'null',
    '[attr.variant]': 'null',
    '[attr.columns]': 'null',
  },
  template: `
    @for (item of items(); track $index) {
      <li class="ds-chart-legend__item">
        <span class="ds-chart-legend__label"><span dsChartSwatch [variant]="item.swatch ?? 'default'" [color]="item.color ?? color($index)"></span>{{ item.label }}</span>
        @if (item.value !== undefined) {
          <span class="ds-chart-legend__value">{{ item.value }}</span>
        }
      </li>
    }
  `,
})
export class DsChartLegend {
  readonly items = input<ChartLegendItem[]>([]);
  /** `inline` (default): 12/16 items in a row, for a chart header. `totals`: a card of columns with a total under each name. */
  readonly variant = input<'inline' | 'totals'>('inline');
  /** Columns of the `totals` card (default: one per item). */
  readonly columns = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  protected readonly color = chartColor;
}

/** Figma "Chart Grid" on a `<div>`: evenly spread 1 px lines of foreground at 5 %. */
@Component({
  selector: 'div[dsChartGrid]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': "vertical() ? 'ds-chart__grid ds-chart__grid--vertical' : 'ds-chart__grid'",
    '[attr.lines]': 'null',
    '[attr.vertical]': 'null',
  },
  template: `@for (line of list(); track line) {<span class="ds-chart__grid-line"></span>}`,
})
export class DsChartGrid {
  /** Intervals between the lines (default 6, so 7 lines). */
  readonly lines = input(6, { transform: numberAttribute });
  /** Vertical lines (a horizontal bar chart's value grid). */
  readonly vertical = input(false, { transform: booleanAttribute });
  protected readonly list = computed(() => Array.from({ length: this.lines() + 1 }, (_, i) => i));
}

/** Figma "Chart Axis" on a `<div>`: category labels, one per band (the charts render it; it also works on its own). */
@Component({
  selector: 'div[dsChartAxis]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': "axis() === 'x' ? 'ds-chart__axis ds-chart__axis--x' : 'ds-chart__axis ds-chart__axis--y ds-chart__axis--categories'",
    '[attr.axis]': 'null',
    '[attr.ticks]': 'null',
  },
  template: `@for (tick of ticks(); track $index) {<span class="ds-chart__tick">{{ tick }}</span>}`,
})
export class DsChartAxis {
  /** Figma Axis: `x` under the plot, one tick per band; `y` beside it. */
  readonly axis = input<'x' | 'y'>('x');
  /** The tick labels. */
  readonly ticks = input<string[]>([]);
}

/* ----------------------------------------------------------------------------------------------------------------
 * Cartesian charts
 * -------------------------------------------------------------------------------------------------------------- */

interface TooltipView {
  x: number;
  y: number;
  flip: boolean;
  label: string;
  items: ChartTooltipItem[];
}

const CARTESIAN_HOST = {
  '[style.--chart-height]': "height() !== undefined ? height() + 'px' : null",
  '[attr.data]': 'null',
  '[attr.index]': 'null',
  '[attr.series]': 'null',
  '[attr.height]': 'null',
  '[attr.max]': 'null',
  '[attr.grid]': 'null',
  '[attr.references]': 'null',
  '[attr.yAxis]': 'null',
  '[attr.formatValue]': 'null',
  '[attr.tooltipLabel]': 'null',
  '[attr.tooltip]': 'null',
  '[attr.activeIndex]': 'null',
  '[attr.defaultActiveIndex]': 'null',
  '[attr.aria-label]': 'null',
  '[attr.aria-labelledby]': 'null',
};

const VALUE_AXIS = `<div aria-hidden="true" [class]="'ds-chart__axis ds-chart__axis--y ds-chart__axis--values ds-chart__axis--' + (axis.side ?? 'start')">@for (tick of valueTicks(); track $index) {<span [class]="tick.cls" [style.--chart-value]="tick.pct">{{ tick.text }}</span>}</div>`;

const PLOT_OPEN = `<div
  class="ds-chart__plot"
  role="group"
  [attr.aria-label]="ariaLabel() ?? null"
  [attr.aria-labelledby]="ariaLabelledby() ?? null"
  [attr.aria-describedby]="active() !== null ? tooltipId : null"
  [attr.tabindex]="tooltip() ? 0 : null"
  (pointermove)="pointerMove($event)"
  (pointerleave)="leave()"
  (blur)="leave()"
  (keydown)="keydown($event)"
>
  @if (grid() > 0) {<div dsChartGrid [lines]="grid()" [vertical]="horizontal()"></div>}`;

const PLOT_CLOSE = `@for (ref of referenceViews(); track $index) {<div aria-hidden="true" class="ds-chart__reference" [style.--chart-value]="ref.pct">@if (ref.label !== undefined) {<span class="ds-chart__reference-label">{{ ref.label }}</span>}</div>}`;

const TOOLTIP = `<div dsChartTooltip [id]="tooltipId" role="status" class="ds-chart__tooltip" [class.ds-chart__tooltip--flip]="tip.flip" [style.--chart-x]="tip.x" [style.--chart-y]="tip.y" [label]="tip.label" [items]="tip.items"></div>`;

const TABLE = `<table class="ds-chart__table">@if (ariaLabel()) {<caption>{{ ariaLabel() }}</caption>}<thead><tr><th scope="col">{{ index() }}</th>@for (s of colored(); track s.key) {<th scope="col">{{ s.label }}</th>}</tr></thead><tbody>@for (row of data(); track $index) {<tr><th scope="row">{{ category(row) }}</th>@for (s of colored(); track s.key) {<td>{{ format(value(row, s.key), s) }}</td>}</tr>}</tbody></table>`;

const BODY_OPEN = `<div class="ds-chart__body">`;
const AXIS_START = `@if (yAxis(); as axis) {@if ((axis.side ?? 'start') === 'start') {${VALUE_AXIS}}}`;
const AXIS_END = `@if (yAxis(); as axis) {@if (axis.side === 'end') {${VALUE_AXIS}}}`;

/** What the bar, line and area charts share: data, scale, references, value axis, tooltip and keyboard. */
@Directive()
abstract class DsCartesianChart {
  /** The rows, one per category or point. */
  readonly data = input.required<ChartRow[]>();
  /** The field of each row naming its category, shown on the axis and in the tooltip. */
  readonly index = input.required<string>();
  /** The numeric fields to draw. */
  readonly series = input.required<ChartSeries[]>();
  /** Plot height in px (default 256, as in the demos). */
  readonly height = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** The value at the top of the plot (default: a round number above the largest value). */
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** Intervals between grid lines (default 6); `0` hides the grid. */
  readonly grid = input(6, { transform: numberAttribute });
  /** Dashed lines at given values. */
  readonly references = input<ChartReference[]>();
  /** A value axis beside the plot. */
  readonly yAxis = input<ChartValueAxis>();
  /** Text of a value in the tooltip and table (default `1,234`). */
  readonly formatValue = input<(value: number, series: ChartSeries) => string>();
  /** The tooltip heading for a row (default its `index` field). */
  readonly tooltipLabel = input<(row: ChartRow, index: number) => string>();
  /** Show the values of the hovered or focused category in a tooltip (default true). */
  readonly tooltip = input(true, { transform: booleanAttribute });
  /** The highlighted category, two-way with `[(activeIndex)]`. */
  readonly activeIndex = model<number | null | undefined>(undefined);
  /** The category highlighted at first. */
  readonly defaultActiveIndex = input<number | null>();
  /** Names the plot (and captions its data table). */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  /** Names the plot by another element, e.g. the chart's heading. */
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });

  protected readonly tooltipId = uniqueId('ds-chart-tooltip');
  protected readonly colored = computed(() => this.series().map((s, i) => ({ ...s, color: s.color ?? chartColor(i) })));
  private readonly own = linkedSignal(() => {
    const value = this.activeIndex();
    return value !== undefined ? value : (this.defaultActiveIndex() ?? null);
  });
  protected readonly active = computed(() => {
    const a = this.own();
    return a !== null && a < this.data().length ? a : null;
  });

  /** The value at the top of the plot. */
  protected abstract readonly maxValue: () => number;
  /** Horizontal bars: categories run down the plot. */
  readonly horizontal = computed(() => false);
  /** Bands (bars, steps) rather than points. */
  protected abstract bands(): boolean;

  protected readonly valueTicks = computed(() => {
    const axis = this.yAxis();
    if (!axis) return [];
    const max = this.maxValue();
    return axis.ticks.map((value) => {
      const pct = clampPct((value / max) * 100);
      return { pct, cls: ['ds-chart__tick', pct >= 100 && 'ds-chart__tick--top', pct <= 0 && 'ds-chart__tick--bottom'].filter(Boolean).join(' '), text: (axis.format ?? defaultFormat)(value) };
    });
  });

  protected readonly referenceViews = computed(() => (this.references() ?? []).map((ref) => ({ pct: clampPct((ref.value / this.maxValue()) * 100), label: ref.label })));

  protected value(row: ChartRow, key: string) {
    return num(row, key);
  }

  protected category(row: ChartRow) {
    return String(row[this.index()]);
  }

  protected format(value: number, series: ChartSeries) {
    return (this.formatValue() ?? defaultFormat)(value, series);
  }

  protected tooltipHeading(row: ChartRow, i: number) {
    const label = this.tooltipLabel();
    return label ? label(row, i) : this.category(row);
  }

  protected tooltipItems(row: ChartRow) {
    return this.colored().map((s) => ({ label: s.label, value: this.format(num(row, s.key), s), color: s.color }));
  }

  protected setActive(next: number | null) {
    const count = this.data().length;
    const clamped = next === null ? null : Math.max(0, Math.min(count - 1, next));
    if (clamped === this.active()) return;
    this.own.set(clamped);
    this.activeIndex.set(clamped);
  }

  protected pointerMove(event: PointerEvent) {
    if (!this.tooltip()) return;
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const vertical = this.horizontal();
    const fraction = vertical ? (event.clientY - rect.top) / rect.height : (event.clientX - rect.left) / rect.width;
    this.setActive(chartIndexAt(fraction, this.data().length, this.bands()));
  }

  protected leave() {
    if (this.tooltip()) this.setActive(null);
  }

  protected keydown(event: KeyboardEvent) {
    if (!this.tooltip()) return;
    const target = chartKeyTarget(event.key, this.active(), this.data().length, this.horizontal());
    if (target === undefined) return;
    this.setActive(target);
    event.preventDefault();
  }
}

/**
 * A bar chart on a `<figure>` (Figma "Bar Chart" samples and the Revenue, listening-time, Orders, Sign-ups and
 * destinations demos):
 *
 *     <figure dsBarChart aria-label="Visitors" [data]="rows" index="month" [series]="[{ key: 'desktop', label: 'Desktop' }]"></figure>
 *
 * Hovering, or focusing the plot and using the arrow keys, shows the category's values in a tooltip; the data is also
 * a table for screen readers.
 */
@Component({
  selector: 'figure[dsBarChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsChartAxis, DsChartGrid, DsChartTooltip],
  host: {
    ...CARTESIAN_HOST,
    '[class]': "horizontal() ? 'ds-chart ds-chart--horizontal' : 'ds-chart'",
    '[attr.layout]': 'null',
    '[attr.variant]': 'null',
    '[attr.stacked]': 'null',
    '[attr.labels]': 'null',
  },
  template: `${BODY_OPEN}
    @if (horizontal()) {<div dsChartAxis axis="y" [ticks]="ticks()"></div>}
    ${AXIS_START}
    ${PLOT_OPEN}
      <div class="ds-chart__bands" aria-hidden="true">
        @for (band of bandViews(); track $index) {
          <div class="ds-chart__band" [class.ds-chart__band--active]="active() === $index">
            @if (stacked()) {
              <span class="ds-chart__bar ds-chart__bar--stacked" [style.--chart-value]="band.value">@for (seg of band.segments; track $index) {<span class="ds-chart__segment" [style.--chart-share]="seg.share" [style.--chart-color]="seg.color"></span>}</span>
            } @else {
              @for (bar of band.bars; track $index) {
                <span [class]="variant() === 'capped' ? 'ds-chart__bar ds-chart__bar--capped' : 'ds-chart__bar'" [style.--chart-value]="bar.value" [style.--chart-color]="bar.color">@if (labels()) {<span class="ds-chart__bar-label">{{ bar.label }}</span>}</span>
              }
            }
          </div>
        }
      </div>
      ${PLOT_CLOSE}
      @if (tooltipView(); as tip) {${TOOLTIP}}
    </div>
    ${AXIS_END}
    </div>
    @if (!horizontal()) {<div dsChartAxis [ticks]="ticks()"></div>}
    ${TABLE}`,
})
export class DsBarChart extends DsCartesianChart {
  /** Figma Orientation: `vertical` (default) columns, or `horizontal` bars with the categories on the left. */
  readonly layout = input<'vertical' | 'horizontal'>('vertical');
  /** Figma Vaiant: `default` blocks, or `capped` (muted with a 2 px cap in the series colour). */
  readonly variant = input<'default' | 'capped'>('default');
  /** Stack the series in one bar per category instead of side by side. */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** Show each bar's value over it (the "Label" sample). */
  readonly labels = input(false, { transform: booleanAttribute });

  override readonly horizontal = computed(() => this.layout() === 'horizontal');
  protected bands() {
    return true;
  }

  private readonly totals = computed(() => {
    const series = this.colored();
    return this.data().map((row) => (this.stacked() ? series.reduce((sum, s) => sum + num(row, s.key), 0) : Math.max(0, ...series.map((s) => num(row, s.key)))));
  });
  protected readonly maxValue = computed(() => this.max() ?? niceMax(Math.max(0, ...this.totals())));
  protected readonly ticks = computed(() => this.data().map((row) => this.category(row)));

  protected readonly bandViews = computed(() => {
    const series = this.colored();
    const max = this.maxValue();
    const totals = this.totals();
    return this.data().map((row, i) => ({
      value: clampPct((totals[i] / max) * 100),
      segments: series.map((s) => ({ share: totals[i] ? (num(row, s.key) / totals[i]) * 100 : 0, color: s.color })),
      bars: series.map((s) => ({ value: clampPct((num(row, s.key) / max) * 100), color: s.color, label: this.format(num(row, s.key), s) })),
    }));
  });

  protected readonly tooltipView = computed<TooltipView | null>(() => {
    const active = this.active();
    if (!this.tooltip() || active === null) return null;
    const row = this.data()[active];
    const center = ((active + 0.5) / this.data().length) * 100;
    const end = (this.totals()[active] / this.maxValue()) * 100;
    const x = this.horizontal() ? clampPct(end) : center;
    const y = this.horizontal() ? center : 100 - clampPct(end);
    return { x, y, flip: x > 60, label: this.tooltipHeading(row, active), items: this.tooltipItems(row) };
  });
}

const LINE_TEMPLATE = `${BODY_OPEN}
  ${AXIS_START}
  ${PLOT_OPEN}
    <svg class="ds-chart__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      @for (line of lineViews(); track line.key) {
        <g [style.--chart-color]="line.color">
          @if (filled()) {
            <defs><linearGradient [attr.id]="line.gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="ds-chart__area-stop ds-chart__area-stop--top"></stop><stop offset="1" class="ds-chart__area-stop ds-chart__area-stop--bottom"></stop></linearGradient></defs>
            <path [attr.d]="line.area" [attr.fill]="'url(#' + line.gradient + ')'"></path>
          }
          <path class="ds-chart__line" [attr.d]="line.d" vector-effect="non-scaling-stroke"></path>
        </g>
      }
    </svg>
    @for (dot of dotViews(); track $index) {<span aria-hidden="true" class="ds-chart__dot" [style.--chart-x]="dot.x" [style.--chart-y]="dot.y" [style.--chart-color]="dot.color"></span>}
    ${PLOT_CLOSE}
    @if (tooltipView(); as tip) {
      <span aria-hidden="true" class="ds-chart__cursor" [style.--chart-x]="tip.x"></span>
      @for (dot of tip.dots; track $index) {<span aria-hidden="true" class="ds-chart__dot" [style.--chart-x]="tip.x" [style.--chart-y]="dot.y" [style.--chart-color]="dot.color"></span>}
      ${TOOLTIP}
    }
  </div>
  ${AXIS_END}
  </div>
  @if (axisTicks(); as ticks) {<div dsChartAxis [ticks]="ticks"></div>}
  ${TABLE}`;

const LINE_HOST = {
  ...CARTESIAN_HOST,
  class: 'ds-chart',
  '[attr.curve]': 'null',
  '[attr.dots]': 'null',
  '[attr.area]': 'null',
  '[attr.min]': 'null',
  '[attr.ticks]': 'null',
};

/**
 * A line chart on a `<figure>` (Figma "Line Chart" samples and the Active users and Sessions demos); `area` (or
 * `<figure dsAreaChart>`) fills under each line. `curve` `monotone` (default), `linear` or `step`; `dots`; `min`;
 * `ticks` for the axis labels.
 */
@Component({
  selector: 'figure[dsLineChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsChartAxis, DsChartGrid, DsChartTooltip],
  host: LINE_HOST,
  template: LINE_TEMPLATE,
})
export class DsLineChart extends DsCartesianChart {
  /** `monotone` (default, smooth), `linear` or `step`. */
  readonly curve = input<'monotone' | 'linear' | 'step'>('monotone');
  /** Mark every point with a dot (the "Dots" sample). */
  readonly dots = input(false, { transform: booleanAttribute });
  /** Fill under each line with its colour fading out (an area chart). */
  readonly area = input(false, { transform: booleanAttribute });
  /** The value at the bottom of the plot (default 0). */
  readonly min = input(0, { transform: numberAttribute });
  /** Axis labels, spread one per band (default: each row's `index` field, when there are 12 rows or fewer). */
  readonly ticks = input<string[]>();

  private readonly gradientId = uniqueId('ds-chart-area');

  protected filled() {
    return this.area();
  }
  protected bands() {
    return this.curve() === 'step';
  }

  protected readonly maxValue = computed(() => this.max() ?? niceMax(Math.max(0, ...this.data().flatMap((row) => this.colored().map((s) => num(row, s.key))))));

  private xAt(i: number) {
    const n = this.data().length;
    return this.curve() === 'step' ? ((i + 0.5) / n) * 100 : n > 1 ? (i / (n - 1)) * 100 : 50;
  }

  private yAt(v: number) {
    const min = this.min();
    return 100 - clampPct(((v - min) / (this.maxValue() - min)) * 100);
  }

  protected readonly lineViews = computed(() => {
    const curve = this.curve();
    const path = curve === 'step' ? stepPath : curve === 'linear' ? linearPath : monotonePath;
    const data = this.data();
    if (!data.length) return [];
    return this.colored().map((s, si) => {
      const points = data.map((row, i) => [this.xAt(i), this.yAt(num(row, s.key))] as ChartPoint);
      const d = path(points);
      const first = curve === 'step' ? 0 : points[0][0];
      const last = curve === 'step' ? 100 : points[points.length - 1][0];
      return { key: s.key, color: s.color, d, area: `${d}L${last},100L${first},100Z`, gradient: `${this.gradientId}-${si}` };
    });
  });

  protected readonly dotViews = computed(() => (this.dots() ? this.colored().flatMap((s) => this.data().map((row, i) => ({ x: this.xAt(i), y: this.yAt(num(row, s.key)), color: s.color }))) : []));

  protected readonly tooltipView = computed(() => {
    const active = this.active();
    if (active === null) return null;
    const row = this.data()[active];
    const x = this.xAt(active);
    const dots = this.colored().map((s) => ({ y: this.yAt(num(row, s.key)), color: s.color }));
    return { x, y: Math.min(...dots.map((d) => d.y)), flip: x > 60, label: this.tooltipHeading(row, active), items: this.tooltipItems(row), dots };
  });

  protected readonly axisTicks = computed(() => this.ticks() ?? (this.data().length <= 12 ? this.data().map((row) => this.category(row)) : undefined));
}

/** An area chart on a `<figure>` (Figma "Area Chart" samples and the Deploys demo): a line chart filled under each line. */
@Component({
  selector: 'figure[dsAreaChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsChartAxis, DsChartGrid, DsChartTooltip],
  host: LINE_HOST,
  template: LINE_TEMPLATE,
})
export class DsAreaChart extends DsLineChart {
  protected override filled() {
    return true;
  }
}

/* ----------------------------------------------------------------------------------------------------------------
 * Pie and radial charts
 * -------------------------------------------------------------------------------------------------------------- */

/** A circle whose stroke draws `length` % of its circumference from `start` %, clockwise from 3 o'clock. */
interface ArcView {
  cls: string;
  r: number;
  width: number;
  dash: string | null;
  offset: number;
  color: string | null;
}

const arc = (r: number, width: number, length: number, start = 0, color?: string, track = false): ArcView => ({
  cls: track ? 'ds-chart-pie__track' : 'ds-chart-pie__slice',
  r,
  width,
  dash: length >= 100 ? null : `${length} ${100 - length}`,
  offset: -start,
  color: color ?? null,
});

const ARC = `<circle [attr.class]="a.cls" cx="0" cy="0" [attr.r]="a.r" pathLength="100" [attr.stroke-width]="a.width" [attr.stroke-dasharray]="a.dash" [attr.stroke-dashoffset]="a.offset" [style.--chart-color]="a.color"></circle>`;

const ROUND_HOST = {
  '[style.--chart-size]': "size() !== undefined ? size() + 'px' : null",
  '[attr.data]': 'null',
  '[attr.size]': 'null',
  '[attr.value]': 'null',
  '[attr.caption]': 'null',
  '[attr.formatValue]': 'null',
  '[attr.variant]': 'null',
  '[attr.max]': 'null',
  '[attr.aria-label]': 'null',
};

const ROUND_REST = `
  @if (value() !== undefined || caption() !== undefined) {
    <div class="ds-chart-pie__center" aria-hidden="true">
      @if (value() !== undefined) {<span class="ds-chart-pie__value">{{ value() }}</span>}
      @if (caption() !== undefined) {<span class="ds-chart-pie__caption">{{ caption() }}</span>}
    </div>
  }
  <table class="ds-chart__table">@if (ariaLabel()) {<caption>{{ ariaLabel() }}</caption>}<tbody>@for (d of data(); track d.label) {<tr><th scope="row">{{ d.label }}</th><td>{{ format(d.value) }}</td></tr>}</tbody></table>`;

/** What the pie and radial charts share: the data, size, center label and data table. */
@Directive()
abstract class DsRoundChart {
  readonly data = input.required<ChartDatum[]>();
  /** Diameter in px (default 180). */
  readonly size = input<number | undefined, unknown>(undefined, { transform: optionalNumber });
  /** Figma "Center label" Value, e.g. "925". */
  readonly value = input<string>();
  /** Figma "Center label" Caption, e.g. "Visitors". */
  readonly caption = input<string>();
  /** Text of a value in the data table (default `1,234`). */
  readonly formatValue = input<(value: number) => string>();
  /** Names the chart (an image) and captions its data table. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected format(value: number) {
    return (this.formatValue() ?? defaultFormat)(value);
  }
}

/** Figma "Pie Chart" samples (Default, Donut, Donut with Label) on a `<figure>`: slices clockwise from 12 o'clock. Name it with `aria-label`. */
@Component({
  selector: 'figure[dsPieChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { ...ROUND_HOST, '[class]': "'ds-chart-pie ds-chart-pie--' + variant()" },
  template: `<svg class="ds-chart-pie__svg" viewBox="-50 -50 100 100" role="img" [attr.aria-label]="ariaLabel() ?? null"><g transform="rotate(-90)">@for (a of arcs(); track $index) {${ARC}}</g></svg>${ROUND_REST}`,
})
export class DsPieChart extends DsRoundChart {
  /** `pie` (default) or `donut` (a ring 10 % of the diameter thick, room for a value in the middle). */
  readonly variant = input<'pie' | 'donut'>('pie');

  protected readonly arcs = computed(() => {
    const data = this.data();
    const total = data.reduce((sum, d) => sum + Math.max(0, d.value), 0) || 1;
    const width = 50 * (1 - (this.variant() === 'donut' ? 0.8 : 0));
    const r = 50 - width / 2;
    let start = 0;
    return data.map((d, i) => {
      const length = (Math.max(0, d.value) / total) * 100;
      const view = arc(r, width, length, start, d.color ?? chartColor(i));
      start += length;
      return view;
    });
  });
}

/**
 * Figma "Radial Chart" samples and the screen-time and Daily goal demos, on a `<figure>`. `variant` `rings` (default,
 * Figma "Simple"): one ring per datum, each filled to `value` of `max`, counter-clockwise from 3 o'clock. `half`
 * ("Stacked"): the data side by side over a half ring. `progress` ("Text"): one thick ring filled clockwise from
 * 12 o'clock. Name it with `aria-label`.
 */
@Component({
  selector: 'figure[dsRadialChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { ...ROUND_HOST, '[class]': "'ds-chart-pie ds-chart-pie--' + variant()" },
  template: `<svg class="ds-chart-pie__svg" [attr.viewBox]="variant() === 'half' ? '-50 -50 100 50' : '-50 -50 100 100'" role="img" [attr.aria-label]="ariaLabel() ?? null">
      @switch (variant()) {
        @case ('progress') {
          @for (a of [progress().track]; track $index) {${ARC}}
          <g transform="rotate(-90)">@for (a of [progress().fill]; track $index) {${ARC}}</g>
        }
        @case ('half') {
          <g transform="rotate(180)">@for (a of half(); track $index) {${ARC}}</g>
        }
        @default {
          @for (ring of rings(); track $index) {
            <g>@for (a of [ring.track]; track $index) {${ARC}}<g transform="scale(1 -1)">@for (a of [ring.fill]; track $index) {${ARC}}</g></g>
          }
        }
      }
    </svg>${ROUND_REST}`,
})
export class DsRadialChart extends DsRoundChart {
  readonly variant = input<'rings' | 'half' | 'progress'>('rings');
  /** The value of a full ring (default: 100 for `rings` and `progress`, the total for `half`). */
  readonly max = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  protected readonly progress = computed(() => {
    const d = this.data()[0] ?? { label: '', value: 0 };
    const width = 50 * (1 - 0.6887);
    const r = 50 - width / 2;
    return { track: arc(r, width, 100, 0, undefined, true), fill: arc(r, width, clampPct((d.value / (this.max() ?? 100)) * 100), 0, d.color ?? chartColor(0)) };
  });

  protected readonly half = computed(() => {
    const data = this.data();
    const total = this.max() ?? (data.reduce((sum, d) => sum + Math.max(0, d.value), 0) || 1);
    const width = 50 * 0.3;
    const r = 50 - width / 2;
    let start = 0;
    return [
      arc(r, width, 50, 0, undefined, true),
      ...data.map((d, i) => {
        const length = (Math.max(0, d.value) / total) * 50;
        const view = arc(r, width, length, start, d.color ?? chartColor(i));
        start += length;
        return view;
      }),
    ];
  });

  // Rings from the outside in, each 60 % of the step between them: with many rings the innermost ring's outer edge
  // sits at a third of the radius (Figma's six and seven rings); with few, the step stays at most 2/9 of the size.
  protected readonly rings = computed(() => {
    const data = this.data();
    const n = data.length;
    const step = n > 1 ? Math.min(200 / 9, (50 - 50 / 3) / (n - 1)) : 200 / 9;
    const width = step * 0.6;
    return data.map((d, i) => {
      const r = 50 - i * step - width / 2;
      return { track: arc(r, width, 100, 0, undefined, true), fill: arc(r, width, clampPct((d.value / (this.max() ?? 100)) * 100), 0, d.color ?? chartColor(i)) };
    });
  });
}
