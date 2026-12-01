import { ChangeDetectionStrategy, Component, Directive, computed, contentChild, input } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-alert*); this component renders ds-react's Alert markup.

/** Figma "Variant". */
export type AlertVariant = 'default' | 'destructive';

/** Figma "icon": a 16 px icon using `currentColor`; it is decorative, so the title must carry the meaning. */
@Directive({ selector: '[dsAlertIcon]' })
export class DsAlertIcon {}

/** Figma "action" slot: small buttons at the end, e.g. `<button dsButton dsAlertAction size="sm" variant="outline">`. */
@Directive({ selector: '[dsAlertAction]' })
export class DsAlertAction {}

/** Figma "Description" richer than text: `<p>`s and a `<ul>`, on one element or an `ng-container`. */
@Directive({ selector: '[dsAlertDescription]' })
export class DsAlertDescription {}

/**
 * Figma "Alert": a callout with an icon, a title, a description and an optional action.
 *
 *     <div dsAlert title="Booking confirmed" description="Your stay is booked for Sep 18 – 21.">
 *       <svg dsAlertIcon …></svg>
 *       <button dsButton dsAlertAction variant="outline" size="sm">View</button>
 *     </div>
 *
 * It is a live region, so an alert added while the page is open is read out: `status` (polite) by default and `alert`
 * (assertive) for `destructive`. Set `role` to change it, or `[role]="null"` for none (an alert that is part of the
 * page from the start needs no live region).
 */
@Component({
  selector: 'div[dsAlert]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': "variant() === 'destructive' ? 'ds-alert ds-alert--destructive' : 'ds-alert'",
    '[attr.role]': 'liveRole()',
    '[attr.variant]': 'null',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
  },
  template: `
    @if (icon()) {
      <span class="ds-alert__icon" aria-hidden="true"><ng-content select="[dsAlertIcon]" /></span>
    }
    <div class="ds-alert__body">
      <div class="ds-alert__title">{{ title() }}</div>
      @if (description() !== undefined || rich()) {
        <div class="ds-alert__description">{{ description() }}<ng-content select="[dsAlertDescription]" /></div>
      }
    </div>
    @if (action()) {
      <div class="ds-alert__action"><ng-content select="[dsAlertAction]" /></div>
    }
  `,
})
export class DsAlert {
  /** Figma Variant: `destructive` draws the title, icon and description red. */
  readonly variant = input<AlertVariant>('default');
  /** Figma "Title" (14/20 medium). */
  readonly title = input.required<string>();
  /** Figma "Description" (14/20 muted); for `<p>`s and a `<ul>`, mark them `dsAlertDescription`. */
  readonly description = input<string>();
  /** Live region role: `status` by default, `alert` for `destructive`; `null` for none. */
  readonly role = input<string | null | undefined>(undefined);
  protected readonly liveRole = computed(() => {
    const role = this.role();
    return role === undefined ? (this.variant() === 'destructive' ? 'alert' : 'status') : role;
  });
  protected readonly icon = contentChild(DsAlertIcon);
  protected readonly action = contentChild(DsAlertAction);
  protected readonly rich = contentChild(DsAlertDescription);
}
