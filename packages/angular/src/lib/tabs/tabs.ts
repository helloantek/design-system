import { NgTemplateOutlet } from '@angular/common';
import { ApplicationRef, ChangeDetectionStrategy, Component, Directive, ElementRef, booleanAttribute, computed, contentChild, contentChildren, effect, forwardRef, inject, input, model, signal, type OnInit } from '@angular/core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-tabs*); these components render ds-react's Tabs markup. WAI-ARIA tabs: a
// role="tablist" of role="tab" buttons, each controlling a role="tabpanel". One Tab stop for the list: arrow keys (and
// Home / End) move between the tabs and select them as they go (automatic activation); disabled tabs are skipped.

/** Figma Variant: `line` with `orientation="vertical"` is Figma "Line Vertical". */
export type TabsVariant = 'default' | 'secondary' | 'line' | 'primary';
/** Figma Size. */
export type TabsSize = 'default' | 'lg';
/** Figma Orientation. */
export type TabsOrientation = 'horizontal' | 'vertical';

/**
 * Holds a `dsTabsList` and its `dsTabsContent` panels and knows which tab is selected:
 *
 *     <div dsTabs [(value)]="tab" variant="line">
 *       <div dsTabsList aria-label="Order">
 *         <button dsTabsTrigger value="overview">Overview</button>
 *         <button dsTabsTrigger value="tracking" [count]="2"><svg dsTabsIcon …></svg>Tracking</button>
 *       </div>
 *       <div dsTabsContent value="overview">…</div>
 *     </div>
 */
@Directive({
  selector: 'div[dsTabs]',
  host: {
    class: 'ds-tabs',
    '[class.ds-tabs--vertical]': "orientation() === 'vertical'",
    '[attr.value]': 'null',
    '[attr.variant]': 'null',
    '[attr.size]': 'null',
    '[attr.orientation]': 'null',
  },
})
export class DsTabs {
  /** The selected tab's value. Two-way: `[(value)]`. */
  readonly value = model('');
  /** Figma Variant (default `default`). */
  readonly variant = input<TabsVariant>('default');
  /** Figma Size (default `default`). */
  readonly size = input<TabsSize>('default');
  /** Figma Orientation (default `horizontal`): a vertical list sits beside the panels; arrow keys follow it. */
  readonly orientation = input<TabsOrientation>('horizontal');

  private readonly base = uniqueId('ds-tabs');
  // Tabs point at their panel (aria-controls) only when it exists: a tablist used as a filter has no panels.
  private readonly panelValues = signal<ReadonlySet<string>>(new Set());
  readonly panels = this.panelValues.asReadonly();

  idFor(part: 'tab' | 'panel', value: string) {
    return `${this.base}-${part}-${value.replace(/[^\w-]/g, '_')}`;
  }

  select(next: string) {
    if (next !== this.value()) this.value.set(next);
  }

  registerPanel(value: string) {
    this.panelValues.update((set) => new Set(set).add(value));
    return () =>
      this.panelValues.update((set) => {
        const next = new Set(set);
        next.delete(value);
        return next;
      });
  }
}

/** Figma "Icon" of a Tabs Trigger: a 17 px icon (`currentColor`) before the label, or above it with `description`. */
@Directive({ selector: '[dsTabsIcon]' })
export class DsTabsIcon {}

/** Figma "Tabs Trigger": one tab; its content is the label. */
@Component({
  selector: 'button[dsTabsTrigger]',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    role: 'tab',
    '[id]': "tabs.idFor('tab', value())",
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-controls]': "tabs.panels().has(value()) ? tabs.idFor('panel', value()) : null",
    '[attr.tabindex]': 'tabStop() ? 0 : -1',
    '[disabled]': 'disabled()',
    '[attr.data-value]': 'value()',
    class: 'ds-tabs__trigger',
    '[class.ds-tabs__trigger--icon-top]': "layout() === 'icon-top'",
    '[class.ds-tabs__trigger--eyebrow]': "layout() === 'eyebrow'",
    '[attr.value]': 'null',
    '[attr.count]': 'null',
    '[attr.eyebrow]': 'null',
    '[attr.description]': 'null',
    '(click)': 'tabs.select(value())',
  },
  template: `
    <ng-template #icon>
      @if (iconSlot()) {
        <span class="ds-tabs__icon" aria-hidden="true"><ng-content select="[dsTabsIcon]" /></span>
      }
    </ng-template>
    <ng-template #label><span class="ds-tabs__label"><ng-content /></span></ng-template>
    <ng-template #counter>
      @if (count() !== undefined) {
        <span class="ds-tabs__count">{{ count() }}</span>
      }
    </ng-template>
    @if (layout() === 'icon-top') {
      <ng-container [ngTemplateOutlet]="icon" /><span class="ds-tabs__texts"><ng-container [ngTemplateOutlet]="label" /><span class="ds-tabs__description">{{ description() }}</span></span>
    } @else if (layout() === 'eyebrow') {
      <span class="ds-tabs__eyebrow">{{ eyebrow() }}</span><span class="ds-tabs__row"><ng-container [ngTemplateOutlet]="icon" /><ng-container [ngTemplateOutlet]="label" /><ng-container [ngTemplateOutlet]="counter" /></span>
    } @else {
      <ng-container [ngTemplateOutlet]="icon" /><ng-container [ngTemplateOutlet]="label" /><ng-container [ngTemplateOutlet]="counter" />
    }
  `,
})
export class DsTabsTrigger implements OnInit {
  /** The value this tab selects; its `dsTabsContent` has the same value. */
  readonly value = input.required<string>();
  /** Figma "Count": a number after the label (muted). */
  readonly count = input<string | number>();
  /** Figma Layout=Eyebrow: a small line above the label (a metric name, a step). */
  readonly eyebrow = input<string>();
  /** Figma Layout=Icon top: a small line under the label, with the icon above both. */
  readonly description = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Whether `value` is set: the list sees a tab added in an `@for` before its inputs are. */
  readonly ready = signal(false);

