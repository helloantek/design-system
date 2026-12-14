import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { KPI_CHART, kpiArea, kpiDayAt, kpiDays, kpiLine, kpiPoints, kpiTicks } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsChartTooltip } from '../chart/chart';
import { uniqueId } from '../internal/ids';
import { riProgress1LineHidden } from '../internal/remix';

// Styles live in @helloantek/ds-css (classes ds-kpi-chart*); this component renders ds-react's KpiChart markup.

/** One line: a value per day. */
export interface KpiSeries {
  id: string;
  label: string;
  /** Any CSS colour (the drafts use the palette's solid colours, `var(--ds-palette-violet-solid)`…). */
  color?: string;
  /** One value per day, in the order of `days`. */
  values: number[];
}

export interface KpiChartLabels {
  /** The plot's name for screen readers. */
  plot: (title: string) => string;
}

const LABELS: KpiChartLabels = {
  plot: (title) => `${title} by day`,
};

const pct = (v: number) => Math.round(v * 100000) / 1000;

/**
 * Figma pattern "KPI Chart" (`<section dsKpiChart>`): one number that matters, its change against the previous
 * period, and how it got there. A line per series in category colours over a light grid with three values, the
 * first, middle and last day under it, and a footer that names what is shown. Pointing at a day (or the arrow keys
 * on the plot) shows a line through it with every series' value; a fall turns the change red; a period without data
 * says so.
 *
 *     <section dsKpiChart title="Revenue" value="$96.4k" change="+$7.9k" [days]="days" [series]="series" [max]="6000" [format]="money" footer="Top 5 channels"></section>
 */
