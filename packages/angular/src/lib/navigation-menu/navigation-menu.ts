import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  viewChild,
} from '@angular/core';
import { uniqueId } from '../internal/ids';
import { popupPlacement } from '../internal/placement';
import { leadingStyles } from '../internal/styles';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-navigation-menu*); these components render ds-react's NavigationMenu
// markup and behaviour: a nav landmark with a list of triggers and links. A trigger is a button with aria-expanded
// that opens its panel of links under it: on click, on Enter / Space / Arrow Down (focus moves to the first link), or
// after resting the mouse on it. One panel is open at a time; Escape, a click outside or focus leaving the item closes
// it. Arrow Left / Right move between the top-level items.

const HOVER_OPEN_MS = 150;
const HOVER_CLOSE_MS = 250;

/**
 * Sort UI 2.0 "Navigation Menu" on a native `<nav>` (named "Main" unless `aria-label` says otherwise):
 *
 *     <nav dsNavigationMenu [(value)]="open">
 *       <li dsNavigationMenuItem value="product" label="Product">
 *         <ul dsNavigationMenuList><li><a dsNavigationMenuLink href="/hosting" title="Hosting"></a></li> …</ul>
 *       </li>
 *       <li dsNavigationMenuItem href="/pricing" label="Pricing"></li>
 *     </nav>
 */
@Component({
  selector: 'nav[dsNavigationMenu]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-navigation-menu', '[attr.aria-label]': 'ariaLabel()', '[attr.value]': 'null', '(keydown)': 'keys($event)' },
  template: `<ul class="ds-navigation-menu__list"><ng-content /></ul>`,
})
export class DsNavigationMenu {
  /** Names the landmark (default "Main"). */
  readonly ariaLabel = input('Main', { alias: 'aria-label' });
  /** The `value` of the item whose panel is open (`null`: none); two-way with `[(value)]`. */
  readonly value = model<string | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    // A click outside closes the open panel.
    const outside = (event: Event) => {
      if (this.value() !== null && !this.host.contains(event.target as Node)) this.value.set(null);
    };
    document.addEventListener('pointerdown', outside);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('pointerdown', outside));
  }

  // Arrow Left / Right (and Home / End) move between the top-level triggers and links.
  protected keys(event: KeyboardEvent) {
    if (event.defaultPrevented || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tops = [...this.host.querySelectorAll<HTMLElement>(':scope > .ds-navigation-menu__list > li > .ds-navigation-menu__trigger')].filter(
      (el) => !(el as HTMLButtonElement).disabled && el.getAttribute('aria-disabled') !== 'true',
    );
    const at = tops.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tops.length - 1 : (at + (event.key === 'ArrowRight' ? 1 : -1) + tops.length) % tops.length;
    tops[next].focus();
  }
}

/**
 * A top-level item on a native `<li>`: Figma "Navigation Menu Trigger" with its panel (the content), or Type=Link
 * with `href`.
 */
@Component({
  selector: 'li[dsNavigationMenuItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ds-navigation-menu__item',
    '[attr.label]': 'null',
    '[attr.value]': 'null',
    '[attr.href]': 'null',
    '[attr.active]': 'null',
    '[attr.disabled]': 'null',
    '[attr.width]': 'null',
    '[attr.align]': 'null',
    '[attr.flush]': 'null',
    '[attr.contentClass]': 'null',
    '(pointermove)': 'move($event)',
    '(pointerleave)': 'leave($event)',
    '(keydown)': 'itemKeys($event)',
    '(focusout)': 'blur($event)',
  },
  template: `
    @if (href() !== undefined) {
      <a
        class="ds-navigation-menu__trigger"
        [attr.href]="disabled() ? null : href()"
        [attr.aria-current]="active() ? 'page' : null"
        [attr.aria-disabled]="disabled() || null"
        [attr.role]="disabled() ? 'link' : null"
        (focus)="menu.value.set(null)"
        >{{ label() }}</a>
    } @else {
      <button #trigger type="button" class="ds-navigation-menu__trigger" [attr.aria-expanded]="open()" [attr.aria-controls]="contentId" [disabled]="disabled()" (click)="click()" (keydown)="triggerKeys($event)">{{ label() }}<svg class="ds-navigation-menu__chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.43" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></button>
      <div #content [id]="contentId" [hidden]="!open()" [class]="contentClasses()" [style.--navigation-menu-width]="width() || null"><ng-content /></div>
    }
  `,
})
export class DsNavigationMenuItem {
  /** The trigger's label (Figma "Label"). */
  readonly label = input.required<string>();
  /** Names the item for the menu's `value`. */
  readonly value = input<string>();
  /** Figma Type=Link: the item is a link to this URL instead of a trigger with a panel. */
  readonly href = input<string>();
  /** Figma State=Active on a link: the current page (`aria-current="page"`). */
  readonly active = input(false, { transform: booleanAttribute });
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Panel width (default 288 px), e.g. `368px`. */
  readonly width = input<string>();
  /** Lines the panel up with the trigger's start (default) or end edge. */
  readonly align = input<'start' | 'end'>('start');
  /** No padding inside the panel, for content with its own columns ("Groups" demo). */
  readonly flush = input(false, { transform: booleanAttribute });
  /** Classes for the panel. */
  readonly contentClass = input<string>();
  /** Fires when the item's panel opens or closes. */
  readonly openChange = output<boolean>();

