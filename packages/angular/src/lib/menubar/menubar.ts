import { ChangeDetectionStrategy, Component, Directive, ElementRef, afterEveryRender, afterNextRender, booleanAttribute, computed, effect, forwardRef, inject, input, model, viewChild } from '@angular/core';
import { DS_MENU_ROOT, DsDropdownMenu, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-menubar*, menus ds-dropdown*); these components render ds-react's
// Menubar markup and the WAI-ARIA menubar pattern (https://www.w3.org/WAI/ARIA/apg/patterns/menubar/): one Tab stop;
// Arrow Left / Right (Home / End) move between the triggers; Enter, Space or Arrow Down opens a menu on its first item,
// Arrow Up on its last. While a menu is open, Arrow Left / Right in it (and the pointer over another trigger) switch to
// the neighbouring menu. Each menu is a Dropdown Menu, so items, checkbox and radio items, submenus, Escape and
// type-ahead work as there.

const triggersOf = (bar: HTMLElement) => Array.from(bar.querySelectorAll<HTMLButtonElement>(':scope > .ds-dropdown > .ds-menubar__trigger')).filter((el) => !el.disabled);

/**
 * Sort UI 2.0 "Menubar" on a native `<div>`: its menus are `dsMenubarMenu`s.
 *
 *     <div dsMenubar aria-label="Browser" [(value)]="open">
 *       <div dsMenubarMenu value="file" label="File">
 *         <div dsDropdownMenuItem shortcut="⌘N">New Tab</div> …
 *       </div>
 *       <div dsMenubarMenu label="Edit">…</div>
 *     </div>
 */
@Directive({
  selector: 'div[dsMenubar]',
  host: { role: 'menubar', class: 'ds-menubar', '[attr.value]': 'null', '(keydown)': 'keys($event)', '(focusin)': 'focused($event)' },
})
export class DsMenubar {
  /** The `value` of the open menu (`null`: none); two-way with `[(value)]`, or set it to start with a menu open. */
  readonly value = model<string | null>(null);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly menus = new Map<HTMLElement, DsMenubarMenu>();
  // The trigger that holds the Tab stop (roving tabindex): the last one focused, the first one at the start.
  private current: HTMLElement | null = null;

  constructor() {
    afterEveryRender(() => this.syncTabStop());
  }

  /** @internal A menu registers its trigger. */
  register(trigger: HTMLElement, menu: DsMenubarMenu) {
    this.menus.set(trigger, menu);
  }

  private syncTabStop() {
    const triggers = triggersOf(this.host);
    if (!this.current || !triggers.includes(this.current as HTMLButtonElement)) this.current = triggers[0] ?? null;
    for (const t of this.host.querySelectorAll<HTMLElement>(':scope > .ds-dropdown > .ds-menubar__trigger')) t.tabIndex = t === this.current ? 0 : -1;
  }

  protected focused(event: FocusEvent) {
    if (!(event.target as HTMLElement).classList.contains('ds-menubar__trigger')) return;
    this.current = event.target as HTMLElement;
    this.syncTabStop();
  }

  protected keys(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    const bar = this.host;
    const triggers = triggersOf(bar);
    const target = event.target as HTMLElement;
    const onTrigger = triggers.indexOf(target as HTMLButtonElement);
    // A key in an open top-level menu: Left / Right switch menus, unless the item opens a submenu (Right) or the key
    // came from inside a submenu (the submenu handled it).
    const menu = target.closest('[role="menu"]');
    const inTopMenu = menu !== null && menu.parentElement?.parentElement === bar;
    const from = onTrigger >= 0 ? onTrigger : inTopMenu ? triggers.indexOf(menu.parentElement!.querySelector('.ds-menubar__trigger') as HTMLButtonElement) : -1;
    if (from < 0) return;
    let next = -1;
    if (event.key === 'ArrowRight' && !(inTopMenu && target.getAttribute('aria-haspopup') === 'menu')) next = (from + 1) % triggers.length;
    else if (event.key === 'ArrowLeft') next = (from - 1 + triggers.length) % triggers.length;
    else if (onTrigger >= 0 && event.key === 'Home') next = 0;
    else if (onTrigger >= 0 && event.key === 'End') next = triggers.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const wasOpen = inTopMenu || this.value() !== null;
    const nextTrigger = triggers[next];
    this.current = nextTrigger;
    nextTrigger.focus();
    // Keep a menu open while moving: open the neighbour on its first item.
    if (wasOpen) this.menus.get(nextTrigger)?.show('first');
  }
}

/**
 * One menu of the bar: Figma "Menubar Trigger" (State=Default / Hover / Open) with its Dropdown Menu. Its content is
 * the menu's items: Dropdown Menu Item, Checkbox Item and Radio Item (with `type="menubar"`: the check on the left),
 * Radio Group, Sub and Separator.
 */
@Component({
  selector: 'div[dsMenubarMenu]',
  imports: [DsDropdownMenuTrigger],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: DS_MENU_ROOT, useExisting: forwardRef(() => DsMenubarMenu) },
    { provide: DsDropdownMenu, useExisting: forwardRef(() => DsMenubarMenu) },
  ],
  host: { '[attr.label]': 'null', '[attr.value]': 'null', '[attr.disabled]': 'null' },
  template: `
    <button #trigger type="button" role="menuitem" class="ds-menubar__trigger" [attr.data-value]="key()" [disabled]="disabled()" dsDropdownMenuTrigger (pointermove)="pointer($event)">{{ label() }}</button>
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
export class DsMenubarMenu extends DsDropdownMenu {
  /** The trigger's label (Figma "Label"). */
  readonly label = input.required<string>();
  /** Names the menu for the bar's `value`. */
  readonly value = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly bar = inject(DsMenubar);
  private readonly ownId = uniqueId('ds-menubar-menu');
  protected readonly key = computed(() => this.value() ?? this.ownId);
  private readonly button = viewChild.required<ElementRef<HTMLElement>>('trigger');

  constructor() {
    super();
    // The bar decides which menu is open.
    effect(() => this.open.set(this.bar.value() === this.key()));
    afterNextRender(() => this.bar.register(this.button().nativeElement, this));
  }

  override show(focus: 'first' | 'last' | 'menu') {
    this.bar.value.set(this.key());
    super.show(focus);
  }

  override close(focusTrigger: boolean) {
    if (this.bar.value() === this.key()) this.bar.value.set(null);
    super.close(focusTrigger);
  }

  // While another menu is open, moving the pointer onto this trigger switches to its menu (a move, not pointerenter,
  // so a cursor resting where the bar renders does not switch menus by itself).
  protected pointer(event: PointerEvent) {
    if (event.pointerType === 'mouse' && this.bar.value() !== null && !this.open() && !this.disabled()) {
      (event.currentTarget as HTMLElement).focus();
      this.bar.value.set(this.key());
    }
  }
}
