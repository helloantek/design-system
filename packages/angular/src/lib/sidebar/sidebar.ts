import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, Directive, type OnInit, booleanAttribute, computed, contentChild, inject, input, model, output, signal } from '@angular/core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-sidebar*); these components render ds-react's Sidebar markup: a page layout
// with a sidebar that collapses to an icon rail (dsSidebarTrigger), groups of links with optional collapsible sections,
// and nested sub menus. Narrow screens start collapsed; opening the sidebar there lays it over the content, and a click
// on the dimmed content or Escape closes it.

// Figma "Sidebar Collapse Icon" Variant=Default (chevron-right) and the toggle's panel icon.
const CHEVRON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 12 4-4-4-4" /></svg>';
const PANEL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.67" width="12" height="10.67" rx="1.33" /><path d="M6 2.67v10.66" /></svg>';

const NARROW = '(max-width: 40rem)';
const narrow = () => typeof window !== 'undefined' && !!window.matchMedia?.(NARROW).matches;

/**
 * The page: a `dsSidebar` beside a `dsSidebarInset`, sharing the collapsed state (`[(collapsed)]`; left out, narrow
 * screens start collapsed). Its parts read it by injecting `DsSidebarLayout`.
 *
 *     <div dsSidebarLayout>
 *       <aside dsSidebar aria-label="Workspace">
 *         <div dsSidebarContent><div dsSidebarGroup label="Workspace"><li dsSidebarMenuItem label="Projects" href="#projects">…</li></div></div>
 *       </aside>
 *       <main dsSidebarInset><button dsSidebarTrigger></button>…</main>
 *     </div>
 */
@Component({
  selector: 'div[dsSidebarLayout]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.data-state]': "isCollapsed() ? 'collapsed' : 'expanded'",
    class: 'ds-sidebar-layout',
    '[attr.collapsed]': 'null',
    '(keydown)': 'onKeyDown($event)',
  },
  template: `
    <ng-content />
    <!-- On narrow screens the open sidebar lies over the content; this scrim dims it, and a click on it closes the sidebar. -->
    <div class="ds-sidebar-scrim" aria-hidden="true" (click)="collapsed.set(true)"></div>
  `,
})
export class DsSidebarLayout implements OnInit {
  /** Collapsed to the icon rail. Two-way: `[(collapsed)]`; left out, narrow screens start collapsed. */
  readonly collapsed = model<boolean | undefined>(undefined);
  readonly isCollapsed = computed(() => this.collapsed() ?? false);
  readonly sidebarId = `${uniqueId('ds-sidebar')}-sidebar`;

  ngOnInit() {
    // Narrow screens start with the rail, unless the app chose.
    if (this.collapsed() === undefined && narrow()) this.collapsed.set(true);
  }

  toggle() {
    this.collapsed.set(!this.isCollapsed());
  }

  protected onKeyDown(event: KeyboardEvent) {
    // Escape closes the sidebar where it lies over the content (narrow screens).
    if (event.key === 'Escape' && !event.defaultPrevented && !this.isCollapsed() && narrow()) this.collapsed.set(true);
  }
}

/** Sort UI 2.0 "Sidebar": `variant` default (full height, a line on its end edge) or floating (a rounded card 8 px in). Name it with `aria-label`. */
@Component({
  selector: 'aside[dsSidebar]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[id]': 'id() ?? layout?.sidebarId ?? null', class: 'ds-sidebar', '[class.ds-sidebar--floating]': "variant() === 'floating'", '[attr.variant]': 'null' },
  template: `<div class="ds-sidebar__panel"><ng-content /></div>`,
})
export class DsSidebar {
  readonly variant = input<'default' | 'floating'>('default');
  readonly id = input<string>();
  protected readonly layout = inject(DsSidebarLayout, { optional: true });
}

/** Figma "Header": 8 px padding, a line under it (`plain`: none). */
@Directive({ selector: 'div[dsSidebarHeader]', host: { class: 'ds-sidebar__header', '[class.ds-sidebar__header--plain]': 'plain()', '[attr.plain]': 'null' } })
export class DsSidebarHeader {
  readonly plain = input(false, { transform: booleanAttribute });
}

/** Figma "Content": the scrolling groups. */
@Directive({ selector: 'div[dsSidebarContent]', host: { class: 'ds-sidebar__content' } })
export class DsSidebarContent {}

/** Figma "Footer": 8 px padding, a line over it (`plain`: none). */
@Directive({ selector: 'div[dsSidebarFooter]', host: { class: 'ds-sidebar__footer', '[class.ds-sidebar__footer--plain]': 'plain()', '[attr.plain]': 'null' } })
export class DsSidebarFooter {
  readonly plain = input(false, { transform: booleanAttribute });
}

/** Figma "action" of a group label or "dropdown" of an item: an icon button (or a Dropdown Menu) at the end of the row. */
@Directive({ selector: '[dsSidebarAction]' })
export class DsSidebarAction {}

