import { ApplicationRef, ChangeDetectionStrategy, Component, Directive, ElementRef, InjectionToken, afterNextRender, computed, contentChild, effect, forwardRef, inject, input, model, viewChild } from '@angular/core';
import { uniqueId } from '../internal/ids';

// Styles live in @helloantek/ds-css (classes ds-alert-dialog*); this component renders ds-react's AlertDialog markup.
// A native <dialog> opened with showModal() (https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/): focus stays
// inside and starts on Cancel, the page behind is inert, Escape closes it and focus goes back to what opened it. A
// click on the backdrop does not close it, as it asks for an answer.

/** Figma "Size": 448 px with the media beside the text, or 320 px centred with the buttons sharing the width. */
export type AlertDialogSize = 'default' | 'sm';

interface AlertDialogRef {
  setOpen(open: boolean): void;
}
const DS_ALERT_DIALOG = new InjectionToken<AlertDialogRef>('DsAlertDialog');

/** Marks the element that opens the dialog, e.g. `<button dsButton dsAlertDialogTrigger>`; it gets `aria-haspopup`. */
@Directive({ selector: '[dsAlertDialogTrigger]', host: { 'aria-haspopup': 'dialog', '(click)': 'click($event)' } })
export class DsAlertDialogTrigger {
  private readonly dialog = inject(DS_ALERT_DIALOG);
  protected click(event: Event) {
    if (!event.defaultPrevented) this.dialog.setOpen(true);
  }
}

/** Figma "Media": a 20 px icon (`currentColor`) shown on a 48 px tile; decorative. */
@Directive({ selector: '[dsAlertDialogMedia]' })
export class DsAlertDialogMedia {}

/** The safe answer, e.g. `<button dsButton dsAlertDialogCancel variant="outline">`: it closes the dialog and has focus when it opens. */
@Directive({ selector: '[dsAlertDialogCancel]', host: { 'data-alert-dialog-cancel': '', '(click)': 'click()' } })
export class DsAlertDialogCancel {
  private readonly dialog = inject(DS_ALERT_DIALOG);
  protected click() {
    this.dialog.setOpen(false);
  }
}

/** The action, e.g. `<button dsButton dsAlertDialogAction>`: it closes the dialog after its own `(click)`, unless that calls `event.preventDefault()`. */
@Directive({ selector: '[dsAlertDialogAction]', host: { '(click)': 'click($event)' } })
export class DsAlertDialogAction {
  private readonly dialog = inject(DS_ALERT_DIALOG);
  protected click(event: Event) {
    // After the button's own (click) handlers, which Angular runs first for bindings on the element itself.
    queueMicrotask(() => {
      if (!event.defaultPrevented) this.dialog.setOpen(false);
    });
  }
}

/**
 * Figma "Alert Dialog": a modal that asks to confirm an action.
 *
 *     <ds-alert-dialog title="Delete your account?" description="You can't undo this." variant="destructive">
 *       <button dsButton dsAlertDialogTrigger variant="destructive">Delete account</button>
 *       <svg dsAlertDialogMedia …></svg>
 *       <button dsButton dsAlertDialogCancel variant="outline">Cancel</button>
 *       <button dsButton dsAlertDialogAction variant="destructive" (click)="delete()">Delete account</button>
 *     </ds-alert-dialog>
 *
 * `dsAlertDialogTrigger` marks the element that opens it (or use `[(open)]`); the rest of the content is Figma "footer".
 */
