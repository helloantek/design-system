import { ApplicationRef, ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, InjectionToken, booleanAttribute, computed, contentChild, effect, forwardRef, inject, input, model, output, signal, viewChild } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { uniqueId } from '../internal/ids';
import { popupPlacement } from '../internal/placement';

// Styles live in @helloantek/ds-css (ds-dropdown*); these components render ds-react's Dropdown Menu markup and the
// WAI-ARIA menu button behaviour (https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/): focus moves onto the items.

// Sort UI 2.0 icons (24 px grid) drawn at 72 % (17.28 px), so a 1.25 px stroke is 1.736 in the grid.
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.736" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>';
const CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.736" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>';

/** What an item asks of its menu: close it, with focus back on the trigger (or left where it goes). */
export interface DsMenuRoot {
  close(focusTrigger: boolean): void;
}
export const DS_MENU_ROOT = new InjectionToken<DsMenuRoot>('DsMenuRoot');

/** The enabled items of one menu level (not those of its submenus). */
export const itemsOf = (menu: HTMLElement) =>
  Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')).filter((el) => el.closest('[role="menu"]') === menu && el.getAttribute('aria-disabled') !== 'true');

const labelOf = (item: HTMLElement) => (item.querySelector('.ds-dropdown__text, .ds-dropdown__name')?.textContent ?? '').trim().toLowerCase();

/**
 * Keyboard handling shared by a menu and its submenus: arrows (wrapping), Home/End, Enter/Space and type-ahead. Keys
 * pressed inside a submenu belong to the submenu only. One instance per menu (it keeps the type-ahead text).
 */
export class MenuKeys {
  private text = '';
  private at = 0;

  handle(event: KeyboardEvent, onEscape: () => void, onLeft?: () => void) {
    const menu = event.currentTarget as HTMLElement;
    if (event.defaultPrevented || (event.target as Element).closest('[role="menu"]') !== menu) return;
    const items = itemsOf(menu);
    const current = items.indexOf(document.activeElement as HTMLElement);
    const focus = (i: number) => items[(i + items.length) % items.length]?.focus();
    const { key } = event;
    const printable = key.length === 1 && key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;
    let handled = true;
    if (key === 'ArrowDown') focus(current + 1);
    else if (key === 'ArrowUp') focus(current < 0 ? -1 : current - 1);
    else if (key === 'Home') focus(0);
    else if (key === 'End') focus(-1);
    else if ((key === 'Enter' || key === ' ') && current >= 0) items[current].click();
    else if (key === 'Escape') onEscape();
    else if (key === 'ArrowLeft' && onLeft) onLeft();
    else if (printable) {
      // Characters typed within 500 ms form one search; repeating one letter cycles through the matches.
      const now = Date.now();
      this.text = now - this.at > 500 ? key.toLowerCase() : this.text + key.toLowerCase();
      this.at = now;
      const query = this.text.split('').every((c) => c === this.text[0]) ? this.text[0] : this.text;
      const order = items.map((_, i) => items[(current + 1 + i) % items.length]);
      order.find((item) => labelOf(item).startsWith(query))?.focus();
    } else handled = false;
    if (handled) event.preventDefault();
  }
}

/**
 * Leaving a menu with the pointer clears its highlight; an open submenu keeps its own, and so does its trigger, so the
 * pointer can cross the gap between the menus.
 */
export function unhover(event: MouseEvent) {
  const menu = event.currentTarget as HTMLElement;
  const active = document.activeElement;
  if (menu.contains(active) && active?.closest('[role="menu"]') === menu && active.getAttribute('aria-expanded') !== 'true') menu.focus();
}

/** The pointer highlights what it is over: hovering an item focuses it, a disabled item clears the highlight. */
function hover(item: HTMLElement, disabled: boolean) {
  if (disabled) (item.closest('[role="menu"]') as HTMLElement | null)?.focus();
  else if (document.activeElement !== item) item.focus();
}

/** Runs after the element's own click handlers (which can prevent it), then does the item's part. */
function afterClick(event: Event, then: () => void) {
  queueMicrotask(() => {
    if (!event.defaultPrevented) then();
  });
}

/**
 * Figma "L slot" (Leading slot) of an item: a 16 px icon using `currentColor`, or a 20 px picture such as
 * `<span dsAvatar dsDropdownIcon size="xs">`.
 */
@Directive({ selector: '[dsDropdownIcon]' })
export class DsDropdownIcon {}

