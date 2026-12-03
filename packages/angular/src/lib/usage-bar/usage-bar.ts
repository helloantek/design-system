import { ChangeDetectionStrategy, Component, Directive, ElementRef, booleanAttribute, contentChild, inject, input, numberAttribute } from '@angular/core';
import { leadingStyles } from '../internal/styles';

// Styles live in @helloantek/ds-css (ds-usage-bar*); these components render ds-react's Usage Bar markup.

/** Figma "Variant" of a segment and of a legend item. */
export type UsageBarVariant = 'default' | 'muted' | 'primary' | 'dashed' | 'striped';
/** Figma "Align" of a tick: where its value hangs from the tick line. */
export type UsageBarTickAlign = 'start' | 'center' | 'end';

const optionalNumber = (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v));

/**
 * Figma "Usage Bar": how a whole splits into parts, as segments in one bar, `<div dsUsageBar>` holding
 * `<span dsUsageBarSegment>`s. Name it with `aria-label` or `aria-labelledby`.
 *
 *     <div dsUsageBar aria-label="Disk" [axis]="['0', '50', '100 GB']">
 *       <span dsUsageBarSegment [value]="72" label="Used, 72 GB"></span>
 *       <span dsUsageBarSegment [value]="28" variant="primary" label="Free, 28 GB"></span>
 *     </div>
 */
@Component({
  selector: 'div[dsUsageBar]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', class: 'ds-usage-bar', '[attr.axis]': 'null' },
  template: `
    <div class="ds-usage-bar__track"><ng-content /></div>
    @if (axis()?.length) {
      <div class="ds-usage-bar__axis" aria-hidden="true">
        @for (tick of axis(); track $index; let first = $first, last = $last) {
          <span [class]="first ? 'ds-usage-bar-tick ds-usage-bar-tick--start' : last ? 'ds-usage-bar-tick ds-usage-bar-tick--end' : 'ds-usage-bar-tick'"><span class="ds-usage-bar-tick__label">{{ tick }}</span></span>
        }
      </div>
    }
  `,
})
export class DsUsageBar {
  /**
   * Figma "axis": the tick values under the bar, spread evenly from the start to the end (the first hangs right of its
   * tick, the last left, the rest are centred).
   */
  readonly axis = input<string[]>();
}

/**
 * The wrapper of a segment with a tooltip: `<span dsUsageBarCell [value]="42"><ds-tooltip content="Photos · 42 GB">
 * <span dsUsageBarSegment [value]="42" label="Photos, 42 GB"></span></ds-tooltip></span>`. It takes the segment's share.
 */
@Directive({ selector: 'span[dsUsageBarCell]', host: { class: 'ds-usage-bar__cell', '[attr.value]': 'null' } })
export class DsUsageBarCell {
  /** The segment's value. */
  readonly value = input.required({ transform: numberAttribute });

  constructor() {
    leadingStyles(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => ({ '--usage-bar-value': Math.max(0, this.value()) }));
  }
}

/** Figma "Usage Bar Segment": one part of the bar, `<span dsUsageBarSegment>`. */
@Directive({
  selector: 'span[dsUsageBarSegment]',
  host: {
    '[class]': 'classes()',
    '[attr.role]': "label() ? 'img' : null",
    '[attr.aria-label]': 'label() || null',
    '[attr.aria-hidden]': "label() ? null : 'true'",
    '[attr.value]': 'null',
    '[attr.variant]': 'null',
    '[attr.active]': 'null',
    '[attr.color]': 'null',
    '[attr.label]': 'null',
  },
})
export class DsUsageBarSegment {
  /** Its share: segments split the bar in proportion to their values. */
  readonly value = input.required({ transform: numberAttribute });
  /** Figma Variant. */
  readonly variant = input<UsageBarVariant>('default');
  /** Figma State=Active: highlighted (also shown on hover and keyboard focus when the segment is focusable). */
  readonly active = input(false, { transform: booleanAttribute });
  /** Fill of a Default segment, any CSS colour (the demos use `var(--ds-chart-1)` … `var(--ds-chart-9)`). */
  readonly color = input<string>();
  /** What the segment stands for, read by screen readers, e.g. "Photos, 42 GB". Without it the segment is hidden from them. */
  readonly label = input<string>();