/** Figma "leading-icon" of an item: a 16 px icon (the only thing the collapsed rail shows); with `size="lg"` a 32 px picture. */
@Directive({ selector: '[dsSidebarIcon]' })
export class DsSidebarIcon {}

/** An icon at the end of an item instead of the chevron (Figma Collapse Icon Up Down / Vertical, e.g. a switcher). */
@Directive({ selector: '[dsSidebarEndIcon]' })
export class DsSidebarEndIcon {}

/**
 * Figma "Sidebar Group": a labelled list of `li[dsSidebarMenuItem]`s. Without `label` it is a plain list; `collapsible`
 * makes the label a button that opens and closes it (`[(open)]`, open by default).
 */
@Component({
  selector: 'div[dsSidebarGroup]',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'group',
    '[attr.aria-labelledby]': "label() !== undefined ? id + '-label' : null",
    class: 'ds-sidebar__group',
    '[attr.label]': 'null',
    '[attr.labelSize]': 'null',
    '[attr.collapsible]': 'null',
    '[attr.open]': 'null',
  },
  template: `
    <ng-template #menu><ul class="ds-sidebar__menu"><ng-content /></ul></ng-template>
    @if (label() !== undefined) {
      <div class="ds-sidebar__group-head">
        @if (collapsible()) {
          <button type="button" [id]="id + '-label'" [class]="labelClass()" [attr.aria-expanded]="open()" [attr.aria-controls]="id + '-items'" (click)="open.set(!open())"><span class="ds-sidebar__group-text">{{ label() }}</span><span class="ds-sidebar__chevron">${CHEVRON}</span></button>
        } @else {
          <div [id]="id + '-label'" [class]="labelClass()"><span class="ds-sidebar__group-text">{{ label() }}</span></div>
        }
        @if (action()) {
          <span class="ds-sidebar__action"><ng-content select="[dsSidebarAction]" /></span>
        }
      </div>
    }
    @if (collapsible()) {
      <div [id]="id + '-items'" class="ds-sidebar__sub" [attr.data-state]="open() ? 'open' : 'closed'"><div class="ds-sidebar__sub-clip"><ng-container [ngTemplateOutlet]="menu" /></div></div>
    } @else {
      <ng-container [ngTemplateOutlet]="menu" />
    }
  `,
})
export class DsSidebarGroup {
  /** Figma "Sidebar Group Label". */
  readonly label = input<string>();
  /** Figma Size: `default` (14/20) or `sm` (12/16, as the demos use). */
  readonly labelSize = input<'default' | 'sm'>('default');
  /** Figma Collapsible: the label is a button that opens and closes the group. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  /** A collapsible group's open state (open by default). Two-way: `[(open)]`. */
  readonly open = model(true);

  protected readonly id = uniqueId('ds-sidebar-group');
  protected readonly action = contentChild(DsSidebarAction, { descendants: false });
  protected readonly labelClass = computed(() => (this.labelSize() === 'sm' ? 'ds-sidebar__group-label ds-sidebar__group-label--sm' : 'ds-sidebar__group-label'));
}

/**
 * Figma "Sidebar Menu Item" with its "Sidebar Menu Button": a link (`href`) or a button; with `li[dsSidebarMenuItem]`
 * children (Figma "Sidebar Menu Sub Item") a button that opens them (`[(open)]`). Projected content is marked
 * `dsSidebarIcon`, `dsSidebarEndIcon` and `dsSidebarAction`; `(itemClick)` fires on a click.
 *
 * In a template an `<li>` closes the open `<li>` (HTML's rule), so put sub items in an `<ng-container>`:
 *
 *     <li dsSidebarMenuItem label="Components"><ng-container>
 *       <li dsSidebarMenuItem label="Forms" href="#forms"></li> …
 *     </ng-container></li>
 */