/**
 * Figma "Dropdown Menu Trigger" + "Dropdown Menu Content":
 *
 *     <div dsDropdownMenu [(open)]="open">
 *       <button dsButton variant="outline" dsDropdownMenuTrigger>Open<svg dsTrailingIcon …></svg></button>
 *       <div dsDropdownMenuGroup label="My Account">
 *         <div dsDropdownMenuItem shortcut="⌘P" (click)="profile()">Profile</div> …
 *       </div>
 *       <div dsDropdownMenuSeparator></div>
 *     </div>
 *
 * The trigger gets `aria-haspopup`, `aria-expanded` and the keys (Enter, Space or the arrows open the menu); arrows,
 * Home/End and letters move; Enter or Space picks; → and ← open and close submenus; Escape closes; a click outside or
 * focus leaving closes it too.
 */
@Component({
  selector: 'div[dsDropdownMenu]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: DS_MENU_ROOT, useExisting: forwardRef(() => DsDropdownMenu) }],
  host: { class: 'ds-dropdown', '[attr.open]': 'null', '[attr.align]': 'null', '[attr.menuClass]': 'null', '[attr.aria-label]': 'null' },
  template: `
    <ng-content select="[dsDropdownMenuTrigger]" />
    <div
      #menu
      [id]="menuId"
      role="menu"
      tabindex="-1"
      [class]="menuClasses()"
      [attr.aria-labelledby]="ariaLabel() === undefined ? triggerId() : null"
      [attr.aria-label]="ariaLabel() ?? null"
      [hidden]="!open()"
      (keydown)="menuKeys($event)"
      (mouseleave)="unhover($event)"
    >
      <ng-content />
    </div>
  `,
})
export class DsDropdownMenu implements DsMenuRoot {
  /** Open state, two-way with `[(open)]`; set it to start open. */
  readonly open = model(false);
  /** Lines the menu up with the trigger's left (`start`, default) or right (`end`) edge. */
  readonly align = input<'start' | 'end'>('start');
  /** Classes for the menu (Figma "Dropdown Menu Content"), e.g. to set its width. */
  readonly menuClass = input<string>();
  /** The menu's name; by default the trigger names it. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  private readonly id = uniqueId('ds-dropdown');
  readonly menuId = `${this.id}-menu`;
  private readonly trigger = signal<DsDropdownMenuTrigger | null>(null);
  readonly triggerId = computed(() => this.trigger()?.id() ?? `${this.id}-trigger`);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  private readonly app = inject(ApplicationRef);
  private readonly keys = new MenuKeys();
  private readonly placed = popupPlacement(() => this.menu().nativeElement, () => this.open(), () => 'bottom');
  protected readonly menuClasses = computed(() => ['ds-dropdown__content', this.align() === 'end' && 'ds-dropdown__content--end', this.placed() === 'top' && 'ds-dropdown__content--top', this.menuClass()].filter(Boolean).join(' '));
  protected readonly unhover = unhover;

  constructor() {
    // A click outside closes the menu, as does focus leaving it.
    const outside = (event: Event) => {
      if (this.open() && !this.host.contains(event.target as Node)) this.close(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    });
  }

  /** @internal The trigger registers itself. */
  register(trigger: DsDropdownMenuTrigger) {
    this.trigger.set(trigger);
  }

  /** Opens the menu with focus on the first or last item (keyboard) or on the menu itself (pointer). */
  show(focus: 'first' | 'last' | 'menu') {
    this.open.set(true);
    // Render the open menu now, so focus can move into it as it does in React.
    this.app.tick();
    const menu = this.menu().nativeElement;
    const items = itemsOf(menu);
    const target = focus === 'first' ? items[0] : focus === 'last' ? items[items.length - 1] : undefined;
    (target ?? menu).focus();
  }

  /** Closes the whole menu; focus goes back to the trigger unless it moves elsewhere (Tab, a click outside). */
  close(focusTrigger: boolean) {
    this.open.set(false);
    if (focusTrigger) this.trigger()?.element.focus();
  }

  protected menuKeys(event: KeyboardEvent) {
    if (event.key === 'Tab') this.close(false);
    else this.keys.handle(event, () => this.close(true));
  }
}