  private readonly cell = inject(DsUsageBarCell, { optional: true });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // A segment with a tooltip takes focus, so the tooltip shows on keyboard focus too.
    if (this.cell && !host.hasAttribute('tabindex')) host.tabIndex = 0;
    leadingStyles(host, () => ({ '--usage-bar-value': this.cell ? undefined : Math.max(0, this.value()), '--usage-bar-color': this.color() }));
  }

  protected classes() {
    const variant = this.variant();
    return ['ds-usage-bar__segment', variant !== 'default' && `ds-usage-bar__segment--${variant}`, this.active() && 'ds-usage-bar__segment--active'].filter(Boolean).join(' ');
  }
}

/** Figma "Usage Bar Tick": a line on the axis over its value, `<span dsUsageBarTick>`. */
@Component({
  selector: 'span[dsUsageBarTick]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-usage-bar-tick',
    '[class.ds-usage-bar-tick--start]': "align() === 'start'",
    '[class.ds-usage-bar-tick--end]': "align() === 'end'",
    '[attr.align]': 'null',
  },
  template: `<span class="ds-usage-bar-tick__label"><ng-content /></span>`,
})
export class DsUsageBarTick {
  /** Figma Align (default centre). */
  readonly align = input<UsageBarTickAlign>('center');
}

/** The legend of a usage bar, `<ul dsUsageBarLegend>`: `li[dsUsageBarLegendItem]`s in a row, or in columns. */
@Directive({
  selector: 'ul[dsUsageBarLegend]',
  host: { class: 'ds-usage-bar-legend', '[class.ds-usage-bar-legend--columns]': 'columns() !== undefined', '[attr.columns]': 'null' },
})
export class DsUsageBarLegend {
  /** Lay the items out in this many equal columns (the demos' lists with values) instead of one wrapping row. */
  readonly columns = input<number | undefined, unknown>(undefined, { transform: optionalNumber });

  constructor() {
    leadingStyles(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => ({ '--usage-bar-legend-columns': this.columns() }));
  }
}

/** An amount at the end of a legend item richer than text, e.g. a styled `<span>`. */
@Directive({ selector: '[dsUsageBarLegendValue]' })
export class DsUsageBarLegendValue {}

/** Figma "Usage Bar Legend Item": a swatch and what it stands for (the content), `<li dsUsageBarLegendItem>`. */
@Component({
  selector: 'li[dsUsageBarLegendItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()', '[attr.variant]': 'null', '[attr.color]': 'null', '[attr.value]': 'null' },
  template: `
    <span class="ds-usage-bar-legend__swatch" aria-hidden="true"></span>
    <span class="ds-usage-bar-legend__label"><ng-content /></span>
    @if (value() !== undefined || valueSlot()) {
      <span class="ds-usage-bar-legend__value">{{ value() }}<ng-content select="[dsUsageBarLegendValue]" /></span>
    }
  `,
})
export class DsUsageBarLegendItem {
  /** Figma Variant, matching its segment. */
  readonly variant = input<UsageBarVariant>('default');
  /** Swatch colour of a Default item, matching its segment's `color`. */
  readonly color = input<string>();
  /** An amount at the end of the item, e.g. "$1,200"; project `[dsUsageBarLegendValue]` for richer content. */
  readonly value = input<string>();
  protected readonly valueSlot = contentChild(DsUsageBarLegendValue);

  constructor() {
    leadingStyles(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => ({ '--usage-bar-color': this.color() }));
  }

  protected classes() {
    const variant = this.variant();
    return variant === 'default' ? 'ds-usage-bar-legend__item' : `ds-usage-bar-legend__item ds-usage-bar-legend__item--${variant}`;
  }
}
