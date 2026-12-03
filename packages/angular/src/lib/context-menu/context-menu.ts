import { ApplicationRef, ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, booleanAttribute, computed, forwardRef, inject, input, output, signal, viewChild } from '@angular/core';
import { DS_MENU_ROOT, MenuKeys, itemsOf, unhover, type DsMenuRoot } from '../dropdown-menu/dropdown-menu';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-context-menu, ds-dropdown*); these components render ds-react's
// ContextMenu markup and behaviour: a right-click (or Shift+F10 / the Menu key) opens a WAI-ARIA menu at the pointer,
// and focus moves onto it as in Dropdown Menu. The items are the Dropdown Menu parts.

/** Keeps a menu of this size, opened at (x, y), inside the viewport: left of the pointer near the right edge, moved up near the bottom. */
function fit(x: number, y: number, width: number, height: number) {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  return {
    left: x + width > vw ? Math.max(0, x - width) : x,
    top: y + height > vh ? Math.max(0, vh - height) : y,
  };
}

/**
 * Figma "Context Menu": Dropdown Menu Content opened at the pointer. The area (marked `dsContextMenuTrigger`) opens it
 * on a right-click, or with Shift+F10 or the Menu key while it has focus; the rest is the menu's items.
 *
 *     <div dsContextMenu aria-label="Photo" menuStyle="width: 224px;">
 *       <div dsContextMenuTrigger class="photo">…</div>
 *       <div dsDropdownMenuItem shortcut="⌘C">Copy image</div> …
 *     </div>
 */
@Component({
  selector: 'div[dsContextMenu]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: DS_MENU_ROOT, useExisting: forwardRef(() => DsContextMenu) }],
  host: { class: 'ds-context-menu', '[attr.aria-label]': 'null', '[attr.disabled]': 'null', '[attr.menuClass]': 'null', '[attr.menuStyle]': 'null' },
  template: `
    <ng-content select="[dsContextMenuTrigger]" />
    <div
      #menu
      [id]="menuId"
      role="menu"
      tabindex="-1"
      [class]="menuClasses()"
      [style]="menuStyle() ?? null"
      [attr.aria-label]="ariaLabel()"
      [hidden]="!open()"
      (contextmenu)="$event.preventDefault()"
      (keydown)="menuKeys($event)"
      (mouseleave)="unhover($event)"
    >
      <ng-content />
    </div>
  `,
})
export class DsContextMenu implements DsMenuRoot {
  /** Names the menu (the area does not), e.g. "Photo actions". */
  readonly ariaLabel = input.required<string>({ alias: 'aria-label' });
  /** Leaves the browser's own menu in place. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Classes for the menu (Figma "Dropdown Menu Content"), e.g. to set its width. */
  readonly menuClass = input<string>();
  /** Style for the menu, e.g. its width; its position is set by the component. */
  readonly menuStyle = input<string>();
  /** Fires when the menu opens or closes. */
  readonly openChange = output<boolean>();

  readonly menuId = `${uniqueId('ds-context-menu')}-menu`;
  readonly open = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  private readonly app = inject(ApplicationRef);
  private readonly keys = new MenuKeys();
  private trigger: HTMLElement | null = null;
  // A keyboard opening also fires a contextmenu event on some systems; that one must not move the menu.
  private openedByKey = 0;
  protected readonly menuClasses = computed(() => ['ds-dropdown__content', this.menuClass()].filter(Boolean).join(' '));
  protected readonly unhover = unhover;

  constructor() {
    // A click outside closes the menu, as do focus leaving it, scrolling, resizing and the window losing focus.
    const outside = (event: Event) => {
      if (this.open() && !this.host.contains(event.target as Node)) this.close(false);
    };
    const dismiss = (event: Event) => {
      if (this.open() && !this.menu().nativeElement.contains(event.target as Node)) this.close(false);
    };
    const blur = () => this.close(false);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', blur);
    window.addEventListener('blur', blur);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', blur);
      window.removeEventListener('blur', blur);
    });
  }

  /** @internal The area registers itself, to get focus back. */
  register(trigger: HTMLElement) {
    this.trigger = trigger;
  }

  /** @internal Opens the menu at (x, y) with focus on the first item (keyboard) or the menu itself (pointer). */
  show(x: number, y: number, focus: 'first' | 'menu', byKey = false) {
    if (byKey) this.openedByKey = Date.now();
    else if (this.open() && Date.now() - this.openedByKey < 500) return;
    const wasOpen = this.open();
    this.open.set(true);
    if (!wasOpen) this.openChange.emit(true);
    // Render the open menu now, then place it at the pointer, inside the viewport, before it is painted.
    this.app.tick();
    const menu = this.menu().nativeElement;
    const { left, top } = fit(x, y, menu.offsetWidth, menu.offsetHeight);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    (focus === 'first' ? (itemsOf(menu)[0] ?? menu) : menu).focus();
  }

  /** Closes the menu; `focusTrigger` returns focus to the area. */
  close(focusTrigger: boolean) {
    if (!this.open()) return;
    this.open.set(false);
    this.openChange.emit(false);
    if (focusTrigger) this.trigger?.focus();
  }

  protected menuKeys(event: KeyboardEvent) {
    if (event.key === 'Tab') this.close(false);
    else this.keys.handle(event, () => this.close(true));
  }
}

/**
 * Marks the area that opens the menu. It gets a `tabindex` of 0 (unless it sets one), `data-open` while the menu is
 * open (to style it), and `aria-controls`.
 */
@Directive({
  selector: '[dsContextMenuTrigger]',
  host: {
    '[attr.data-open]': 'menu.open() || null',
    '[attr.aria-controls]': 'menu.open() ? menu.menuId : null',
    '(contextmenu)': 'onContextMenu($event)',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class DsContextMenuTrigger {
  protected readonly menu = inject(DsContextMenu);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    if (!element.hasAttribute('tabindex')) element.tabIndex = 0;
    this.menu.register(element);
  }

  protected onContextMenu(event: MouseEvent) {
    if (event.defaultPrevented || this.menu.disabled()) return;
    event.preventDefault();
    this.menu.show(event.clientX, event.clientY, 'menu');
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || this.menu.disabled() || event.target !== event.currentTarget) return;
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      event.preventDefault();
      // From the keyboard the menu opens at the area's top left corner, as browsers place their own.
      const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
      this.menu.show(box.left, box.top, 'first', true);
    }
  }
}
