import { ApplicationRef, ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, InjectionToken, afterEveryRender, afterRenderEffect, booleanAttribute, computed, contentChild, forwardRef, inject, input, model, output, signal, untracked, viewChild } from '@angular/core';
import { revealInList } from '@helloantek/ds-core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (ds-command*, the search field ds-input*); these components render ds-react's
// Command markup. A command palette: the search field is a combobox that keeps focus while Arrow Up / Down (Home / End)
// move the selected option of the listbox below it and Enter runs it; typing filters the items (by their value and
// keywords), hiding empty groups and the separators, and the empty state shows when nothing matches. The pointer
// selects what it is over; a click runs it.

type Move = 'next' | 'previous' | 'first' | 'last';

/** What the parts of a Command share. */
export interface DsCommandContext {
  readonly search: () => string;
  setSearch(search: string): void;
  matches(text: string, keywords: string[]): boolean;
  readonly active: () => string | null;
  setActive(id: string | null): void;
  readonly listId: string;
  readonly label: () => string;
  move(by: Move): void;
  runActive(): void;
}
export const DS_COMMAND = new InjectionToken<DsCommandContext>('DsCommand');

const optionsOf = (root: HTMLElement | null) => (root ? Array.from(root.querySelectorAll<HTMLElement>('[role="option"]:not([hidden]):not([aria-disabled="true"])')) : []);

/**
 * Sort UI 2.0 "Command": a search field over a filtered list of commands.
 *
 *     <div dsCommand label="Commands" width="450px">
 *       <div dsCommandInput placeholder="Type a command or search…"></div>
 *       <div dsCommandList>
 *         <div dsCommandGroup heading="Suggestions">
 *           <div dsCommandItem (select)="open('calendar')"><svg dsCommandIcon …></svg>Calendar</div>
 *         </div>
 *         <div dsCommandSeparator></div>
 *         <div dsCommandEmpty>No results found.</div>
 *       </div>
 *     </div>
 *
 * `[(search)]` holds the search text; `shouldFilter` (default on) filters the items by their text, `value` and
 * `keywords`; `loop` (default on) wraps the arrows; `plain` drops the surface (inside a Popover or a Card).
 */
@Directive({
  selector: 'div[dsCommand]',
  providers: [{ provide: DS_COMMAND, useExisting: forwardRef(() => DsCommand) }],
  host: {
    '[class]': "plain() ? 'ds-command ds-command--plain' : 'ds-command'",
    '[attr.data-filtering]': "shouldFilter() && query() !== '' ? '' : null",
    '[style.--command-width]': 'width() ?? null',
    '[attr.label]': 'null',
    '[attr.search]': 'null',
    '[attr.width]': 'null',
    '[attr.plain]': 'null',
    '[attr.shouldFilter]': 'null',
    '[attr.loop]': 'null',
  },
})
export class DsCommand implements DsCommandContext {
  /** Names the search field and the list (default "Commands"). */
  readonly label = input('Commands');
  /** The search text; two-way with `[(search)]`. */
  readonly search = model('');
  /** Filter the items by the search (default true); turn off to filter them yourself (e.g. results from a server). */
  readonly shouldFilter = input(true, { transform: booleanAttribute });
  /** Arrow keys wrap from the last item to the first (default true). */
  readonly loop = input(true, { transform: booleanAttribute });
  /** No surface of its own (inside a Popover or a Card). */
  readonly plain = input(false, { transform: booleanAttribute });
  /** Width (default 384 px), e.g. `450px`. */
  readonly width = input<string>();

  readonly listId = `${uniqueId('ds-command')}-list`;
  readonly active = signal<string | null>(null);
  protected readonly query = computed(() => this.search().trim().toLowerCase());
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly app = inject(ApplicationRef);
  /** The search the selection was made for; until the list has rendered a new search, the selection is the old one's. */
  private selectedFor: string | undefined;

