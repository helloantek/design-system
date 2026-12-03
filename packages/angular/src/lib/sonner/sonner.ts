import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterEveryRender,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DsButton } from '../button/button';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-toaster*, ds-toast*); these components render ds-react's Sonner markup
// and behaviour. `toast()` adds a notification to a shared store and every mounted <ds-toaster> shows it: in a polite
// live region, so screen readers read it out; it closes after `duration` but waits while the pointer is over the
// toaster, focus is inside it or the page is hidden (WCAG 2.2.1); Alt+T moves focus to the toaster and Escape brings it
// back.

/** Figma "Type". */
export type ToastType = 'default' | 'success' | 'info' | 'warning' | 'error' | 'loading';

// Figma's Lucide icons, 16 px with a 1.25 px stroke (the close icon 12 px), as literal strings for the template.
const CLOSE_ICON = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>';
const TYPE_ICONS = '@case (\'success\') {<span class="ds-toast__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></svg></span>}@case (\'info\') {<span class="ds-toast__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></svg></span>}@case (\'warning\') {<span class="ds-toast__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3ZM12 9v4M12 17h.01" /></svg></span>}@case (\'error\') {<span class="ds-toast__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.59 16.73A2 2 0 0 1 2 15.31V8.69a2 2 0 0 1 .59-1.42l4.68-4.68A2 2 0 0 1 8.69 2h6.62a2 2 0 0 1 1.42.59l4.68 4.68A2 2 0 0 1 22 8.69v6.62a2 2 0 0 1-.59 1.42l-4.68 4.68a2 2 0 0 1-1.42.59H8.69a2 2 0 0 1-1.42-.59zM15 9l-6 6M9 9l6 6" /></svg></span>}@case (\'loading\') {<span class="ds-toast__icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.22-8.56" /></svg></span>}';

/** Figma "actions" slot of a Toast: xs buttons, e.g. a Secondary cancel and a Default action. */
@Directive({ selector: 'div[dsToastActions]', host: { class: 'ds-toast__actions' } })
export class DsToastActions {}

/**
 * Figma "Sonner": one toast on a native `<div>` (or `<li>`), without timing. Use `toast()` and `<ds-toaster>` to show
 * notifications.
 *
 *     <div dsToast type="success" title="Your order is on its way" description="Arriving Friday." closeButton (close)="…"></div>
 *
 * A 16 px icon marked `dsIcon` replaces the type's icon; `<div dsToastActions>` holds the buttons.
 */
@Component({
  selector: 'div[dsToast], li[dsToast]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.type]': 'null',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.closeButton]': 'null',
    '[attr.closeLabel]': 'null',
  },
  template: `@if (closeButton()) {<button type="button" class="ds-toast__close" [attr.aria-label]="closeLabel()" (click)="close.emit()">${CLOSE_ICON}</button>}@if (customIcon()) {<span class="ds-toast__icon" aria-hidden="true"><ng-content select="[dsIcon]" /></span>} @else {@switch (type()) {${TYPE_ICONS}}}<div class="ds-toast__content"><div class="ds-toast__title">{{ title() }}</div>@if (description() !== undefined) {<div class="ds-toast__description">{{ description() }}</div>}</div><ng-content select="[dsToastActions]" />`,
})
export class DsToast {
  /** Figma Type: the icon and its colour. `default` has no icon. */
  readonly type = input<ToastType>('default');
  /** Figma "Title" (14/20 medium). */
  readonly title = input.required<string>();
  /** Figma "Description" (14/20 muted). */
  readonly description = input<string>();
  /** Figma "Close": shows the round close button on the top-left corner, which emits `(close)`. */
  readonly closeButton = input(false, { transform: booleanAttribute });
  /** The close button's accessible name. */
  readonly closeLabel = input('Close notification');
  readonly close = output<void>();

  protected readonly customIcon = contentChild(DsIcon, { descendants: false });
  protected readonly classes = computed(() => (this.type() === 'default' ? 'ds-toast' : `ds-toast ds-toast--${this.type()}`));
}

export type ToastId = string | number;

export interface ToastButton {
  label: string;
  /** Runs before the toast closes; call `event.preventDefault()` to keep it open. */
  onClick?: (event: MouseEvent) => void;
}

export interface ToastOptions {
  /** Pass an existing id to update that toast in place, e.g. turn a loading toast into a success. */
  id?: ToastId;
  type?: ToastType;
  description?: string;
  /** A Default xs button at the end. */
  action?: ToastButton;
  /** A Secondary xs button before the action. */
  cancel?: ToastButton;
  /** Milliseconds before it closes; `Infinity` keeps it open. Loading toasts stay open by default. */
  duration?: number;
  /** Shows the close button (default: the Toaster's `closeButton`). */
  closeButton?: boolean;
  /** Called when it is closed by a button or `toast.dismiss`. */
  onDismiss?: (id: ToastId) => void;
  /** Called when its time runs out. */
  onAutoClose?: (id: ToastId) => void;
}

/** @internal A toast in the store. */
export interface ToastRecord extends ToastOptions {
  id: ToastId;
  title: string;
  closing: boolean;
  /** Changes on every update, which restarts the timer. */
  version: number;
}

