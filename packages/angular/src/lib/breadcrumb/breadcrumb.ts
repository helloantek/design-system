import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, afterNextRender, afterRenderEffect, booleanAttribute, computed, contentChild, forwardRef, inject, input, untracked, viewChild } from '@angular/core';
import { DsButton } from '../button/button';
import { DS_MENU_ROOT, DsDropdownMenu, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (ds-breadcrumb*); these components render ds-react's Breadcrumb markup: a nav
// landmark holding an ordered list; separators are drawn between the items and hidden from assistive technology.

/** Figma "Breadcrumb Separator" Type. */
export type BreadcrumbSeparatorType = 'chevron' | 'slash' | 'dot';

const svg = (body: string) =>
  `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.154" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
// Figma "chevron-right" and "dot" at 17.33 px (the 16 px icons scaled 13/12, their 1.25 px stroke kept).
const SEPARATORS: Record<BreadcrumbSeparatorType, string> = {
  chevron: svg('<path d="m6 12 4-4-4-4"></path>'),
  slash: '/',
  dot: svg('<circle cx="8" cy="8" r=".67"></circle>'),
};

const separatorClass = (type: BreadcrumbSeparatorType) => `ds-breadcrumb__separator${type === 'chevron' ? '' : ` ds-breadcrumb__separator--${type}`}`;

/** The separators a Breadcrumb drew itself, with the type each shows. */
const drawn = new WeakMap<Element, BreadcrumbSeparatorType>();

function draw(li: HTMLElement, type: BreadcrumbSeparatorType) {
  if (drawn.get(li) === type) return;
  drawn.set(li, type);
  li.className = separatorClass(type);
  li.innerHTML = SEPARATORS[type];
}

/**
 * A trail of links to the current page: Sort UI 2.0 "Breadcrumb".
 *
 *     <nav dsBreadcrumb separator="slash">
 *       <li dsBreadcrumbItem href="/">Home</li>
 *       <li dsBreadcrumbItem href="/projects">Projects</li>
 *       <li dsBreadcrumbItem current>Onboarding flow</li>
 *     </nav>
 *
 * Its items (`dsBreadcrumbItem`, `dsBreadcrumbEllipsis`) go into an ordered list, with a separator between each two.
 */
@Component({
  selector: 'nav[dsBreadcrumb]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-breadcrumb', '[attr.aria-label]': 'ariaLabel()', '[attr.separator]': 'null' },
  template: `<ol #list class="ds-breadcrumb__list"><ng-content /></ol>`,
})
export class DsBreadcrumb {
  /** Figma "Breadcrumb Separator" Type, drawn between the items (default `chevron`). */
  readonly separator = input<BreadcrumbSeparatorType>('chevron');
  /** Names the landmark (default "Breadcrumb"). */
  readonly ariaLabel = input('Breadcrumb', { alias: 'aria-label' });
  private readonly list = viewChild.required<ElementRef<HTMLOListElement>>('list');