  constructor() {
    // The first visible item is selected at the start and after each change of the search; the selection follows the
    // list when the selected item disappears.
    afterRenderEffect(() => {
      const query = this.query();
      this.selectedFor = query;
      untracked(() => this.active.set(optionsOf(this.host)[0]?.id ?? null));
    });
    afterEveryRender(() => {
      const active = this.active();
      const options = optionsOf(this.host);
      if (active !== null && !options.some((o) => o.id === active)) this.active.set(options[0]?.id ?? null);
    });
    afterRenderEffect(() => {
      const active = this.active();
      if (active) revealInList(document.getElementById(active));
    });
  }

  setSearch(search: string) {
    this.search.set(search);
  }
  matches(text: string, keywords: string[]) {
    const query = this.query();
    return !this.shouldFilter() || query === '' || [text, ...keywords].some((t) => t.toLowerCase().includes(query));
  }
  setActive(id: string | null) {
    this.active.set(id);
  }
  move(by: Move) {
    const options = optionsOf(this.host);
    if (!options.length) return;
    const at = options.findIndex((o) => o.id === this.active());
    let next = by === 'first' ? 0 : by === 'last' ? options.length - 1 : at + (by === 'next' ? 1 : -1);
    if (this.loop()) next = (next + options.length) % options.length;
    else next = Math.min(Math.max(next, 0), options.length - 1);
    this.active.set(options[next].id);
  }
  runActive() {
    // Enter right after typing: render the list for the new search first, so its first match runs, not the item that
    // was selected before (Angular renders on the next frame).
    if (this.selectedFor !== this.query()) this.app.tick();
    const active = this.active();
    if (active) document.getElementById(active)?.click();
  }
}

/**
 * Figma "Search": the search field, a combobox that controls the list. Your own `(keydown)` on it runs after the
 * Command's keys (e.g. Backspace in an empty field to go back a page).
 */