/** Marks the element that opens the menu, usually `<button dsButton variant="outline" dsDropdownMenuTrigger>`. */
@Directive({
  selector: '[dsDropdownMenuTrigger]',
  host: {
    '[id]': 'menu.triggerId()',
    'aria-haspopup': 'menu',
    '[attr.aria-expanded]': 'menu.open()',
    '[attr.aria-controls]': 'menu.open() ? menu.menuId : null',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeyDown($event)',
  },
})
export class DsDropdownMenuTrigger {
  /** The trigger's own id (generated when left out). */
  readonly id = input<string>();
  protected readonly menu = inject(DsDropdownMenu);
  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    this.menu.register(this);
  }

  protected onClick(event: MouseEvent) {
    // Enter and Space click the button with detail 0: then the first item takes focus.
    afterClick(event, () => (this.menu.open() ? this.menu.close(false) : this.menu.show(event.detail === 0 ? 'first' : 'menu')));
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    event.preventDefault();
    this.menu.show(event.key === 'ArrowDown' ? 'first' : 'last');
  }
}

/**
 * Figma "Dropdown Menu Content" on its own: a menu that is always shown, in the page flow (e.g. inside a panel, or a
 * context menu the app positions). Name it with `aria-label` or `aria-labelledby`; `(close)` fires when an item asks
 * the menu to close (a click on an item, Escape, Tab).
 */
@Directive({
  selector: 'div[dsDropdownMenuContent]',
  providers: [{ provide: DS_MENU_ROOT, useFactory: () => inject(forwardRef(() => DsDropdownMenuContent)).root }],
  host: { role: 'menu', tabindex: '-1', class: 'ds-dropdown__content', '(keydown)': 'onKeyDown($event)', '(mouseleave)': 'unhover($event)' },
})
export class DsDropdownMenuContent {
  readonly close = output<void>();
  readonly root: DsMenuRoot = { close: () => this.close.emit() };
  private readonly keys = new MenuKeys();
  protected readonly unhover = unhover;

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Tab') this.close.emit();
    else this.keys.handle(event, () => this.close.emit());
  }
}

/** Figma Type: Item or Destructive. */
export type DropdownMenuItemType = 'item' | 'destructive';

/** Figma "Dropdown Menu Item", Type=Item or Destructive. A click runs its `(click)` and closes the menu unless that calls `preventDefault()`. */
@Component({
  selector: 'div[dsDropdownMenuItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'menuitem',
    tabindex: '-1',
    '[attr.aria-disabled]': 'disabled() || null',
    class: 'ds-dropdown__item',
    '[class.ds-dropdown__item--destructive]': "type() === 'destructive'",
    '[class.ds-dropdown__item--inset]': 'inset()',
    '[attr.type]': 'null',
    '[attr.shortcut]': 'null',
    '[attr.inset]': 'null',
    '[attr.disabled]': 'null',
    '(mousemove)': 'hover()',
    '(click)': 'clicked($event)',
  },
  template: `@if (icon()) {<span class="ds-dropdown__icon" aria-hidden="true"><ng-content select="[dsDropdownIcon]" /></span>}<span class="ds-dropdown__text"><ng-content /></span>@if (shortcut() !== undefined) {<kbd class="ds-dropdown__shortcut">{{ shortcut() }}</kbd>}`,
})
export class DsDropdownMenuItem {
  /** Figma Type=Item (default) or Destructive. */
  readonly type = input<DropdownMenuItemType>('item');
  /** Figma "Shortcut" (Keys), e.g. "⌘K". Only shown; handling the keys is up to the app. */
  readonly shortcut = input<string>();
  /** Figma Inset=True: lines the label up with the labels of items that have an icon. */
  readonly inset = input(false, { transform: booleanAttribute });
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly icon = contentChild(DsDropdownIcon, { descendants: false });
  private readonly root = inject(DS_MENU_ROOT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected hover() {
    hover(this.element, this.disabled());
  }

  protected clicked(event: MouseEvent) {
    if (!this.disabled()) afterClick(event, () => this.root.close(true));
  }
}

/** Figma Type=Checkbox (check mark on the right) or Menubar checkbox (on the left). */
export type DropdownMenuCheckType = 'checkbox' | 'menubar';

/** Figma "Dropdown Menu Item", Type=Checkbox or Menubar checkbox. Checking keeps the menu open. */
@Component({
  selector: 'div[dsDropdownMenuCheckboxItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    tabindex: '-1',
    '[attr.aria-disabled]': 'disabled() || null',
    role: 'menuitemcheckbox',
    '[attr.aria-checked]': 'checked()',
    '[class]': "'ds-dropdown__item ds-dropdown__item--' + type()",
    '[class.ds-dropdown__item--inset]': 'inset()',
    '[attr.type]': 'null',
    '[attr.shortcut]': 'null',
    '[attr.inset]': 'null',
    '[attr.disabled]': 'null',
    '[attr.checked]': 'null',
    '(mousemove)': 'hover()',
    '(click)': 'clicked($event)',
  },
  template: `<span class="ds-dropdown__check" aria-hidden="true">${CHECK}</span>@if (icon()) {<span class="ds-dropdown__icon" aria-hidden="true"><ng-content select="[dsDropdownIcon]" /></span>}<span class="ds-dropdown__text"><ng-content /></span>@if (shortcut() !== undefined) {<kbd class="ds-dropdown__shortcut">{{ shortcut() }}</kbd>}`,
})
export class DsDropdownMenuCheckboxItem {
  /** Figma "Checked". Two-way: `[(checked)]`. */
  readonly checked = model(false);
  /** Figma Type=Checkbox (default) or Menubar checkbox. */
  readonly type = input<DropdownMenuCheckType>('checkbox');
  readonly shortcut = input<string>();
  readonly inset = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly icon = contentChild(DsDropdownIcon, { descendants: false });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected hover() {
    hover(this.element, this.disabled());
  }