@Component({
  selector: 'li[dsSidebarMenuItem]',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-sidebar__item',
    '[attr.label]': 'null',
    '[attr.href]': 'null',
    '[attr.active]': 'null',
    '[attr.size]': 'null',
    '[attr.description]': 'null',
    '[attr.badge]': 'null',
    '[attr.disabled]': 'null',
    '[attr.open]': 'null',
  },
  template: `
    <ng-template #content>
      @if (icon()) {<span class="ds-sidebar__icon" aria-hidden="true"><ng-content select="[dsSidebarIcon]" /></span>}
      @if (size() === 'lg') {
        <span class="ds-sidebar__text"><span class="ds-sidebar__label">{{ label() }}</span>@if (description() !== undefined) {<span class="ds-sidebar__description">{{ description() }}</span>}</span>
      } @else {
        <span class="ds-sidebar__label">{{ label() }}</span>
      }
      @if (badge() !== undefined) {<span class="ds-sidebar__badge">{{ badge() }}</span>}
      @if (hasSub()) {
        <span class="ds-sidebar__chevron" aria-hidden="true">${CHEVRON}</span>
      } @else if (endIcon()) {
        <span class="ds-sidebar__chevron ds-sidebar__chevron--static" aria-hidden="true"><ng-content select="[dsSidebarEndIcon]" /></span>
      }
    </ng-template>
    @if (href() !== undefined && !hasSub()) {
      <a [attr.href]="disabled() ? null : href()" [attr.aria-current]="active() ? 'page' : null" [attr.aria-disabled]="disabled() || null" [attr.title]="tip()" [class]="classes()" (click)="clicked($event)"><ng-container [ngTemplateOutlet]="content" /></a>
    } @else {
      <button
        type="button"
        [disabled]="disabled()"
        [attr.data-active]="active() ? '' : null"
        [attr.aria-expanded]="hasSub() ? open() : null"
        [attr.aria-controls]="hasSub() ? id + '-sub' : null"
        [attr.title]="tip()"
        [class]="classes()"
        (click)="clicked($event)"
      ><ng-container [ngTemplateOutlet]="content" /></button>
    }
    @if (action()) {
      <span class="ds-sidebar__action"><ng-content select="[dsSidebarAction]" /></span>
    }
    @if (hasSub()) {
      <div [id]="id + '-sub'" class="ds-sidebar__sub" [attr.data-state]="open() ? 'open' : 'closed'">
        <div class="ds-sidebar__sub-clip"><ul class="ds-sidebar__menu ds-sidebar__menu--sub"><ng-content /></ul></div>
      </div>
    }
  `,
})
export class DsSidebarMenuItem {
  /** The item's name (Figma "Menu Item"). */
  readonly label = input.required<string>();
  /** A link to this URL; without it the item is a button (or opens its sub menu). */
  readonly href = input<string>();
  /** Figma State=active: the current page (`aria-current="page"`). */
  readonly active = input(false, { transform: booleanAttribute });
  /** Figma Size: `default` (32 px), `sm` (28 px) or `lg` (48 px, with `description`). */
  readonly size = input<'default' | 'sm' | 'lg'>('default');
  /** Size=lg: a 12/16 muted line under the name (a handle, a plan). */
  readonly description = input<string>();
  /** Figma "Badge": a count or short note at the end. */
  readonly badge = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The sub menu's open state. Two-way: `[(open)]`. */
  readonly open = model(false);
  /** A click on the item (after which a parent item opens or closes its sub menu, unless prevented). */
  readonly itemClick = output<MouseEvent>();

  protected readonly id = uniqueId('ds-sidebar-item');
  private readonly layout = inject(DsSidebarLayout, { optional: true });
  protected readonly icon = contentChild(DsSidebarIcon, { descendants: false });
  protected readonly endIcon = contentChild(DsSidebarEndIcon, { descendants: false });
  protected readonly action = contentChild(DsSidebarAction, { descendants: false });
  // Sub items register with the item they sit in (through DI, so an <ng-container> around them does not matter).
  private readonly parent = inject(DsSidebarMenuItem, { optional: true, skipSelf: true });
  private readonly subCount = signal(0);
  protected readonly hasSub = computed(() => this.subCount() > 0);
  protected readonly classes = computed(() => (this.size() === 'default' ? 'ds-sidebar__button' : `ds-sidebar__button ds-sidebar__button--${this.size()}`));
  // The collapsed rail shows icons only; the label also names the item in a native tooltip there.
  protected readonly tip = computed(() => (this.layout?.isCollapsed() ? this.label() : null));

  constructor() {
    this.parent?.subCount.update((n) => n + 1);
    inject(DestroyRef).onDestroy(() => this.parent?.subCount.update((n) => n - 1));
  }

  protected clicked(event: MouseEvent) {
    this.itemClick.emit(event);
    if (event.defaultPrevented || this.disabled()) return;
    if (this.hasSub() && this.href() === undefined) this.open.set(!this.open());
  }
}

/** The panel-icon button that collapses and expands the sidebar (named "Toggle sidebar" unless `aria-label` says otherwise). */
@Component({
  selector: 'button[dsSidebarTrigger]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-expanded]': 'layout ? !layout.isCollapsed() : null',
    '[attr.aria-controls]': 'layout?.sidebarId ?? null',
    class: 'ds-sidebar-trigger',
    '(click)': 'clicked($event)',
  },
  template: PANEL,
})
export class DsSidebarTrigger {
  readonly ariaLabel = input('Toggle sidebar', { alias: 'aria-label' });
  protected readonly layout = inject(DsSidebarLayout, { optional: true });

  protected clicked(event: MouseEvent) {
    queueMicrotask(() => {
      if (!event.defaultPrevented) this.layout?.toggle();
    });
  }
}

/** The page content beside the sidebar, on a `<main>` (or a `<div>` when the layout sits inside a page that has its main). */
@Directive({ selector: '[dsSidebarInset]', host: { class: 'ds-sidebar-inset' } })
export class DsSidebarInset {}