  constructor() {
    // Keep a separator before every item but the first, as the items come and go.
    afterRenderEffect({ write: () => this.sync(this.separator()) });
    const observer = new MutationObserver(() => this.sync(untracked(this.separator)));
    afterNextRender(() => observer.observe(this.list().nativeElement, { childList: true }));
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  private sync(type: BreadcrumbSeparatorType) {
    const list = this.list().nativeElement;
    let seenItem = false;
    let before: Element | null = null; // a separator since the last item
    for (const el of Array.from(list.children)) {
      if (el.classList.contains('ds-breadcrumb__separator')) {
        // A separator written by hand stays as written; a drawn one stays only between two items.
        if (!drawn.has(el)) before = el;
        else if (!seenItem || before) el.remove();
        else {
          draw(el as HTMLElement, type);
          before = el;
        }
      } else if (el.classList.contains('ds-breadcrumb__item')) {
        if (seenItem && !before) {
          const li = document.createElement('li');
          li.setAttribute('role', 'presentation');
          li.setAttribute('aria-hidden', 'true');
          draw(li, type);
          list.insertBefore(li, el);
        }
        seenItem = true;
        before = null;
      }
    }
    if (before && drawn.has(before)) before.remove();
  }
}

/** Figma "Breadcrumb Separator", for a list built by hand; `dsBreadcrumb` draws its own between the items. */
@Component({
  selector: 'li[dsBreadcrumbSeparator]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'presentation', 'aria-hidden': 'true', '[class]': 'classes()', '[attr.type]': 'null' },
  template: `
    @switch (type()) {
      @case ('slash') { / }
      @case ('dot') {
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.154" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r=".67" /></svg>
      }
      @default {
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.154" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 12 4-4-4-4" /></svg>
      }
    }
  `,
})
export class DsBreadcrumbSeparator {
  readonly type = input<BreadcrumbSeparatorType>('chevron');
  protected readonly classes = computed(() => separatorClass(this.type()));
}

/** Figma "Icon" of a Breadcrumb Item: an icon before the label. */
@Directive({ selector: '[dsBreadcrumbIcon]' })
export class DsBreadcrumbIcon {}

/** Your own link element in a Breadcrumb Item (e.g. `<a routerLink dsBreadcrumbLink>`), with the breadcrumb's look. */
@Directive({ selector: '[dsBreadcrumbLink]', host: { class: 'ds-breadcrumb__link' } })
export class DsBreadcrumbLink {}

/** Figma type=dropdown: the menu items of a Breadcrumb Item (e.g. sibling pages), on an `ng-container`. */
@Directive({ selector: '[dsBreadcrumbMenu]' })
export class DsBreadcrumbMenu {}

// Menu items projected into an item's own Dropdown Menu are declared outside it, so the item hands them its menu.
interface MenuOwner {
  menu: () => DsDropdownMenu | undefined;
}
const menuRoot = (owner: () => unknown) => ({
  provide: DS_MENU_ROOT,
  useFactory: () => {
    const self = inject(forwardRef(owner as () => new () => MenuOwner)) as MenuOwner;
    return { close: (focusTrigger: boolean) => self.menu()?.close(focusTrigger) };
  },
});

/**
 * One step of the trail: Figma "Breadcrumb Item".
 *
 * - type=link: `href` (or your own link marked `dsBreadcrumbLink`, e.g. a router link);
 * - type=active: `current`, the current page as text with `aria-current="page"`;
 * - type=dropdown: menu items in `<ng-container dsBreadcrumbMenu>` (named with `menuLabel`); the label opens them.
 *
 * An icon marked `dsBreadcrumbIcon` goes before the label.
 */
@Component({
  selector: 'li[dsBreadcrumbItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [menuRoot(() => DsBreadcrumbItem)],
  host: { class: 'ds-breadcrumb__item', '[attr.href]': 'null', '[attr.current]': 'null', '[attr.menuLabel]': 'null' },
  template: `
    <ng-template #label><ng-content select="[dsBreadcrumbIcon]" /><ng-content /></ng-template>
    @if (current()) {
      <span class="ds-breadcrumb__page" aria-current="page"><ng-container [ngTemplateOutlet]="label" /></span>
    } @else if (menuItems()) {
      <div dsDropdownMenu [aria-label]="menuLabel()">
        <button type="button" class="ds-breadcrumb__link ds-breadcrumb__link--menu" dsDropdownMenuTrigger>
          <span class="ds-breadcrumb__label"><ng-container [ngTemplateOutlet]="label" /></span>
          <svg class="ds-breadcrumb__chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
        </button>
        <ng-content select="[dsBreadcrumbMenu]" />
      </div>
    } @else if (link()) {
      <ng-content select="[dsBreadcrumbLink]" />
    } @else {
      <a class="ds-breadcrumb__link" [attr.href]="href() ?? null"><ng-container [ngTemplateOutlet]="label" /></a>
    }
  `,
  imports: [NgTemplateOutlet, DsDropdownMenu, DsDropdownMenuTrigger],
})
export class DsBreadcrumbItem {
  /** Figma type=link: where the step goes. */
  readonly href = input<string>();
  /** Figma type=active: the current page. */
  readonly current = input(false, { transform: booleanAttribute });
  /** Names the menu (type=dropdown). */
  readonly menuLabel = input<string>();
  protected readonly menuItems = contentChild(DsBreadcrumbMenu);
  protected readonly link = contentChild(DsBreadcrumbLink);
  readonly menu = viewChild(DsDropdownMenu);
}

/**
 * Figma "Breadcrumb Ellipsis": a Ghost xs icon button that opens a menu of the steps left out of the trail; its
 * content is the menu's items.
 */
@Component({
  selector: 'li[dsBreadcrumbEllipsis]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [menuRoot(() => DsBreadcrumbEllipsis)],
  host: { class: 'ds-breadcrumb__item', '[attr.aria-label]': 'null' },
  template: `
    <div dsDropdownMenu>
      <button dsButton variant="ghost" size="xs" class="ds-breadcrumb__ellipsis" [attr.aria-label]="ariaLabel()" dsDropdownMenuTrigger>
        <svg dsIcon viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="7" cy="7" r=".58" /><circle cx="11.08" cy="7" r=".58" /><circle cx="2.92" cy="7" r=".58" />
        </svg>
      </button>
      <ng-content />
    </div>
  `,
  imports: [DsButton, DsIcon, DsDropdownMenu, DsDropdownMenuTrigger],
})
export class DsBreadcrumbEllipsis {
  /** Names the button (default "Show more pages"). */
  readonly ariaLabel = input('Show more pages', { alias: 'aria-label' });
  readonly menu = viewChild(DsDropdownMenu);
}
