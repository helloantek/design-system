import { ChangeDetectionStrategy, Component, Directive, booleanAttribute, contentChild, input } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-marker*); this component gives a <div> ds-react's Marker markup.

/** Figma "Variant": a plain line, centred between two rules (e.g. a date), or with a rule underneath. */
export type MarkerVariant = 'default' | 'separator' | 'border';

/** Figma "Icon": a 16 px icon before the text, using `currentColor`; decorative. */
@Directive({ selector: '[dsMarkerIcon]' })
export class DsMarkerIcon {}

/** Figma "Trailing icon": a 16 px icon after the text. */
@Directive({ selector: '[dsMarkerTrailingIcon]' })
export class DsMarkerTrailingIcon {}

/**
 * Figma "Marker": a quiet line in a feed or a chat (an event, a date, a step), `<div dsMarker>`:
 *
 *     <div dsMarker><svg dsMarkerIcon …></svg>Maya pinned a message</div>
 *
 * Links in the text stay muted and underlined. `loading` shows a spinner in place of the icon.
 */
@Component({
  selector: 'div[dsMarker]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-marker',
    '[class.ds-marker--separator]': "variant() === 'separator'",
    '[class.ds-marker--border]': "variant() === 'border'",
    '[attr.variant]': 'null',
    '[attr.loading]': 'null',
  },
  template: `
    @if (loading()) {
      <span class="ds-marker__icon ds-marker__icon--spin" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg>
      </span>
    } @else if (icon()) {
      <span class="ds-marker__icon" aria-hidden="true"><ng-content select="[dsMarkerIcon]" /></span>
    }
    <span class="ds-marker__content"><ng-content /></span>
    @if (trailingIcon()) {
      <span class="ds-marker__icon" aria-hidden="true"><ng-content select="[dsMarkerTrailingIcon]" /></span>
    }
  `,
})
export class DsMarker {
  /** Figma Variant. */
  readonly variant = input<MarkerVariant>('default');
  /** The "Loading" demo: a spinner in place of the icon, for the step in progress. */
  readonly loading = input(false, { transform: booleanAttribute });
  protected readonly icon = contentChild(DsMarkerIcon);
  protected readonly trailingIcon = contentChild(DsMarkerTrailingIcon);
}
