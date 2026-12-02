import { ChangeDetectionStrategy, Component, computed, forwardRef, input } from '@angular/core';
import { DsButton } from '../button/button';
import { DS_MODAL, MODAL_PANEL_TEMPLATE, ModalPanel } from '../dialog/modal-panel';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (ds-sheet*); this component renders ds-react's Sheet markup. The behaviour (a native
// modal <dialog>) is shared with Dialog and Drawer in ModalPanel.

/** Figma "Side": the edge the panel slides in from. */
export type SheetSide = 'right' | 'left' | 'top' | 'bottom';

/**
 * Figma "Sheet": a modal panel along an edge of the screen, with a header, any content and a footer of actions.
 *
 *     <ds-sheet side="right" title="Edit profile" description="Make changes to your profile.">
 *       <button dsButton dsSheetTrigger variant="outline">Edit profile</button>
 *       …content…
 *       <ng-container dsSheetFooter>
 *         <button dsButton dsSheetClose (click)="save()">Save changes</button>
 *         <button dsButton dsSheetClose variant="outline">Cancel</button>
 *       </ng-container>
 *     </ds-sheet>
 *
 * Left and right are full-height and 384 px wide (`width`); top and bottom full-width. It behaves like `<ds-dialog>`.
 */
@Component({
  selector: 'ds-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon],
  providers: [{ provide: DS_MODAL, useExisting: forwardRef(() => DsSheet) }],
  host: {
    style: 'display: contents',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.width]': 'null',
    '[attr.panelStyle]': 'null',
    '[attr.side]': 'null',
  },
  template: MODAL_PANEL_TEMPLATE,
})
export class DsSheet extends ModalPanel {
  protected readonly block = 'ds-sheet';
  /** Figma Side (default `right`). */
  readonly side = input<SheetSide>('right');
  /** Figma "Close button" (default `true`). */
  readonly closeButton = input(true);
  protected override readonly modifiers = computed(() => [`ds-sheet--${this.side()}`]);
}
