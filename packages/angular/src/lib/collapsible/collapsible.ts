import { ChangeDetectionStrategy, Component, Directive, booleanAttribute, computed, forwardRef, inject, input, model } from '@angular/core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-collapsible*); these render ds-react's Collapsible markup. A
// disclosure: the trigger is a button with aria-expanded and aria-controls pointing at the content, which is hidden
// while closed.

/**
 * Figma "Collapsible" on a native `<div>`: shows or hides its content from a trigger.
 *
 *     <div dsCollapsible [(open)]="open">
 *       <button dsCollapsibleTrigger>Replies</button>
 *       <div dsCollapsibleContent>…</div>
 *     </div>
 *
 * The trigger is the Figma sample (a 14/20 Medium label with a chevron), or put `dsCollapsibleToggle` on any button
 * (React's `asChild`), e.g. `<button dsButton dsCollapsibleToggle variant="outline">`.
 */
@Directive({
  selector: 'div[dsCollapsible]',
  exportAs: 'dsCollapsible',
  host: { class: 'ds-collapsible', '[attr.data-state]': 'open() ? "open" : "closed"', '[attr.open]': 'null', '[attr.disabled]': 'null' },
})
export class DsCollapsible {
  /** Figma State=Open; two-way with `[(open)]`. */
  readonly open = model(false);
  /** The trigger does nothing. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The content's id, for the trigger's `aria-controls`. */
  readonly contentId = `${uniqueId('ds-collapsible')}-content`;

  toggle() {
    if (!this.disabled()) this.open.set(!this.open());
  }
}

/** The trigger's behaviour on any button (React's `asChild`): `aria-expanded`, `aria-controls`, and a click toggles. */
@Directive({
  selector: 'button[dsCollapsibleToggle]',
  host: {
    '[attr.aria-expanded]': 'collapsible.open()',
    '[attr.aria-controls]': 'collapsible.contentId',
    '[attr.disabled]': 'collapsible.disabled() ? "" : null',
    '(click)': 'click($event)',
  },
})
export class DsCollapsibleToggle {
  protected readonly collapsible = inject(forwardRef(() => DsCollapsible));
  protected click(event: Event) {
    // After the button's own (click) handlers, so one that calls event.preventDefault() keeps it as it is.
    queueMicrotask(() => {
      if (!event.defaultPrevented) this.collapsible.toggle();
    });
  }
}

/** The Figma trigger on a native `<button>`: the label, then a chevron (down closed, up open). */
@Component({
  selector: 'button[dsCollapsibleTrigger]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    class: 'ds-collapsible__trigger',
    '[attr.aria-expanded]': 'collapsible.open()',
    '[attr.aria-controls]': 'collapsible.contentId',
    '[attr.disabled]': 'collapsible.disabled() ? "" : null',
    '[attr.showChevron]': 'null',
    '(click)': 'click($event)',
  },
  template: `<span class="ds-collapsible__label"><ng-content /></span>@if (showChevron()) {
      <svg class="ds-collapsible__chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path [attr.d]="collapsible.open() ? 'M12 10 8 6l-4 4' : 'M4 6l4 4 4-4'" />
      </svg>
    }`,
})
export class DsCollapsibleTrigger {
  /** The chevron after the label (default true). */
  readonly showChevron = input(true, { transform: booleanAttribute });
  protected readonly collapsible = inject(forwardRef(() => DsCollapsible));
  protected click(event: Event) {
    // After the button's own (click) handlers, so one that calls event.preventDefault() keeps it as it is.
    queueMicrotask(() => {
      if (!event.defaultPrevented) this.collapsible.toggle();
    });
  }
}

/**
 * Figma "content" on a native `<div>` (the panel): what the trigger shows and hides (16 px below it). It animates its height and is hidden
 * (visibility) once collapsed, so closed content leaves the tab order and the accessibility tree.
 */
@Component({
  selector: 'div[dsCollapsibleContent]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-collapsible__panel',
    '[id]': 'collapsible.contentId',
    '[attr.data-state]': 'collapsible.open() ? "open" : "closed"',
    '[attr.contentStyle]': 'null',
    '[attr.contentClass]': 'null',
    '[attr.keepMounted]': 'null',
  },
  template: `
    <div class="ds-collapsible__clip">
      <div [class]="classes()" [attr.style]="contentStyle() ?? null">
        @if (collapsible.open() || keepMounted()) {
          <ng-content />
        }
      </div>
    </div>
  `,
})
export class DsCollapsibleContent {
  /** Keep the content in the DOM while closed (default true). With false it is removed as soon as it closes. */
  readonly keepMounted = input(true, { transform: booleanAttribute });
  /** Inline styles for the content box (React's `style` on CollapsibleContent), e.g. `display: grid; gap: 8px;`. */
  readonly contentStyle = input<string>();
  /** Classes for the content box. */
  readonly contentClass = input<string>();
  protected readonly collapsible = inject(forwardRef(() => DsCollapsible));
  protected readonly classes = computed(() => ['ds-collapsible__content', this.contentClass()].filter(Boolean).join(' '));
}
