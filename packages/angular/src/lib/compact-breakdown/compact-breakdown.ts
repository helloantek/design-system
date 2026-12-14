import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { breakdownLargest, breakdownShares } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { uniqueId } from '../internal/ids';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { DsUsageBar, DsUsageBarSegment } from '../usage-bar/usage-bar';

// Styles live in @helloantek/ds-css (classes ds-compact-breakdown*); this component renders ds-react's CompactBreakdown markup.

/** One part of the total: "Organic search", $18,400. */
export interface CompactPart {
  id: string;
  label: string;
  value: number;
  /** Any CSS colour (the drafts use the palette's solid colours, and `var(--ds-border)` for the last one). */
  color?: string;
}

/** A period the switch offers: "7d". */
export interface CompactPeriod {
  value: string;
  label: string;
}

export interface CompactBreakdownLabels {
  periods: string;
  largest: string;
  /** A segment of the bar read out: "Organic search, $18,400, 32%". */
  part: (label: string, value: string, share: number) => string;
}

const LABELS: CompactBreakdownLabels = {
  periods: 'Period',
  largest: 'Largest:',
  part: (label, value, share) => `${label}, ${value}, ${share}%`,
};

/**
 * Figma pattern "Compact Breakdown" (`<section dsCompactBreakdown>`): one total split into its parts in a small card.
 * The total and its change, a bar cut into segments, and a row per part with its value and share; the footer names
 * the largest part. A period switch sits in the header. Pointing at a part lights it in the bar and dims the rest; a
 * fall turns the change red; with nothing to show it says so.
 *
 *     <section dsCompactBreakdown title="Revenue by channel" value="$57,600" caption="Total revenue" change="+8.1%" [parts]="parts" [periods]="periods" [(period)]="period"></section>
 */
@Component({
  selector: 'section[dsCompactBreakdown]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsToggle, DsToggleGroup, DsUsageBar, DsUsageBarSegment],
  host: {
    class: 'ds-compact-breakdown',
    '[attr.aria-labelledby]': 'id + "-title"',
    '[attr.title]': 'null',
    '[attr.value]': 'null',
    '[attr.caption]': 'null',
    '[attr.change]': 'null',
    '[attr.falling]': 'null',
    '[attr.parts]': 'null',
    '[attr.format]': 'null',
    '[attr.periods]': 'null',
    '[attr.period]': 'null',
    '[attr.empty]': 'null',
    '[attr.footer]': 'null',
    '[attr.active]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-compact-breakdown__header">
      <h3 class="ds-compact-breakdown__title" [id]="id + '-title'">{{ title() }}</h3>
      @if (periods().length > 0) {
        <div dsToggleGroup type="single" [attr.aria-label]="t().periods" [value]="shownPeriod()" (valueChange)="setPeriod($event)">
          @for (p of periods(); track p.value) {
            <button dsToggle [value]="p.value">{{ p.label }}</button>
          }
        </div>
      }
    </header>
    <div class="ds-compact-breakdown__body">
      <div class="ds-compact-breakdown__total">
        <p class="ds-compact-breakdown__value">
          <span class="ds-compact-breakdown__number">{{ value() }}</span>
          @if (change()) {
            <span dsBadge variant="tint" [color]="falling() ? 'red' : 'green'">{{ change() }}</span>
          }
        </p>
        <p class="ds-compact-breakdown__caption">{{ caption() }}</p>
      </div>
      <div dsUsageBar [attr.aria-label]="title()">
        @if (nothing()) {
          <span dsUsageBarSegment [value]="1" color="var(--ds-muted)"></span>
        } @else {
          @for (row of rows(); track row.part.id) {
            <span dsUsageBarSegment [value]="row.part.value" [color]="row.part.color" [label]="row.label" [class.ds-compact-breakdown__segment--dim]="row.dim"></span>
          }
        }
      </div>
      @if (nothing()) {
        @if (empty()) {
          <p class="ds-compact-breakdown__empty">{{ empty() }}</p>
        }
      } @else {
        <ul class="ds-compact-breakdown__rows" (pointerleave)="setActive(null)">
          @for (row of rows(); track row.part.id) {
            <li [class]="row.cls" [attr.data-part]="row.part.id" (pointerenter)="setActive(row.part.id)">
              <span class="ds-compact-breakdown__swatch" [style.--compact-color]="row.part.color"></span>
              <span class="ds-compact-breakdown__name">{{ row.part.label }}</span>
              <span class="ds-compact-breakdown__amount">{{ row.amount }}</span>
              <span class="ds-compact-breakdown__share">{{ row.share }}%</span>
            </li>
          }
        </ul>
      }
    </div>
    @if (footer() || !nothing()) {
      <p class="ds-compact-breakdown__footer">@if (footer()) {<ng-container>{{ footer() }}</ng-container>} @else {<span>{{ t().largest }}</span><strong>{{ parts()[largest()].label }}</strong>}</p>
    }
  `,
})
export class DsCompactBreakdown {
  /** What is split: "Revenue by channel". */
  readonly title = input.required<string>();
  /** The total, formatted: "$57,600". */
  readonly value = input.required<string>();
  /** What the total is: "Total revenue". */
  readonly caption = input.required<string>();
  /** Its change against the previous period, formatted with its sign: "+8.1%", "−3.4%". */
  readonly change = input<string>();
  /** The change is a fall: the badge turns red. */
  readonly falling = input(false);
  /** The parts, largest first; their shares are worked out from their values. */
  readonly parts = input.required<CompactPart[]>();
  /** Writes a part's value. */
  readonly format = input<(value: number) => string>(String);
  /** The period switch in the header. */
  readonly periods = input<CompactPeriod[]>([]);
  /** The period shown (two-way bindable; the first by default). */
  readonly period = model<string | null>(null);
  /** Said instead of the rows when every part is 0. */
  readonly empty = input<string>();
  /** The footer; by default it names the largest part. */
  readonly footer = input<string>();
  /** The part pointed at (its id); two-way bindable. */
  readonly active = model<string | null>(null);
  readonly labels = input<Partial<CompactBreakdownLabels>>({});

  protected readonly id = uniqueId('ds-compact-breakdown');
  protected readonly t = computed<CompactBreakdownLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly shownPeriod = computed(() => this.period() ?? this.periods()[0]?.value ?? '');
  protected readonly largest = computed(() => breakdownLargest(this.parts().map((p) => p.value)));
  protected readonly nothing = computed(() => this.largest() < 0);
  protected readonly rows = computed(() => {
    const parts = this.parts();
    const shares = breakdownShares(parts.map((p) => p.value));
    const active = this.active();
    const pointing = active !== null && parts.some((p) => p.id === active);
    const format = this.format();
    const t = this.t();
    return parts.map((part, i) => {
      const dim = pointing && part.id !== active;
      return {
        part,
        dim,
        share: shares[i],
        amount: format(part.value),
        label: t.part(part.label, format(part.value), shares[i]),
        cls: ['ds-compact-breakdown__row', part.id === active && 'ds-compact-breakdown__row--active', dim && 'ds-compact-breakdown__row--dim'].filter(Boolean).join(' '),
      };
    });
  });

  protected setPeriod(next: string | string[]) {
    if (!next || Array.isArray(next)) return;
    this.period.set(next);
  }

  protected setActive(next: string | null) {
    if (next !== this.active()) this.active.set(next);
  }
}