  protected clicked(event: MouseEvent) {
    if (!this.disabled()) afterClick(event, () => this.checked.set(!this.checked()));
  }
}

/** Figma "Dropdown Menu Label" Size: xs (12 px text, default) or sm (14 px). */
export type DropdownMenuLabelSize = 'xs' | 'sm';

/** Figma "Dropdown Menu Label": a heading in the menu. To name the items under it, use a group's `label`. */
@Component({
  selector: 'div[dsDropdownMenuLabel]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'presentation',
    class: 'ds-dropdown__label',
    '[class.ds-dropdown__label--sm]': "size() === 'sm'",
    '[class.ds-dropdown__label--inset]': 'inset()',
    '[attr.size]': 'null',
    '[attr.inset]': 'null',
  },
  template: `<span><ng-content /></span>`,
})
export class DsDropdownMenuLabel {
  readonly size = input<DropdownMenuLabelSize>('xs');
  /** Figma Inset=True. */
  readonly inset = input(false, { transform: booleanAttribute });
}

/** Items that belong together, optionally under a Dropdown Menu Label (`label`), which names the group. */
@Component({
  selector: 'div[dsDropdownMenuGroup]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', '[attr.aria-labelledby]': 'label() !== undefined ? labelId : null', '[attr.label]': 'null', '[attr.labelSize]': 'null', '[attr.labelInset]': 'null' },
  template: `
    @if (label() !== undefined) {
      <div role="presentation" [id]="labelId" class="ds-dropdown__label" [class.ds-dropdown__label--sm]="labelSize() === 'sm'" [class.ds-dropdown__label--inset]="labelInset()"><span>{{ label() }}</span></div>
    }
    <ng-content />
  `,
})
export class DsDropdownMenuGroup {
  readonly label = input<string>();
  readonly labelSize = input<DropdownMenuLabelSize>('xs');
  /** Figma Inset=True for the label. */
  readonly labelInset = input(false, { transform: booleanAttribute });
  protected readonly labelId = uniqueId('ds-dropdown-group');
}

/** One choice out of several items, under an optional `label`; Figma draws them as Type=Checkbox items. */
@Component({
  selector: 'div[dsDropdownMenuRadioGroup]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', '[attr.aria-labelledby]': 'label() !== undefined ? labelId : null', '[attr.label]': 'null', '[attr.value]': 'null' },
  template: `
    @if (label() !== undefined) {
      <div role="presentation" [id]="labelId" class="ds-dropdown__label"><span>{{ label() }}</span></div>
    }
    <ng-content />
  `,
})
export class DsDropdownMenuRadioGroup {
  /** The checked item's value. Two-way: `[(value)]`. */
  readonly value = model<string | null>(null);
  readonly label = input<string>();
  protected readonly labelId = uniqueId('ds-dropdown-group');
}

