import { ApplicationRef, Directive, ElementRef, InjectionToken, afterNextRender, computed, contentChild, effect, inject, input, model, viewChild } from '@angular/core';
import { uniqueId } from '../internal/ids';

// Shared by Dialog, Sheet and Drawer, as ds-react's ModalPanel. A native <dialog> opened with showModal()
// (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/): focus moves inside and stays there, the page behind is
// inert, Escape, the Close button or a click on the backdrop closes it, and focus goes back to what opened it. The
// parts are <block>__header, __heading, __title, __description, __close, __body and __footer.

/** What a trigger, a close button or a part inside asks of its panel. */
export interface DsModal {
  setOpen(open: boolean): void;
}
export const DS_MODAL = new InjectionToken<DsModal>('DsModal');

/** Figma "footer": `<ng-container dsDialogFooter>` (`dsSheetFooter`, `dsDrawerFooter`) around the actions. */
@Directive({ selector: '[dsDialogFooter], [dsSheetFooter], [dsDrawerFooter]' })
export class DsDialogFooter {}

/** Marks the element that opens the panel, e.g. `<button dsButton dsDialogTrigger>`; it gets `aria-haspopup`. */
@Directive({
  selector: '[dsDialogTrigger], [dsSheetTrigger], [dsDrawerTrigger]',
  host: { 'aria-haspopup': 'dialog', '(click)': 'click($event)' },
})
export class DsDialogTrigger {
  private readonly modal = inject(DS_MODAL);
  protected click(event: Event) {
    if (!event.defaultPrevented) this.modal.setOpen(true);
  }
}

/** A button that closes the panel after its own click (unless that calls `event.preventDefault()`). */
@Directive({
  selector: '[dsDialogClose], [dsSheetClose], [dsDrawerClose]',
  host: { '(click)': 'click($event)' },
})
export class DsDialogClose {
  private readonly modal = inject(DS_MODAL);
  protected click(event: Event) {
    // After the button's own (click) handlers, which Angular runs first for bindings on the element itself.
    queueMicrotask(() => {
      if (!event.defaultPrevented) this.modal.setOpen(false);
    });
  }
}

const TRIGGERS = '[dsDialogTrigger], [dsSheetTrigger], [dsDrawerTrigger]';
const FOOTERS = '[dsDialogFooter], [dsSheetFooter], [dsDrawerFooter]';
const HANDLE = `<div class="ds-drawer__handle" aria-hidden="true" (pointerdown)="dragStart($event)" (pointermove)="dragMove($event)" (pointerup)="dragEnd($event)" (pointercancel)="dragCancel()"><span class="ds-drawer__bar"></span></div>`;

/** The panel's template, the same for Dialog, Sheet and Drawer; `block` is the BEM block. */
export const MODAL_PANEL_TEMPLATE = `
  <ng-content select="${TRIGGERS}" />
  <dialog
    #dialog
    [class]="panelClasses()"
    [attr.aria-labelledby]="title() !== undefined ? titleId : null"
    [attr.aria-describedby]="description() !== undefined ? descriptionId : null"
    [attr.aria-label]="ariaLabel() ?? null"
    [attr.style]="panelStyleText()"
    (click)="backdrop($event)"
    (cancel)="cancelled($event)"
    (close)="closed()"
  >
    @if (handle() === 'before') {
      ${HANDLE}
    }
    @if (title() !== undefined || description() !== undefined || closeButton()) {
      <div [class]="block + '__header'">
        <div [class]="block + '__heading'">
          @if (title() !== undefined) {
            @switch (titleAs()) {
              @case ('h3') {
                <h3 [id]="titleId" [class]="block + '__title'">{{ title() }}</h3>
              }
              @case ('p') {
                <p [id]="titleId" [class]="block + '__title'">{{ title() }}</p>
              }
              @default {
                <h2 [id]="titleId" [class]="block + '__title'">{{ title() }}</h2>
              }
            }
          }
          @if (description() !== undefined) {
            <p [id]="descriptionId" [class]="block + '__description'">{{ description() }}</p>
          }
        </div>
        @if (closeButton()) {
          <button dsButton variant="ghost" size="sm" [class]="block + '__close'" [attr.aria-label]="closeLabel()" (click)="setOpen(false)">
            <svg dsIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        }
      </div>
    }
    <div #body [class]="bodyPadding() === 'flush' ? block + '__body ' + block + '__body--flush' : block + '__body'"><ng-content /></div>
    @if (footer()) {
      <div [class]="footerVariant() === 'muted' ? block + '__footer ' + block + '__footer--muted' : block + '__footer'"><ng-content select="${FOOTERS}" /></div>
    }
    @if (handle() === 'after') {
      ${HANDLE}
    }
  </dialog>
`;

/** The behaviour of a modal panel; Dialog, Sheet and Drawer set the block, the modifiers and the template. */
@Directive()
export abstract class ModalPanel implements DsModal {
  /** The BEM block, e.g. `ds-dialog`. */
  protected abstract readonly block: string;
  /** Modifier classes on the panel. */
  protected readonly modifiers = computed<string[]>(() => []);
  /** Drawer's swipe handle: drawn before the header (down), after the footer (up), or not at all. */
  protected readonly handle = computed<'before' | 'after' | null>(() => null);