@Component({
  selector: 'div[dsCommandInput]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-command__search', '[attr.placeholder]': 'null', '[attr.aria-label]': 'null' },
  template: `
    <div class="ds-field ds-field--default">
      <div class="ds-input ds-input--default" (mousedown)="focusInput($event)">
        <div class="ds-input__control">
          <div class="ds-input__main">
            <span class="ds-input__icon" aria-hidden="true"
              ><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.73" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg
            ></span>
            <input
              #input
              [id]="inputId"
              class="ds-input__native"
              role="combobox"
              aria-expanded="true"
              [attr.aria-controls]="cmd.listId"
              aria-autocomplete="list"
              [attr.aria-activedescendant]="cmd.active() ?? null"
              [attr.aria-label]="ariaLabel() ?? cmd.label()"
              autocomplete="off"
              spellcheck="false"
              [attr.placeholder]="placeholder()"
              [value]="cmd.search()"
              (input)="cmd.setSearch($any($event.target).value)"
              (keydown)="keys($event)"
            />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DsCommandInput {
  /** Placeholder text (Figma "Placeholder"). */
  readonly placeholder = input('Type a command or search…');
  /** The field's name (default: the Command's `label`). */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  protected readonly cmd = inject(DS_COMMAND);
  protected readonly inputId = uniqueId('ds-command-input');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected focusInput(event: MouseEvent) {
    const input = this.input().nativeElement;
    if (event.target === input) return;
    event.preventDefault();
    input.focus();
  }

  protected keys(event: KeyboardEvent) {
    if (event.defaultPrevented || event.isComposing) return;
    const by = ({ ArrowDown: 'next', ArrowUp: 'previous', Home: 'first', End: 'last' } as Record<string, Move>)[event.key];
    if (by && !((event.key === 'Home' || event.key === 'End') && this.cmd.search() !== '')) {
      event.preventDefault();
      this.cmd.move(by);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.cmd.runActive();
    }
  }
}

/** Figma Command Variant=Empty: the content shown when the search matches nothing (e.g. a `div[dsEmpty]`). */
@Directive({ selector: 'div[dsCommandEmpty]', host: { class: 'ds-command__empty' } })
export class DsCommandEmpty {}

/**
 * Figma "list": the scrolling list. Its items and groups form the listbox; a `dsCommandEmpty` is placed after the
 * listbox (a listbox may only hold options and groups), where it shows when no item is visible.
 */
@Component({
  selector: 'div[dsCommandList]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-command__list', '[style.--command-list-height]': 'maxHeight() ?? null', '[attr.maxHeight]': 'null' },
  template: `<div [id]="cmd.listId" role="listbox" [attr.aria-label]="cmd.label()" class="ds-command__options"><ng-content /></div><ng-content select="[dsCommandEmpty]" />`,
})
export class DsCommandList {
  /** Maximum height before it scrolls (default 360 px), e.g. `480px`. */
  readonly maxHeight = input<string>();
  protected readonly cmd = inject(DS_COMMAND);
}

/** A labelled group of items (`heading`: Figma "Command Group Heading"); hidden while a search leaves it empty. */
@Component({
  selector: 'div[dsCommandGroup]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group', class: 'ds-command__group', '[attr.aria-labelledby]': 'heading() !== undefined ? headingId : null', '[attr.heading]': 'null' },
  template: `
    @if (heading() !== undefined) {
      <div [id]="headingId" class="ds-command__heading" role="presentation">{{ heading() }}</div>
    }
    <ng-content />
  `,
})
export class DsCommandGroup {
  readonly heading = input<string>();
  protected readonly headingId = uniqueId('ds-command-heading');
}

/** Figma "Command Separator": decoration only (a listbox may not hold separators; the headings divide the list). */
@Directive({ selector: 'div[dsCommandSeparator]', host: { 'aria-hidden': 'true', class: 'ds-command__separator' } })
export class DsCommandSeparator {}

/** Figma "L slot" of a Command Item: a 17.33 px icon, an Avatar… */
@Directive({ selector: '[dsCommandIcon]' })
export class DsCommandIcon {}

/**
 * Figma "Command Item": an option; State=Selected follows the keyboard and the pointer. The label is the content;
 * `(select)` runs on click and on Enter while the item is selected, with the item's text.
 */
@Component({
  selector: 'div[dsCommandItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[id]': 'itemId()',
    role: 'option',
    class: 'ds-command__item',
    '[attr.aria-selected]': 'cmd.active() === itemId()',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-checked]': 'checked() ?? null',
    '[hidden]': '!shown()',
    '(pointermove)': 'pointed()',
    '(click)': 'clicked($event)',
    '[attr.value]': 'null',
    '[attr.description]': 'null',
    '[attr.shortcut]': 'null',
    '[attr.checked]': 'null',
    '[attr.disabled]': 'null',
    '[attr.keywords]': 'null',
  },
  template: `
    @if (icon()) {
      <span class="ds-command__icon" aria-hidden="true"><ng-content select="[dsCommandIcon]" /></span>
    }
    <span class="ds-command__text">
      <span #label class="ds-command__label"><ng-content /></span>
      @if (description() !== undefined) {
        <span class="ds-command__description">{{ description() }}</span>
      }
    </span>
    @if (shortcut() !== undefined) {
      <span class="ds-command__meta">{{ shortcut() }}</span>
    }
    @if (checked()) {
      <span class="ds-command__check"
        ><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg
      ></span>
    }
  `,
})
export class DsCommandItem {
  /** The text the search matches (default: the label's text). */
  readonly value = input<string>();
  /** More words the search matches, e.g. `['settings', 'preferences']`. */
  readonly keywords = input<string[]>([]);
  /** A 12/16 muted second line ("Workspace switcher" demo). */
  readonly description = input<string>();
  /** Figma "Keys" (Shortcut) or a trailing note: 12/16 muted at the end. */
  readonly shortcut = input<string>();
  /** Figma Checked: a check at the end (the current choice). */
  readonly checked = input<boolean | undefined, unknown>(undefined, { transform: (v: unknown) => (v === undefined ? undefined : booleanAttribute(v)) });
  /** Figma State=Disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The item's id (generated when left out); it ties the item to the field's `aria-activedescendant`. */
  readonly id = input<string>();
  /** Runs on click and on Enter while the item is selected, with the item's text. */
  readonly select = output<string>();

  protected readonly cmd = inject(DS_COMMAND);
  private readonly autoId = uniqueId('ds-command-item');
  protected readonly itemId = computed(() => this.id() ?? this.autoId);
  protected readonly icon = contentChild(DsCommandIcon);
  private readonly label = viewChild.required<ElementRef<HTMLElement>>('label');
  private readonly labelText = signal('');
  protected readonly text = computed(() => this.value() ?? this.labelText());
  protected readonly shown = computed(() => this.cmd.matches(this.text(), this.keywords()));

  constructor() {
    // The label's text, for the search (React reads its children).
    afterEveryRender(() => {
      const text = (this.label().nativeElement.textContent ?? '').trim();
      if (text !== untracked(this.labelText)) this.labelText.set(text);
    });
  }

  protected pointed() {
    if (!this.disabled() && this.cmd.active() !== this.itemId()) this.cmd.setActive(this.itemId());
  }

  protected clicked(event: MouseEvent) {
    if (this.disabled() || event.defaultPrevented) return;
    this.select.emit(this.text());
  }
}

/**
 * The command palette in a modal window (a native `<dialog>`), around a `div[dsCommand]`: the search field takes focus;
 * Escape, a click on the backdrop and running an item (set `open` to false in `(select)`) close it, and focus returns
 * to where it was. Each time it opens, the search starts empty.
 *
 *     <ds-command-dialog [(open)]="open" label="Search workspace">
 *       <div dsCommand label="Search workspace">…</div>
 *     </ds-command-dialog>
 */
@Component({
  selector: 'ds-command-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents', '[attr.label]': 'null', '[attr.width]': 'null' },
  template: `
    <dialog #dialog class="ds-command-dialog" [attr.aria-label]="label()" [style.--command-width]="width() ?? null" (cancel)="cancelled($event)" (close)="closed()" (click)="backdrop($event)">
      @if (open()) {
        <ng-content />
      }
    </dialog>
  `,
})
export class DsCommandDialog {
  readonly open = model(false);
  /** Names the dialog (default "Commands"). */
  readonly label = input('Commands');
  /** Width of the palette (default 384 px). */
  readonly width = input<string>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly command = contentChild(DsCommand);
  private returnFocus: HTMLElement | null = null;
  private cancelling = false;
  private readonly app = inject(ApplicationRef);

  constructor() {
    // After rendering, so the palette is in the dialog when showModal() focuses its search field.
    afterRenderEffect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) {
        this.returnFocus = document.activeElement as HTMLElement | null;
        untracked(() => this.command()?.setSearch(''));
        el.showModal();
      } else if (!this.open() && el.open) {
        el.close();
      }
    });
    inject(DestroyRef).onDestroy(() => (this.returnFocus = null));
  }

  protected setOpen(open: boolean) {
    if (open !== this.open()) this.open.set(open);
  }
  // Escape: report the close at once, not a task later with the close event.
  protected cancelled(event: Event) {
    if (event.defaultPrevented) return;
    this.cancelling = true;
    this.setOpen(false);
    // Render now, so a two-way [(open)] binding sees the close before a reopen right after it: otherwise the parent
    // sets true again, the binding finds it unchanged, and the dialog never hears of it.
    this.app.tick();
  }
  // A late close event for a dialog that has opened again since is not a close: it may already be open again, or still
  // about to be (the dialog is shown after the next render), as Dialog does.
  protected closed() {
    const afterEscape = this.cancelling;
    this.cancelling = false;
    if (this.dialog().nativeElement.open || (afterEscape && this.open())) return;
    this.setOpen(false);
    this.returnFocus?.focus();
    this.returnFocus = null;
  }
  protected backdrop(event: MouseEvent) {
    if (event.target === event.currentTarget) this.setOpen(false);
  }
}