@Component({
  selector: 'section[dsKpiChart]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsChartTooltip],
  host: {
    class: 'ds-kpi-chart',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.title]': 'null',
    '[attr.value]': 'null',
    '[attr.change]': 'null',
    '[attr.falling]': 'null',
    '[attr.days]': 'null',
    '[attr.series]': 'null',
    '[attr.max]': 'null',
    '[attr.format]': 'null',
    '[attr.formatTick]': 'null',
    '[attr.footer]': 'null',
    '[attr.empty]': 'null',
    '[attr.day]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div class="ds-kpi-chart__body">
      <h3 class="ds-kpi-chart__title" [id]="id + '-title'">{{ title() }}</h3>
      <p class="ds-kpi-chart__value">
        <span class="ds-kpi-chart__number">{{ value() }}</span>
        @if (change()) {
          <span dsBadge variant="tint" [color]="falling() ? 'red' : 'green'">{{ change() }}</span>
        }
      </p>
      <div class="ds-kpi-chart__chart">
        <div class="ds-kpi-chart__ticks" aria-hidden="true">
          @for (tick of ticks(); track tick) {
            <span class="ds-kpi-chart__tick">{{ (formatTick() ?? format())(tick) }}</span>
          }
        </div>
        <div
          class="ds-kpi-chart__plot"
          [attr.tabindex]="drawn().length ? 0 : null"
          role="group"
          [attr.aria-label]="t().plot(title())"
          [attr.aria-describedby]="shown() !== null ? id + '-tip' : null"
          (pointermove)="point($event)"
          (pointerleave)="day.set(null)"
          (keydown)="key($event)"
          (blur)="day.set(null)"
        >
          <svg class="ds-kpi-chart__svg" [attr.viewBox]="viewBox" preserveAspectRatio="none" aria-hidden="true">
            @for (y of grid; track y) {
              <svg:line class="ds-kpi-chart__grid" x1="0" [attr.x2]="width" [attr.y1]="y" [attr.y2]="y" vector-effect="non-scaling-stroke" />
            }
            @for (s of lines(); track s.id) {
              <svg:g [style.--kpi-color]="s.color">
                @if (s.area) {
                  <svg:path class="ds-kpi-chart__area" [attr.d]="s.area" />
                }
                <svg:path class="ds-kpi-chart__line" [attr.d]="s.line" vector-effect="non-scaling-stroke" />
              </svg:g>
            }
            @if (shown() !== null) {
              <svg:line class="ds-kpi-chart__cursor" [attr.x1]="x() * width" [attr.x2]="x() * width" y1="0" [attr.y2]="height" vector-effect="non-scaling-stroke" />
            }
          </svg>
          @if (shown(); as day) {
            @for (s of drawn(); track s.id) {
              <span class="ds-kpi-chart__dot" aria-hidden="true" [style.left.%]="pct(x())" [style.top.px]="dotY(s, day)" [style.--kpi-color]="s.color"></span>
            }
            <div
              dsChartTooltip
              [id]="id + '-tip'"
              role="tooltip"
              [class]="x() > 0.7 ? 'ds-kpi-chart__tooltip ds-kpi-chart__tooltip--flip' : 'ds-kpi-chart__tooltip'"
              [style.left.%]="pct(x())"
              [label]="days()[day]"
              [items]="tooltipItems()"
            ></div>
          }
          @if (drawn().length === 0 && empty()) {
            <p class="ds-kpi-chart__empty">${riProgress1LineHidden}<span>{{ empty() }}</span></p>
          }
        </div>
        <div class="ds-kpi-chart__days" aria-hidden="true">
          @for (d of dayLabels(); track $index) {
            <span>{{ d }}</span>
          }
        </div>
      </div>
    </div>
    @if (footer()) {
      <p class="ds-kpi-chart__footer">{{ footer() }}</p>
    }
  `,
})
export class DsKpiChart {
  /** What is measured: "Revenue", "Revenue · Paid social". */
  readonly title = input.required<string>();
  /** The number that matters, formatted: "$96.4k" (or "—" without data). */
  readonly value = input.required<string>();
  /** Its change against the previous period, formatted with its sign: "+$7.9k", "−$2.1k". */
  readonly change = input<string>();
  /** The change is a fall: the badge turns red. */
  readonly falling = input(false);
  /** The days, one label each; the first, middle and last are written under the plot. */
  readonly days = input.required<string[]>();
  /** A line per series; a single series is filled under its line. None (or no values) shows `empty`. */
  readonly series = input.required<KpiSeries[]>();
  /** The top of the value axis (the axis shows it, half of it and 0). */
  readonly max = input.required<number>();
  /** Writes a value on the axis and in the tooltip. */
  readonly format = input<(value: number) => string>(String);
  /** Writes an axis value when it should differ from `format`. */
  readonly formatTick = input<(value: number) => string>();
  /** What is shown, under a line: "Top 5 channels". */
  readonly footer = input<string>();
  /** Said in the plot when there is nothing to draw. */
  readonly empty = input<string>();
  /** The day pointed at (its index); two-way bindable. */
  readonly day = model<number | null>(null);
  readonly labels = input<Partial<KpiChartLabels>>({});

  protected readonly id = uniqueId('ds-kpi-chart');
  protected readonly width = KPI_CHART.width;
  protected readonly height = KPI_CHART.height;
  protected readonly viewBox = `0 0 ${KPI_CHART.width} ${KPI_CHART.height}`;
  protected readonly grid = [0, KPI_CHART.height / 2, KPI_CHART.height];
  protected readonly pct = pct;
  protected readonly t = computed<KpiChartLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly ticks = computed(() => kpiTicks(this.max()));
  protected readonly dayLabels = computed(() => kpiDays(this.days()));
  protected readonly drawn = computed(() => this.series().filter((s) => s.values.length > 0));
  protected readonly lines = computed(() => {
    const drawn = this.drawn();
    const max = this.max();
    return drawn.map((s) => ({ id: s.id, color: s.color, line: kpiLine(s.values, max), area: drawn.length === 1 ? kpiArea(s.values, max) : '' }));
  });
  protected readonly shown = computed(() => {
    const day = this.day();
    return day !== null && this.drawn().length > 0 && day >= 0 && day < this.days().length ? day : null;
  });
  protected readonly x = computed(() => {
    const shown = this.shown();
    const count = this.days().length;
    return shown === null ? 0 : count > 1 ? shown / (count - 1) : 0.5;
  });
  protected readonly tooltipItems = computed(() => {
    const day = this.shown() ?? 0;
    const format = this.format();
    return this.drawn().map((s) => ({ label: s.label, value: format(s.values[day] ?? 0), color: s.color }));
  });

  protected dotY(s: KpiSeries, day: number) {
    return kpiPoints([s.values[day] ?? 0], this.max())[0][1];
  }

  protected point(event: PointerEvent) {
    if (!this.drawn().length) return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.setDay(kpiDayAt((event.clientX - box.left) / box.width, this.days().length));
  }

  protected key(event: KeyboardEvent) {
    const count = this.days().length;
    if (!this.drawn().length || !count) return;
    const day = this.day();
    const last = count - 1;
    const next =
      event.key === 'ArrowRight' ? Math.min(last, (day ?? -1) + 1) : event.key === 'ArrowLeft' ? Math.max(0, (day ?? count) - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? last : event.key === 'Escape' ? null : undefined;
    if (next === undefined) return;
    event.preventDefault();
    this.setDay(next);
  }

  private setDay(next: number | null) {
    if (next !== this.day()) this.day.set(next);
  }
}