  /** Open state; two-way with `[(open)]`, or let a trigger open it. */
  readonly open = model(false);
  /** Figma "Title" (16/24 medium); it names the panel. Without it, give `aria-label`. */
  readonly title = input<string>();
  /** The title's element (`h2` by default). */
  readonly titleAs = input<'h2' | 'h3' | 'p'>('h2');
  /** Figma "Description" (14/20 muted); it describes the panel. */
  readonly description = input<string>();
  /** Figma "Close button": a Ghost sm button with an x in the header's corner. */
  abstract readonly closeButton: () => boolean;
  /** The Close button's accessible name. Default "Close". */
  readonly closeLabel = input('Close');
  /** `flush` drops the content's 24 px side padding (media or a layout of its own). */
  readonly bodyPadding = input<'default' | 'flush'>('default');
  /** `muted` puts the footer on the muted fill (the "Sticky footer" demo). */
  readonly footerVariant = input<'default' | 'muted'>('default');
  /** Width (any CSS length; the Figma width by default). */
  readonly width = input<string>();
  /** The panel's name when it has no title. */
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });

  protected readonly titleId = uniqueId('ds-modal-title');
  protected readonly descriptionId = uniqueId('ds-modal-description');
  protected readonly footer = contentChild(DsDialogFooter);
  protected readonly panelClasses = computed(() => [this.block, ...this.modifiers()].join(' '));
  /** Inline styles for the panel (the `<dialog>`), e.g. `max-height: 420px` (React's `style`). */
  readonly panelStyle = input<string>();
  // Written whole, as React writes it: your styles, then the width.
  protected readonly panelStyleText = computed(() => {
    const own = this.panelStyle()?.trim();
    const width = this.width();
    const parts = [own ? own.replace(/;?$/, ';') : '', width === undefined ? '' : `--${this.block.replace(/^ds-/, '')}-width: ${width};`].filter(Boolean);
    return parts.length ? parts.join(' ') : null;
  });
  protected readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private returnFocus: HTMLElement | null = null;
  private readonly app = inject(ApplicationRef);
  private cancelling = false;
  private drag: { y: number; t: number } | null = null;

  constructor() {
    // Figma "content" is optional (a confirmation is a title, a description and the actions): like React, no empty body.
    afterNextRender(() => {
      const body = this.body().nativeElement;
      const nodes = Array.from(body.childNodes);
      if (!nodes.some((node) => node.nodeType === Node.ELEMENT_NODE || (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))) body.remove();
    });
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) {
        this.returnFocus = document.activeElement as HTMLElement | null;
        // The browser focuses the first focusable element (or one with autofocus).
        el.showModal();
      } else if (!this.open() && el.open) {
        el.close();
      }
    });
  }

  setOpen(next: boolean) {
    if (next !== this.open()) this.open.set(next);
  }

  // A click on the backdrop lands on the <dialog> itself, outside its box.
  protected backdrop(event: MouseEvent) {
    const el = this.dialog().nativeElement;
    if (event.target !== el || event.defaultPrevented) return;
    const r = el.getBoundingClientRect();
    const inside = event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom;
    if (!inside) this.setOpen(false);
  }

  // Escape: report the close at once, not a task later with the close event.
  protected cancelled(event: Event) {
    if (event.defaultPrevented) return;
    this.cancelling = true;
    this.setOpen(false);
    // Render now, so a two-way [(open)] binding sees the close before a reopen right after it: otherwise the parent
    // sets true again, the binding finds it unchanged, and the panel never hears of it.
    this.app.tick();
  }

  // Escape, a form with method="dialog" or close(): keep the state in step and give focus back. A late close event
  // for a panel that has opened again since is not a close: it may already be open again, or still about to be
  // (the effect that shows it runs after the event).
  protected closed() {
    const afterEscape = this.cancelling;
    this.cancelling = false;
    if (this.dialog().nativeElement.open || (afterEscape && this.open())) return;
    this.setOpen(false);
    this.returnFocus?.focus();
    this.returnFocus = null;
  }

  // Drawer's swipe handle: dragging moves the panel with the pointer; letting go past a quarter of its height (or after
  // a quick flick) closes it, otherwise it springs back.
  private offset(event: PointerEvent) {
    const sign = this.handle() === 'before' ? 1 : -1;
    return Math.max(0, (event.clientY - (this.drag?.y ?? event.clientY)) * sign);
  }

  protected dragStart(event: PointerEvent) {
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.drag = { y: event.clientY, t: event.timeStamp };
    this.dialog().nativeElement.classList.add('ds-drawer--dragging');
  }

  protected dragMove(event: PointerEvent) {
    if (!this.drag) return;
    const sign = this.handle() === 'before' ? 1 : -1;
    this.dialog().nativeElement.style.translate = `0 ${this.offset(event) * sign}px`;
  }

  protected dragEnd(event: PointerEvent) {
    const d = this.drag;
    if (!d) return;
    const panel = this.dialog().nativeElement;
    const distance = this.offset(event);
    const speed = distance / Math.max(1, event.timeStamp - d.t);
    this.dragCancel();
    if (distance > panel.offsetHeight / 4 || (distance > 24 && speed > 0.5)) this.setOpen(false);
  }

  protected dragCancel() {
    if (!this.drag) return;
    const panel = this.dialog().nativeElement;
    panel.classList.remove('ds-drawer--dragging');
    panel.style.translate = '';
    this.drag = null;
  }
}