/** An item of a `dsDropdownMenuRadioGroup`. */
@Component({
  selector: 'div[dsDropdownMenuRadioItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    tabindex: '-1',
    '[attr.aria-disabled]': 'disabled() || null',
    role: 'menuitemradio',
    '[attr.aria-checked]': 'group.value() === value()',
    '[class]': "'ds-dropdown__item ds-dropdown__item--' + type()",
    '[class.ds-dropdown__item--inset]': 'inset()',
    '[attr.value]': 'null',
    '[attr.type]': 'null',
    '[attr.shortcut]': 'null',
    '[attr.inset]': 'null',
    '[attr.disabled]': 'null',
    '(mousemove)': 'hover()',
    '(click)': 'clicked($event)',
  },
  template: `<span class="ds-dropdown__check" aria-hidden="true">${CHECK}</span>@if (icon()) {<span class="ds-dropdown__icon" aria-hidden="true"><ng-content select="[dsDropdownIcon]" /></span>}<span class="ds-dropdown__text"><ng-content /></span>@if (shortcut() !== undefined) {<kbd class="ds-dropdown__shortcut">{{ shortcut() }}</kbd>}`,
})
export class DsDropdownMenuRadioItem {
  readonly value = input.required<string>();
  readonly type = input<DropdownMenuCheckType>('checkbox');
  readonly shortcut = input<string>();
  readonly inset = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly group = inject(DsDropdownMenuRadioGroup);
  protected readonly icon = contentChild(DsDropdownIcon, { descendants: false });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected hover() {
    hover(this.element, this.disabled());
  }

  protected clicked(event: MouseEvent) {
    if (!this.disabled()) afterClick(event, () => this.group.value.set(this.value()));
  }
}

/**
 * Figma "Dropdown Menu Item", Type=Sub trigger, with its submenu (a Dropdown Menu Content): hover, a click, → or Enter
 * opens it; ← or Escape closes it.
 *
 *     <div dsDropdownMenuSub label="Widgets"><div dsDropdownMenuItem>Manage widgets</div> …</div>
 */
@Component({
  selector: 'div[dsDropdownMenuSub]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-dropdown__sub', role: 'none', '[attr.label]': 'null', '[attr.inset]': 'null', '[attr.disabled]': 'null', '[attr.contentClass]': 'null', '[attr.data-highlighted]': 'null' },
  template: `
    <div
      #trigger
      role="menuitem"
      tabindex="-1"
      [attr.aria-disabled]="disabled() || null"
      aria-haspopup="menu"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="open() ? id + '-menu' : null"
      [id]="id + '-trigger'"
      [attr.data-highlighted]="highlighted() ?? null"
      class="ds-dropdown__item"
      [class.ds-dropdown__item--inset]="inset()"
      (mousemove)="moved()"
      (click)="show(false)"
      (keydown)="triggerKeys($event)"
    >@if (icon()) {<span class="ds-dropdown__icon" aria-hidden="true"><ng-content select="[dsDropdownIcon]" /></span>}<span class="ds-dropdown__text">{{ label() }}</span><span class="ds-dropdown__chevron" aria-hidden="true">${CHEVRON}</span></div>
    <div
      #menu
      [id]="id + '-menu'"
      role="menu"
      tabindex="-1"
      [class]="menuClasses()"
      [attr.aria-labelledby]="id + '-trigger'"
      [hidden]="!open()"
      (keydown)="menuKeys($event)"
      (mouseleave)="unhover($event)"
    >
      <ng-content />
    </div>
  `,
})
export class DsDropdownMenuSub {
  /** Figma "Label" of the sub trigger. */
  readonly label = input.required<string>();
  readonly inset = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Classes for the submenu. */
  readonly contentClass = input<string>();
  /** Draws the trigger highlighted (Figma State=Focus) without focus, as on other items' `data-highlighted`. */
  readonly highlighted = input<string | undefined>(undefined, { alias: 'data-highlighted' });

  protected readonly id = uniqueId('ds-dropdown-sub');
  protected readonly open = signal(false);
  protected readonly icon = contentChild(DsDropdownIcon, { descendants: false });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');
  private readonly app = inject(ApplicationRef);
  private readonly keys = new MenuKeys();
  private readonly placed = popupPlacement(() => this.menu().nativeElement, () => this.open(), () => 'right');
  protected readonly menuClasses = computed(() => ['ds-dropdown__content', this.placed() === 'left' && 'ds-dropdown__content--left', this.contentClass()].filter(Boolean).join(' '));
  protected readonly unhover = unhover;

