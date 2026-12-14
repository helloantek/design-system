import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { usageAverage, usageDays, usageShare, usageTone, type UsageTone } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { DsUsageBar, DsUsageBarSegment } from '../usage-bar/usage-bar';

// Styles live in @helloantek/ds-css (classes ds-usage-meter*); this component renders ds-react's UsageMeter markup.

/** A feature's use: "Chat", 3,980 credits. */
export interface UsageFeature {
  id: string;
  label: string;
  value: number;
}

/** Another limit of the plan: "Seats", 8 of 10. */
export interface UsageLimit {
  id: string;
  label: string;
  used: number;
  /** None: unlimited (a hatched bar). */
  limit?: number | null;
  /** How it is written: "3.2" and "5 GB" read "3.2 of 5 GB" (defaults to the numbers; "∞" when unlimited). */
  usedText?: string;
  limitText?: string;
}

/** A period the switch offers. */
export interface UsagePeriod {
  value: string;
  label: string;
}

export interface UsageMeterLabels {
  periods: string;
  of: (limit: string, unit: string) => string;
  perDay: string;
  avg: string;
  perDayUnit: string;
  /** The per-day bars read out. */
  days: (average: string) => string;
}

const LABELS: UsageMeterLabels = {
  periods: 'Period',
  of: (limit, unit) => `of ${limit} ${unit}`,
  perDay: 'Per day',
  avg: 'Avg',
  perDayUnit: '/ day',
  days: (average) => `Use per day, ${average} on average`,
};

const SHADES = [100, 60, 35, 18];
const shade = (i: number) => `color-mix(in srgb, var(--ds-palette-blue-solid) ${SHADES[Math.min(i, SHADES.length - 1)]}%, transparent)`;
const TONE_COLOR: Record<UsageTone, string> = { ok: 'var(--ds-palette-blue-solid)', near: 'var(--ds-palette-amber-solid)', over: 'var(--ds-palette-red-solid)' };

/**
 * Figma pattern "Usage Meter" (`<section dsUsageMeter>`): what a plan has used this period and what is left. The
 * credits used of the limit with a share, a bar split by feature in shades of one colour and a row per feature; a
 * small bar per day with the average (days still to come are stubs); then the other limits (seats, storage,
 * projects) each with its own bar. Near a limit its dot and bar turn amber, over it red with the overage and Upgrade;
 * an unlimited limit is hatched.
 *
 *     <section dsUsageMeter name="Acme AI" plan="Pro plan" resets="Resets in 9 days" [used]="7420" [limit]="10000" unit="credits"
 *              [features]="features" [days]="days" [limits]="limits" note="2,580 credits left" action="Upgrade" (actionClick)="upgrade()"></section>
 */