// The shared store: a list replaced on every change.
const records = signal<ToastRecord[]>([]);
let lastId = 0;
let version = 0;

// Matches the CSS exit animation (duration-200).
const EXIT_MS = 200;

function show(title: string, options: ToastOptions = {}): ToastId {
  const id = options.id ?? ++lastId;
  const current = records();
  const record: ToastRecord = { ...options, id, title, type: options.type ?? 'default', closing: false, version: ++version };
  records.set(current.some((r) => r.id === id) ? current.map((r) => (r.id === id ? record : r)) : [...current, record]);
  return id;
}

function close(id: ToastId, reason: 'dismiss' | 'auto') {
  const record = records().find((r) => r.id === id);
  if (!record || record.closing) return;
  (reason === 'auto' ? record.onAutoClose : record.onDismiss)?.(id);
  records.set(records().map((r) => (r.id === id ? { ...r, closing: true } : r)));
  setTimeout(() => records.set(records().filter((r) => !(r.id === id && r.closing))), EXIT_MS);
}

type Message<T> = string | ((value: T) => string);

/**
 * Shows a toast and returns its id: `toast('Saved')`, `toast.success(…)`, `toast.info(…)`, `toast.warning(…)`,
 * `toast.error(…)`, `toast.loading(…)`, `toast.promise(…)` and `toast.dismiss(id?)`.
 */
export const toast = Object.assign((title: string, options?: ToastOptions) => show(title, options), {
  success: (title: string, options?: ToastOptions) => show(title, { ...options, type: 'success' }),
  info: (title: string, options?: ToastOptions) => show(title, { ...options, type: 'info' }),
  warning: (title: string, options?: ToastOptions) => show(title, { ...options, type: 'warning' }),
  error: (title: string, options?: ToastOptions) => show(title, { ...options, type: 'error' }),
  loading: (title: string, options?: ToastOptions) => show(title, { ...options, type: 'loading' }),
  /** A loading toast that turns into a success or an error when the promise settles. */
  promise<T>(promise: Promise<T> | (() => Promise<T>), messages: { loading: string; success: Message<T>; error: Message<unknown> }, options?: Omit<ToastOptions, 'type'>) {
    const id = show(messages.loading, { ...options, type: 'loading' });
    const text = <V>(message: Message<V>, value: V) => (typeof message === 'function' ? message(value) : message);
    (typeof promise === 'function' ? promise() : promise).then(
      (value) => show(text(messages.success, value), { ...options, id, type: 'success' }),
      (error: unknown) => show(text(messages.error, error), { ...options, id, type: 'error' }),
    );
    return id;
  },
  /** Closes one toast, or all of them without an id. */
  dismiss(id?: ToastId) {
    for (const record of records()) if (id === undefined || record.id === id) close(record.id, 'dismiss');
  },
});

export type ToasterPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

/** @internal One toast of a Toaster: its timer, and its height when stacked. */
@Directive({ selector: 'li[dsToasterItem]' })
export class DsToasterItem {
  readonly record = input.required<ToastRecord>({ alias: 'dsToasterItem' });
  readonly duration = input.required<number>();
  readonly paused = input.required<boolean>();
  readonly stacked = input.required<boolean>();
  readonly region = input.required<HTMLElement>();
  readonly height = output<number>();

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let remaining = 0;
    let lastVersion = -1;
    // A new version (an update) starts the time again; the time runs while the toaster is not paused.
    effect((onCleanup) => {
      const record = this.record();
      const paused = this.paused();
      if (record.version !== lastVersion) {
        lastVersion = record.version;
        remaining = record.duration ?? (record.type === 'loading' ? Infinity : untracked(this.duration));
      }
      if (paused || record.closing || !Number.isFinite(remaining)) return;
      const start = Date.now();
      const timer = setTimeout(() => close(record.id, 'auto'), remaining);
      onCleanup(() => {
        clearTimeout(timer);
        remaining -= Date.now() - start;
      });
    });
    // Focus inside a closing toast goes to the region, not to the page's start.
    effect(() => {
      if (this.record().closing && element.contains(document.activeElement)) untracked(this.region).focus();
    });
    // Stacked: its natural height (the pile squeezes the toasts behind to the front one's height, so measure with that undone).
    afterEveryRender(() => {
      if (!this.stacked()) return;
      element.style.height = 'auto';
      const height = element.offsetHeight;
      element.style.height = '';
      this.height.emit(height);
    });
  }
}

/**
 * The fixed region that shows `toast()` notifications. Mount it once, near the root of the app:
 *
 *     <ds-toaster position="bottom-right" />
 *
 * The element itself takes no space (`display: contents`).
 */
