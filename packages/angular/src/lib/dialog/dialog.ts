import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { DsButton } from '../button/button';
import { DsIcon } from '../slots/slots';
import { DS_MODAL, MODAL_PANEL_TEMPLATE, ModalPanel } from './modal-panel';

export { DS_MODAL, DsDialogClose, DsDialogFooter, DsDialogTrigger, type DsModal } from './modal-panel';

// Styles live in @helloantek/ds-css (ds-dialog*); this component renders ds-react's Dialog markup. The behaviour (a
// native modal <dialog>) is shared with Sheet and Drawer in ModalPanel.

/**
 * Figma "Dialog": a modal window with a header, any content and a footer of actions.
 *
 *     <ds-dialog title="Edit profile" description="Make changes to your profile.">
 *       <button dsButton dsDialogTrigger variant="outline">Edit profile</button>
 *       <p>…content…</p>
 *       <ng-container dsDialogFooter>
 *         <button dsButton dsDialogClose variant="outline">Cancel</button>
 *         <button dsButton (click)="save()">Save</button>
 *       </ng-container>
 *     </ds-dialog>
 *
 * `dsDialogTrigger` marks the element that opens it (or use `[(open)]`); the rest of the content is Figma "content";
 * `dsDialogFooter` marks Figma "footer", and `dsDialogClose` a button that closes the dialog after its own click
 * (unless that calls `event.preventDefault()`). Without `title`, give the dialog an `aria-label`.
 */
@Component({
  selector: 'ds-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon],
  providers: [{ provide: DS_MODAL, useExisting: forwardRef(() => DsDialog) }],
  host: {
    style: 'display: contents',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.width]': 'null',
    '[attr.panelStyle]': 'null',
  },
  template: MODAL_PANEL_TEMPLATE,
})
export class DsDialog extends ModalPanel {
  protected readonly block = 'ds-dialog';
  /** Figma "Close button" (default `true`). */
  readonly closeButton = input(true);
}