  protected readonly tabs = inject(DsTabs);
  private readonly list = inject(forwardRef(() => DsTabsList), { optional: true });
  protected readonly iconSlot = contentChild(DsTabsIcon);
  protected readonly selected = computed(() => this.tabs.value() === this.value());
  protected readonly tabStop = computed(() => (this.list ? this.list.tabValue() === this.value() : this.selected()));
  protected readonly layout = computed(() => (this.description() !== undefined ? 'icon-top' : this.eyebrow() !== undefined ? 'eyebrow' : 'inline'));

  ngOnInit() {
    this.ready.set(true);
  }
}

/** Figma "Tabs List": the row (or column) of tabs. Name it (`aria-label`) when the page has more than one. */
@Directive({
  selector: 'div[dsTabsList]',
  host: {
    role: 'tablist',
    '[attr.aria-orientation]': 'tabs.orientation()',
    class: 'ds-tabs-list',
    '[class.ds-tabs-list--secondary]': "tabs.variant() === 'secondary'",
    '[class.ds-tabs-list--line]': "tabs.variant() === 'line'",
    '[class.ds-tabs-list--primary]': "tabs.variant() === 'primary'",
    '[class.ds-tabs-list--vertical]': "tabs.orientation() === 'vertical'",
    '[class.ds-tabs-list--size-lg]': "tabs.size() === 'lg'",
    '[class.ds-tabs-list--full-width]': 'fullWidth()',
    '[attr.fullWidth]': 'null',
    '(keydown)': 'keydown($event)',
  },
})
export class DsTabsList {
  /** Not a Figma property ("Full width" demo): the list fills its container and the tabs share it. */
  readonly fullWidth = input(false, { transform: booleanAttribute });

  protected readonly tabs = inject(DsTabs);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly app = inject(ApplicationRef);
  private readonly triggers = contentChildren(DsTabsTrigger);
  /** One Tab stop: the selected tab, or the first enabled tab when none is selected. */
  readonly tabValue = computed(() => {
    const triggers = this.triggers().filter((t) => t.ready());
    const value = this.tabs.value();
    return triggers.some((t) => t.value() === value && !t.disabled()) ? value : triggers.find((t) => !t.disabled())?.value();
  });

  protected keydown(event: KeyboardEvent) {
    const keys = this.tabs.orientation() === 'vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    if (event.defaultPrevented || ![...keys, 'Home', 'End'].includes(event.key)) return;
    const items = [...this.host.nativeElement.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)')];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (at + (event.key === keys[1] ? 1 : -1) + items.length) % items.length;
    items[next].focus();
    const v = items[next].dataset['value'];
    if (v === undefined) return;
    this.tabs.select(v);
    // Render the new selection now, as React does: a Tab pressed right after the arrow must find the new tab stop and
    // the new panel (zoneless, the render would otherwise come a tick later, and hide the panel focus went to).
    this.app.tick();
  }
}

/** A panel shown while its tab is selected. It takes one Tab stop so keyboard users reach content without controls. */
@Component({
  selector: 'div[dsTabsContent]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'tabpanel',
    '[id]': "tabs.idFor('panel', value())",
    '[attr.aria-labelledby]': "tabs.idFor('tab', value())",
    tabindex: '0',
    '[hidden]': '!selected()',
    class: 'ds-tabs__content',
    '[attr.value]': 'null',
    '[attr.forceMount]': 'null',
  },
  template: `
    @if (selected() || forceMount()) {
      <ng-content />
    }
  `,
})
export class DsTabsContent {
  /** The value of the tab that shows this panel. */
  readonly value = input.required<string>();
  /** Keep the content in the page (hidden) while another tab is selected, e.g. to keep a form's state. */
  readonly forceMount = input(false, { transform: booleanAttribute });

  protected readonly tabs = inject(DsTabs);
  protected readonly selected = computed(() => this.tabs.value() === this.value());

  constructor() {
    effect((onCleanup) => onCleanup(this.tabs.registerPanel(this.value())));
  }
}