@Component({
  selector: 'ds-toaster',
  imports: [DsToast, DsToastActions, DsToasterItem, DsButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <section
      #regionEl
      [class]="classes()"
      [attr.data-expanded]="stacked() && (hovered() || focused()) ? '' : null"
      [attr.aria-label]="label()"
      aria-keyshortcuts="Alt+T"
      tabindex="-1"
      (mouseenter)="hovered.set(true)"
      (mouseleave)="hovered.set(false)"
      (focusin)="focused.set(true)"
      (focusout)="blur($event)"
      (keydown)="keys($event)"
    >
      <ol class="ds-toaster__list" aria-live="polite" [attr.style]="listStyle()">
        @for (record of shown(); track record.id; let i = $index) {
          <li
            dsToast
            [dsToasterItem]="record"
            [duration]="duration()"
            [paused]="hovered() || focused() || pageHidden()"
            [stacked]="stacked()"
            [region]="regionEl"
            (height)="setHeight(record.id, $event)"
            [type]="record.type ?? 'default'"
            [title]="record.title"
            [description]="record.description"
            [closeButton]="record.closeButton ?? closeButton()"
            (close)="dismiss(record.id)"
            [attr.data-state]="record.closing ? 'closed' : 'open'"
            [attr.data-front]="stacked() && index(record) === 0 ? '' : null"
            [attr.style]="itemStyle(record)"
          >
            @if (record.cancel || record.action) {
              <div dsToastActions>
                @if (record.cancel; as cancel) {
                  <button dsButton size="xs" variant="secondary" (click)="run(record.id, cancel, $event)">{{ cancel.label }}</button>
                }
                @if (record.action; as action) {
                  <button dsButton size="xs" (click)="run(record.id, action, $event)">{{ action.label }}</button>
                }
              </div>
            }
          </li>
        }
      </ol>
    </section>
  `,
})
export class DsToaster {
  /** The viewport corner (default `bottom-right`); the newest toast is nearest the edge. */
  readonly position = input<ToasterPosition>('bottom-right');
  /** Milliseconds a toast stays (default 4000). */
  readonly duration = input(4000, { transform: numberAttribute });
  /** Shows the close button on every toast. */
  readonly closeButton = input(false, { transform: booleanAttribute });
  /** How many toasts show at once (default 3); the others wait their turn. */
  readonly visibleToasts = input(3, { transform: numberAttribute });
  /**
   * Not in Figma: piles the toasts up, the newest in front and the older ones peeking 14 px out behind it, smaller.
   * Hovering or focusing the pile spreads it into the list.
   */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** The region's accessible name. */
  readonly label = input('Notifications');
  /** Classes for the region. */
  readonly toasterClass = input<string>();

  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  protected readonly pageHidden = signal(false);
  private readonly heights = signal<Record<string, number>>({});
  private readonly region = viewChild.required<ElementRef<HTMLElement>>('regionEl');
  private returnFocus: HTMLElement | null = null;

  protected readonly shown = computed(() => records().slice(-this.visibleToasts()));
  private readonly newestFirst = computed(() => [...this.shown()].reverse());
  protected readonly classes = computed(() => ['ds-toaster', `ds-toaster--${this.position()}`, this.stacked() && 'ds-toaster--stacked', this.toasterClass()].filter(Boolean).join(' '));
  protected readonly listStyle = computed(() => {
    const shown = this.shown();
    if (!this.stacked() || !shown.length) return null;
    const front = this.heightOf(this.newestFirst()[0].id);
    const sum = shown.reduce((total, r) => total + this.heightOf(r.id), 0);
    return `--toaster-front: ${front}px; --toaster-sum: ${sum}px; --toaster-count: ${shown.length};`;
  });

  constructor() {
    const onKey = (event: KeyboardEvent) => {
      const region = this.region().nativeElement;
      if (event.altKey && event.code === 'KeyT') {
        event.preventDefault();
        if (!region.contains(document.activeElement)) this.returnFocus = document.activeElement as HTMLElement | null;
        region.focus();
      }
    };
    const onVisibility = () => this.pageHidden.set(document.hidden);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
    });
  }

  private heightOf(id: ToastId) {
    return this.heights()[id] ?? 0;
  }

  protected setHeight(id: ToastId, height: number) {
    if (this.heights()[id] !== height) this.heights.update((h) => ({ ...h, [id]: height }));
  }

  protected index(record: ToastRecord) {
    return this.newestFirst().indexOf(record);
  }

  // Stacked: 0 for the newest; the height of the newer toasts above it in the spread-out list.
  protected itemStyle(record: ToastRecord) {
    if (!this.stacked()) return null;
    const newest = this.newestFirst();
    const index = newest.indexOf(record);
    const offset = newest.slice(0, index).reduce((sum, r) => sum + this.heightOf(r.id), 0);
    return `--toast-index: ${index}; --toast-offset: ${offset}px;`;
  }

  protected dismiss(id: ToastId) {
    close(id, 'dismiss');
  }

  protected run(id: ToastId, button: ToastButton, event: MouseEvent) {
    button.onClick?.(event);
    if (!event.defaultPrevented) close(id, 'dismiss');
  }

  protected blur(event: FocusEvent) {
    if (!this.region().nativeElement.contains(event.relatedTarget as Node | null)) this.focused.set(false);
  }

  protected keys(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.returnFocus) {
      this.returnFocus.focus();
      this.returnFocus = null;
    }
  }
}