@Component({
  selector: 'ds-alert-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: DS_ALERT_DIALOG, useExisting: forwardRef(() => DsAlertDialog) }],
  host: {
    style: 'display: contents',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.size]': 'null',
    '[attr.variant]': 'null',
  },
  template: `
    <ng-content select="[dsAlertDialogTrigger]" />
    <dialog
      #dialog
      role="alertdialog"
      aria-modal="true"
      [attr.aria-labelledby]="titleId"
      [attr.aria-describedby]="description() !== undefined ? descriptionId : null"
      [class]="classes()"
      (cancel)="cancelled($event)"
      (close)="closed()"
    >
      <div class="ds-alert-dialog__header">
        @if (media()) {
          <span class="ds-alert-dialog__media" aria-hidden="true"><ng-content select="[dsAlertDialogMedia]" /></span>
        }
        <div class="ds-alert-dialog__heading">
          @switch (titleAs()) {
            @case ('h3') {
              <h3 [id]="titleId" class="ds-alert-dialog__title">{{ title() }}</h3>
            }
            @case ('p') {
              <p [id]="titleId" class="ds-alert-dialog__title">{{ title() }}</p>
            }
            @default {
              <h2 [id]="titleId" class="ds-alert-dialog__title">{{ title() }}</h2>
            }
          }
          @if (description() !== undefined) {
            <p [id]="descriptionId" class="ds-alert-dialog__description">{{ description() }}</p>
          }
        </div>
      </div>
      <div #footer class="ds-alert-dialog__footer"><ng-content /></div>
    </dialog>
  `,
})
export class DsAlertDialog implements AlertDialogRef {
  /** Open state; two-way with `[(open)]`, or let a trigger open it. */
  readonly open = model(false);
  /** Figma Size. */
  readonly size = input<AlertDialogSize>('default');
  /** `destructive` tints the media red (the "Destructive" demo); pair it with a destructive action. */
  readonly variant = input<'default' | 'destructive'>('default');
  /** Figma "Title" (16/24 medium); it names the dialog. */
  readonly title = input.required<string>();
  /** The title's element (`h2` by default). */
  readonly titleAs = input<'h2' | 'h3' | 'p'>('h2');
  /** Figma "Description" (14/20 muted); it describes the dialog. */
  readonly description = input<string>();

  protected readonly titleId = uniqueId('ds-alert-dialog-title');
  protected readonly descriptionId = uniqueId('ds-alert-dialog-description');
  protected readonly media = contentChild(DsAlertDialogMedia);
  protected readonly classes = computed(() =>
    ['ds-alert-dialog', this.size() === 'sm' && 'ds-alert-dialog--sm', this.variant() === 'destructive' && 'ds-alert-dialog--destructive'].filter(Boolean).join(' '),
  );
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly footer = viewChild.required<ElementRef<HTMLElement>>('footer');
  private readonly app = inject(ApplicationRef);
  private returnFocus: HTMLElement | null = null;
  private cancelling = false;

  constructor() {
    // Like React, no empty footer when there are no buttons.
    afterNextRender(() => {
      const footer = this.footer().nativeElement;
      if (!footer.querySelector('*') && !footer.textContent?.trim()) footer.remove();
    });
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) {
        this.returnFocus = document.activeElement as HTMLElement | null;
        el.showModal();
        // The least destructive answer first (APG); the browser would otherwise pick the first focusable element.
        el.querySelector<HTMLElement>('[data-alert-dialog-cancel]')?.focus();
      } else if (!this.open() && el.open) {
        el.close();
      }
    });
  }

  setOpen(next: boolean) {
    if (next !== this.open()) this.open.set(next);
    // Close at once, as React does after a click (the effect would only run with the next render).
    const el = this.dialog().nativeElement;
    if (!next && el.open) el.close();
  }

  // Escape: report the close at once, not a task later with the close event.
  protected cancelled(event: Event) {
    if (event.defaultPrevented) return;
    this.cancelling = true;
    this.setOpen(false);
    // Render now, so a two-way [(open)] binding sees the close before a reopen right after it.
    this.app.tick();
  }

  // Escape, a form with method="dialog" or close(): keep the state in step and give focus back. A late close event
  // for a dialog that has opened again since is not a close.
  protected closed() {
    const afterEscape = this.cancelling;
    this.cancelling = false;
    if (this.dialog().nativeElement.open || (afterEscape && this.open())) return;
    this.setOpen(false);
    this.returnFocus?.focus();
    this.returnFocus = null;
  }
}