@Component({
  selector: 'section[dsUsageMeter]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsToggle, DsToggleGroup, DsUsageBar, DsUsageBarSegment],
  host: {
    '[class]': "'ds-usage-meter ds-usage-meter--' + tone()",
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.name]': 'null',
    '[attr.plan]': 'null',
    '[attr.resets]': 'null',
    '[attr.periods]': 'null',
    '[attr.period]': 'null',
    '[attr.used]': 'null',
    '[attr.limit]': 'null',
    '[attr.unit]': 'null',
    '[attr.format]': 'null',
    '[attr.features]': 'null',
    '[attr.days]': 'null',
    '[attr.none]': 'null',
    '[attr.limits]': 'null',
    '[attr.note]': 'null',
    '[attr.action]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-usage-meter__header">
      <div class="ds-usage-meter__plan">
        <h3 class="ds-usage-meter__name" [id]="id + '-title'">{{ name() }}</h3>
        <p class="ds-usage-meter__meta">
          <span>{{ plan() }}</span>
          @if (resets()) {
            <span aria-hidden="true">·</span><span>{{ resets() }}</span>
          }
        </p>
      </div>
      @if (periods().length > 0) {
        <div dsToggleGroup type="single" [attr.aria-label]="t().periods" [value]="shownPeriod()" (valueChange)="setPeriod($event)">
          @for (p of periods(); track p.value) {
            <button dsToggle [value]="p.value">{{ p.label }}</button>
          }
        </div>
      }
    </header>
    <div class="ds-usage-meter__body">
      <p class="ds-usage-meter__value">
        <span class="ds-usage-meter__number">{{ format()(used()) }}</span>
        <span>{{ t().of(format()(limit()), unit()) }}</span>
        <span dsBadge variant="tint" [color]="badgeColor()">{{ share() }}%</span>
      </p>
      <div dsUsageBar [attr.aria-label]="name()">
        @for (f of rows(); track f.feature.id) {
          <span dsUsageBarSegment [value]="f.feature.value" [color]="f.color" [label]="f.feature.label + ', ' + f.amount"></span>
        }
        @if (used() > limit()) {
          <span class="ds-usage-meter__overage" aria-hidden="true"></span>
        } @else {
          <span dsUsageBarSegment [value]="limit() - used()" variant="muted"></span>
        }
      </div>
      <ul class="ds-usage-meter__features">
        @for (f of rows(); track f.feature.id) {
          <li class="ds-usage-meter__feature">
            <span class="ds-usage-meter__swatch" [style.--usage-color]="f.color"></span>
            <span class="ds-usage-meter__label">{{ f.feature.label }}</span>
            <span class="ds-usage-meter__amount">{{ f.amount }}</span>
            <span class="ds-usage-meter__share">{{ f.share }}%</span>
          </li>
        }
      </ul>
      <div class="ds-usage-meter__days">
        <p class="ds-usage-meter__days-head">
          <span>{{ t().perDay }}</span>
          <span class="ds-usage-meter__avg">{{ t().avg }} <strong>{{ average() }}</strong> {{ t().perDayUnit }}</span>
        </p>
        <div class="ds-usage-meter__bars" role="img" [attr.aria-label]="t().days(average())">
          @for (bar of bars(); track $index) {
            <span [class]="bar.cls" [style.height.px]="bar.height"></span>
          }
          @if (used() === 0 && none()) {
            <span class="ds-usage-meter__none">{{ none() }}</span>
          }
        </div>
      </div>
      @if (limitRows().length > 0) {
        <ul class="ds-usage-meter__limits">
          @for (l of limitRows(); track l.limit.id) {
            <li [class]="'ds-usage-meter__limit ds-usage-meter__limit--' + l.tone">
              <span class="ds-usage-meter__limit-label">{{ l.limit.label }}@if (l.tone !== 'ok') {<span class="ds-usage-meter__dot" aria-hidden="true"></span>}</span>
              <span class="ds-usage-meter__limit-value"><strong>{{ l.usedText }}</strong> of {{ l.limitText }}</span>
              <div dsUsageBar [attr.aria-label]="l.limit.label">
                @if (l.limit.limit) {
                  <span dsUsageBarSegment [value]="l.filled" [color]="l.color"></span>
                  @if (l.limit.used < l.limit.limit) {
                    <span dsUsageBarSegment [value]="l.limit.limit - l.limit.used" variant="muted"></span>
                  }
                } @else {
                  <span dsUsageBarSegment [value]="1" variant="striped"></span>
                }
              </div>
            </li>
          }
        </ul>
      }
    </div>
    @if (note() || action()) {
      <footer class="ds-usage-meter__footer">
        <p>{{ note() }}</p>
        @if (action()) {
          <button dsButton [variant]="tone() === 'ok' ? 'outline' : 'default'" size="sm" (click)="actionClick.emit()">{{ action() }}</button>
        }
      </footer>
    }
  `,
})
export class DsUsageMeter {
  /** The workspace: "Acme AI". */
  readonly name = input.required<string>();
  /** The plan and when it resets. */
  readonly plan = input.required<string>();
  readonly resets = input<string>();
  readonly periods = input<UsagePeriod[]>([]);
  /** The period shown (two-way bindable; the first by default). */
  readonly period = model<string | null>(null);
  /** Used of the limit this period, in `unit`s. */
  readonly used = input.required<number>();
  readonly limit = input.required<number>();
  readonly unit = input.required<string>();
  /** Writes an amount. */
  readonly format = input<(value: number) => string>((v) => v.toLocaleString('en-US'));
  /** The use by feature, largest first. */
  readonly features = input.required<UsageFeature[]>();
  /** The use per day of the period; `null` for days still to come. */
  readonly days = input.required<(number | null)[]>();
  /** Said over the day bars before any use. */
  readonly none = input<string>();
  /** The other limits: seats, storage, projects. */
  readonly limits = input<UsageLimit[]>([]);
  /** The line in the footer. */
  readonly note = input<string>();
  /** The footer's button: "Upgrade" (solid near or over the limit). */
  readonly action = input<string>();
  readonly labels = input<Partial<UsageMeterLabels>>({});
  /** The footer's button. */
  readonly actionClick = output<void>();

  protected readonly id = uniqueId('ds-usage-meter');
  protected readonly t = computed<UsageMeterLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly shownPeriod = computed(() => this.period() ?? this.periods()[0]?.value ?? '');
  protected readonly tone = computed(() => usageTone(this.used(), this.limit()));
  protected readonly share = computed(() => usageShare(this.used(), this.limit()));
  protected readonly badgeColor = computed(() => (this.tone() === 'over' ? 'red' : this.tone() === 'near' ? 'amber' : 'neutral'));
  protected readonly average = computed(() => this.format()(usageAverage(this.days())));
  protected readonly rows = computed(() => {
    const features = this.features();
    const format = this.format();
    const total = features.reduce((sum, f) => sum + Math.max(0, f.value), 0);
    return features.map((feature, i) => ({ feature, color: shade(i), amount: format(feature.value), share: total > 0 ? Math.round((feature.value / total) * 100) : 0 }));
  });
  protected readonly bars = computed(() =>
    usageDays(this.days()).map((bar) => ({
      height: bar.height,
      cls: ['ds-usage-meter__day', bar.peak && 'ds-usage-meter__day--peak', bar.future && 'ds-usage-meter__day--future'].filter(Boolean).join(' '),
    })),
  );
  protected readonly limitRows = computed(() =>
    this.limits().map((limit) => {
      const tone = usageTone(limit.used, limit.limit);
      return {
        limit,
        tone,
        color: TONE_COLOR[tone],
        filled: limit.limit ? Math.min(limit.used, limit.limit) : 0,
        usedText: limit.usedText ?? String(limit.used),
        limitText: limit.limit ? (limit.limitText ?? String(limit.limit)) : '∞',
      };
    }),
  );

  protected setPeriod(next: string | string[]) {
    if (!next || Array.isArray(next)) return;
    this.period.set(next);
  }
}