  protected readonly menu = inject(DsNavigationMenu);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly app = inject(ApplicationRef);
  private readonly ownId = uniqueId('ds-navigation-menu');
  protected readonly contentId = `${this.ownId}-content`;
  private readonly key = computed(() => this.value() ?? this.ownId);
  protected readonly open = computed(() => this.href() === undefined && this.menu.value() === this.key());
  private readonly trigger = viewChild<ElementRef<HTMLElement>>('trigger');
  private readonly content = viewChild<ElementRef<HTMLElement>>('content');
  protected readonly contentClasses = computed(() =>
    ['ds-navigation-menu__content', this.align() === 'end' && 'ds-navigation-menu__content--end', this.flush() && 'ds-navigation-menu__content--flush', this.contentClass()].filter(Boolean).join(' '),
  );
  private timer: ReturnType<typeof setTimeout> | undefined;
  private hoverOpenedAt = 0;
  private opening = false;
  private openedByHover = false;

  constructor() {
    popupPlacement(() => this.content()?.nativeElement, () => this.open(), () => 'bottom', { flip: false });
    let was: boolean | undefined;
    effect(() => {
      const open = this.open();
      if (was !== undefined && was !== open) this.openChange.emit(open);
      was = open;
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  // Closing only closes this item's panel, even when a timer fires after another item has opened.
  private setOpen(next: boolean) {
    if (next) this.menu.value.set(this.key());
    else if (this.menu.value() === this.key()) this.menu.value.set(null);
  }

  // Resting a moving mouse on the trigger opens the panel; leaving the item closes a panel the mouse opened, after a
  // moment (touch and pen use click). A click, a key or focus leaving decides over a pending hover.
  private cancelHover() {
    clearTimeout(this.timer);
    this.opening = false;
  }

  protected move(event: PointerEvent) {
    if (this.href() !== undefined || event.pointerType !== 'mouse' || this.disabled()) return;
    if (this.open()) {
      this.cancelHover();
      return;
    }
    if (this.opening) return;
    this.opening = true;
    this.timer = setTimeout(
      () => {
        this.opening = false;
        this.hoverOpenedAt = Date.now();
        this.openedByHover = true;
        this.setOpen(true);
      },
      this.menu.value() === null ? HOVER_OPEN_MS : 0,
    );
  }

  protected leave(event: PointerEvent) {
    if (this.href() !== undefined || event.pointerType !== 'mouse') return;
    clearTimeout(this.timer);
    this.opening = false;
    if (this.open() && this.openedByHover) this.timer = setTimeout(() => this.setOpen(false), HOVER_CLOSE_MS);
  }

  // A click toggles, except right after the mouse opened it (the click that follows resting on the trigger).
  protected click() {
    this.cancelHover();
    if (this.open() && Date.now() - this.hoverOpenedAt < 500) {
      this.openedByHover = false;
      return;
    }
    this.hoverOpenedAt = 0;
    this.openedByHover = false;
    this.setOpen(!this.open());
  }

  protected triggerKeys(event: KeyboardEvent) {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    this.cancelHover();
    this.openedByHover = false;
    this.setOpen(true);
    // Render the open panel now, then move focus to its first link.
    this.app.tick();
    this.host.querySelector<HTMLElement>('.ds-navigation-menu__content a, .ds-navigation-menu__content button')?.focus();
  }

  protected itemKeys(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.open()) {
      event.stopPropagation();
      this.cancelHover();
      this.setOpen(false);
      this.trigger()?.nativeElement.focus();
    }
  }

  // Focus leaving the item (Tab past the last link, or to another item) closes the panel.
  protected blur(event: FocusEvent) {
    if (this.open() && !this.host.contains(event.relatedTarget as Node | null) && event.relatedTarget !== null) {
      this.cancelHover();
      this.setOpen(false);
    }
  }
}

/**
 * A list of links in a panel on a native `<ul>`: a column, or a grid of `columns`. Put each link in an `<li>`.
 */
@Directive({ selector: 'ul[dsNavigationMenuList]', host: { class: 'ds-navigation-menu__links', '[attr.columns]': 'null' } })
export class DsNavigationMenuList {
  /** Equal columns ("Grid" demo); default 1. */
  readonly columns = input(1, { transform: numberAttribute });

  constructor() {
    leadingStyles(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => ({ '--navigation-menu-columns': this.columns() !== 1 ? this.columns() : undefined }));
  }
}

/** Figma "Navigation Menu Link" on a native `<a>`: `title`, `description`, and a 16 px icon marked `dsIcon`. */
@Component({
  selector: 'a[dsNavigationMenuLink]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.aria-current]': "active() ? 'page' : null",
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.iconPlacement]': 'null',
    '[attr.active]': 'null',
  },
  template: `@if (icon()) {<span class="ds-navigation-menu__link-icon" aria-hidden="true"><ng-content select="[dsIcon]" /></span>}<span class="ds-navigation-menu__link-text"><span class="ds-navigation-menu__link-title">{{ title() }}</span>@if (description() !== undefined) {<span class="ds-navigation-menu__link-description">{{ description() }}</span>}</span>`,
})
export class DsNavigationMenuLink {
  /** The link's title (14/20, Medium with a description). */
  readonly title = input.required<string>();
  /** A 12/16 muted line under the title. */
  readonly description = input<string>();
  /** The icon before the text (default) or above it. */
  readonly iconPlacement = input<'start' | 'top'>('start');
  /** Figma State=Active: the current page (`aria-current="page"`). */
  readonly active = input(false, { transform: booleanAttribute });

  protected readonly icon = contentChild(DsIcon, { descendants: false });
  protected readonly classes = computed(() => ['ds-navigation-menu__link', this.icon() && this.iconPlacement() === 'top' && 'ds-navigation-menu__link--top'].filter(Boolean).join(' '));
}