  constructor() {
    inject(DS_MENU_ROOT);
    // The submenu closes when focus (keyboard or pointer) moves to another item of the parent menu.
    const leave = (event: FocusEvent) => {
      if (this.open() && !this.host.contains(event.target as Node)) this.open.set(false);
    };
    document.addEventListener('focusin', leave);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('focusin', leave));
    effect(() => {
      if (this.disabled()) this.open.set(false);
    });
  }

  protected show(focus: boolean) {
    if (this.disabled()) return;
    this.open.set(true);
    if (!focus) return;
    this.app.tick();
    itemsOf(this.menu().nativeElement)[0]?.focus();
  }

  protected hide = () => {
    this.open.set(false);
    this.trigger().nativeElement.focus();
  };

  protected moved() {
    hover(this.trigger().nativeElement, this.disabled());
    if (!this.open()) this.show(false);
  }

  protected triggerKeys(event: KeyboardEvent) {
    if (event.defaultPrevented || !['ArrowRight', 'Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    this.show(true);
  }

  protected menuKeys(event: KeyboardEvent) {
    this.keys.handle(event, this.hide, this.hide);
  }
}

/** Figma "Dropdown Menu Separator". */
@Directive({ selector: 'div[dsDropdownMenuSeparator]', host: { role: 'separator', class: 'ds-dropdown__separator' } })
export class DsDropdownMenuSeparator {}

/** A row of icon items spread across the menu (Context Menu "Chat message" demo: Reactions). Name it with `aria-label`. */
@Directive({ selector: 'div[dsDropdownMenuRow]', host: { role: 'group', class: 'ds-dropdown__row' } })
export class DsDropdownMenuRow {}

/** A 32 px square item in a `dsDropdownMenuRow`: an icon or an emoji, named by `aria-label`. A click closes the menu unless prevented. */
@Directive({
  selector: 'div[dsDropdownMenuIconItem]',
  host: {
    role: 'menuitem',
    tabindex: '-1',
    '[attr.aria-disabled]': 'disabled() || null',
    class: 'ds-dropdown__item ds-dropdown__item--icon',
    '[attr.disabled]': 'null',
    '(mousemove)': 'hover()',
    '(click)': 'clicked($event)',
  },
})
export class DsDropdownMenuIconItem {
  readonly disabled = input(false, { transform: booleanAttribute });
  private readonly root = inject(DS_MENU_ROOT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected hover() {
    hover(this.element, this.disabled());
  }

  protected clicked(event: MouseEvent) {
    if (!this.disabled()) afterClick(event, () => this.root.close(true));
  }
}

/** Figma "Dropdown Menu User Profile" Size: lg (32 px avatar, name and handle, default) or default (20 px avatar, name). */
export type DropdownMenuUserProfileSize = 'lg' | 'default';

/** Figma "Dropdown Menu User Profile": an item for the signed-in person. A click closes the menu unless prevented. */
@Component({
  selector: 'div[dsDropdownMenuUserProfile]',
  imports: [DsAvatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'menuitem',
    tabindex: '-1',
    '[attr.aria-disabled]': 'disabled() || null',
    class: 'ds-dropdown__item ds-dropdown__profile',
    '[attr.size]': 'null',
    '[attr.name]': 'null',
    '[attr.handle]': 'null',
    '[attr.src]': 'null',
    '[attr.initials]': 'null',
    '[attr.disabled]': 'null',
    '(mousemove)': 'hover()',
    '(click)': 'clicked($event)',
  },
  template: `<span dsAvatar [size]="lg() ? 'default' : 'xs'" [src]="src()" [initials]="initials()"></span><span class="ds-dropdown__person"><span class="ds-dropdown__name">{{ name() }}</span>@if (lg() && handle() !== undefined) {<span class="ds-dropdown__handle">{{ handle() }}</span>}</span><span class="ds-dropdown__chevron" aria-hidden="true">${CHEVRON}</span>`,
})
export class DsDropdownMenuUserProfile {
  readonly size = input<DropdownMenuUserProfileSize>('lg');
  /** The person's name (Figma "Label"). */
  readonly name = input.required<string>();
  /** The second line in Size=lg, e.g. "@handle". */
  readonly handle = input<string>();
  /** Avatar picture URL. */
  readonly src = input<string>();
  /** Avatar initials when there is no picture. */
  readonly initials = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly lg = computed(() => this.size() === 'lg');
  private readonly root = inject(DS_MENU_ROOT);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected hover() {
    hover(this.element, this.disabled());
  }

  protected clicked(event: MouseEvent) {
    if (!this.disabled()) afterClick(event, () => this.root.close(true));
  }
}
