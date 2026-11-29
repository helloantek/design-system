import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, booleanAttribute, computed, inject, input, model } from '@angular/core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-accordion*); these components render ds-react's Accordion markup. WAI-ARIA
// accordion: each header is a heading holding a button with aria-expanded / aria-controls; its panel is a
// role="region" labelled by the button. Up / Down, Home and End move between the headers.

/** `card` is the Figma "Accordion" component; `flush` and `separated` are its "Accordion" and "Separated items" demos. */
export type AccordionVariant = 'card' | 'flush' | 'separated';

/**
 * A list of accordion items: Sort UI 2.0 "Accordion".
 *
 *     <div dsAccordion [(value)]="open">                      (one open item; `type="multiple"` for several)
 *       <div dsAccordionItem value="shipping">
 *         <ds-accordion-trigger>When will my order arrive?</ds-accordion-trigger>
 *         <ds-accordion-content><p>…</p></ds-accordion-content>
 *       </div>
 *     </div>
 *
 * `value` is the open item's value ('' for none), or a list of values with `type="multiple"`.
 */
@Directive({
  selector: 'div[dsAccordion]',
  host: {
    class: 'ds-accordion',
    '[class.ds-accordion--flush]': "variant() === 'flush'",
    '[class.ds-accordion--separated]': "variant() === 'separated'",
    '[attr.type]': 'null',
    '[attr.value]': 'null',
    '[attr.collapsible]': 'null',
    '[attr.variant]': 'null',
    '[attr.headingLevel]': 'null',
    '(keydown)': 'keydown($event)',
  },
})
export class DsAccordion {
  /** `single` (default): one item open at a time; `multiple`: any number. */
  readonly type = input<'single' | 'multiple'>('single');
  /** The open item's value ('' for none), or the open values with `type="multiple"`. Two-way: `[(value)]`. */
  readonly value = model<string | string[] | undefined>(undefined);
  /** With `type="single"`: the open item closes when its trigger is pressed again (default true). */
  readonly collapsible = input(true, { transform: booleanAttribute });
  /** Default `card` (the Figma component). */
  readonly variant = input<AccordionVariant>('card');
  /** The level of the heading around each trigger (default 3). */
  readonly headingLevel = input<2 | 3 | 4 | 5 | 6>(3);

  readonly base = uniqueId('ds-accordion');
  private readonly current = computed(() => this.value() ?? (this.type() === 'multiple' ? [] : ''));

  isOpen(v: string) {
    const value = this.current();
    return Array.isArray(value) ? value.includes(v) : value === v;
  }

  toggle(v: string) {
    const value = this.current();
    if (Array.isArray(value)) this.value.set(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
    else if (value === v) {
      if (this.collapsible()) this.value.set('');
    } else this.value.set(v);
  }

  // Up / Down (wrapping), Home and End move focus between the enabled triggers of this accordion.
  protected keydown(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    const root = event.currentTarget as HTMLElement;
    if (event.defaultPrevented || !target.matches('.ds-accordion__trigger')) return;
    const triggers = Array.from(root.querySelectorAll<HTMLButtonElement>('.ds-accordion__trigger')).filter((el) => !el.disabled && el.closest('.ds-accordion') === root);
    const i = triggers.indexOf(target as HTMLButtonElement);
    const to = ({ ArrowDown: (i + 1) % triggers.length, ArrowUp: (i - 1 + triggers.length) % triggers.length, Home: 0, End: triggers.length - 1 } as Record<string, number>)[event.key];
    if (to === undefined || i < 0) return;
    event.preventDefault();
    triggers[to].focus();
  }
}

/** One header and its panel: Figma "Accordion Item". */
@Directive({
  selector: 'div[dsAccordionItem]',
  host: {
    class: 'ds-accordion__item',
    '[class.ds-accordion__item--no-divider]': '!divider()',
    '[attr.data-state]': "open() ? 'open' : 'closed'",
    '[attr.value]': 'null',
    '[attr.disabled]': 'null',
    '[attr.divider]': 'null',
  },
})
export class DsAccordionItem {
  /** Names the item in the accordion's `value`. */
  readonly value = input.required<string>();
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Figma Divider: the line under the item (default true; the last item never has one). */
  readonly divider = input(true, { transform: booleanAttribute });

  readonly accordion = inject(DsAccordion);
  readonly open = computed(() => this.accordion.isOpen(this.value()));
  private readonly safe = computed(() => this.value().replace(/[^\w-]/g, '_'));
  readonly triggerId = computed(() => `${this.accordion.base}-${this.safe()}-trigger`);
  readonly contentId = computed(() => `${this.accordion.base}-${this.safe()}-content`);
}

/**
 * The item's header button, inside a heading (`h3` unless the accordion's `headingLevel` says otherwise). Its content
 * is the title; an icon before it ("With icons" demo) goes first.
 */
@Component({
  selector: 'ds-accordion-trigger',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <ng-template #button>
      <button type="button" [id]="item.triggerId()" [attr.aria-expanded]="item.open()" [attr.aria-controls]="item.contentId()" [disabled]="item.disabled()" class="ds-accordion__trigger" (click)="item.accordion.toggle(item.value())">
        <span class="ds-accordion__title"><ng-content /></span>
        <span class="ds-accordion__chevron"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.154" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg></span>
      </button>
    </ng-template>
    @switch (item.accordion.headingLevel()) {
      @case (2) { <h2 class="ds-accordion__heading"><ng-container [ngTemplateOutlet]="button" /></h2> }
      @case (4) { <h4 class="ds-accordion__heading"><ng-container [ngTemplateOutlet]="button" /></h4> }
      @case (5) { <h5 class="ds-accordion__heading"><ng-container [ngTemplateOutlet]="button" /></h5> }
      @case (6) { <h6 class="ds-accordion__heading"><ng-container [ngTemplateOutlet]="button" /></h6> }
      @default { <h3 class="ds-accordion__heading"><ng-container [ngTemplateOutlet]="button" /></h3> }
    }
  `,
  imports: [NgTemplateOutlet],
})
export class DsAccordionTrigger {
  protected readonly item = inject(DsAccordionItem);
}

/**
 * The item's panel: a region labelled by its trigger. It animates its height open and closed, and is hidden
 * (visibility) once collapsed, so closed content leaves the tab order and the accessibility tree.
 */
@Component({
  selector: 'ds-accordion-content',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <div [id]="item.contentId()" role="region" [attr.aria-labelledby]="item.triggerId()" class="ds-accordion__panel" [attr.data-state]="item.open() ? 'open' : 'closed'">
      <div class="ds-accordion__clip"><div class="ds-accordion__content"><ng-content /></div></div>
    </div>
  `,
})
export class DsAccordionContent {
  protected readonly item = inject(DsAccordionItem);
}
