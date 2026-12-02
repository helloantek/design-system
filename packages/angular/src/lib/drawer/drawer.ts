import { ChangeDetectionStrategy, Component, booleanAttribute, computed, forwardRef, input } from '@angular/core';
import { DsButton } from '../button/button';
import { DS_MODAL, MODAL_PANEL_TEMPLATE, ModalPanel } from '../dialog/modal-panel';
import { DsIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (ds-drawer*); this component renders ds-react's Drawer markup. The behaviour (a
// native modal <dialog>) is shared with Dialog and Sheet in ModalPanel; the Drawer adds the swipe handle, which closes
// it when dragged far enough.

/** Figma "Direction": `down` sits at the bottom (it is swiped down to close), `up` at the top, `side` on the side. */
export type DrawerDirection = 'down' | 'up' | 'side';

/**
 * Figma "Drawer": a rounded modal panel that comes in from the bottom, the top or the side, with a swipe handle.
 *
 *     <ds-drawer title="Daily step goal" description="Set how many steps you want to walk each day.">
 *       <button dsButton dsDrawerTrigger variant="outline">Step goal</button>
 *       …content…
 *       <ng-container dsDrawerFooter><button dsButton dsDrawerClose>Save goal</button></ng-container>
 *     </ds-drawer>
 *
 * `direction` (default `down`), `swipeHandle` (default on; down and up only: drag it towards the edge to close) and
 * `closeButton` (default off; Figma's Drawer has none). It behaves like `<ds-dialog>`.
 */
@Component({
  selector: 'ds-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon],
  providers: [{ provide: DS_MODAL, useExisting: forwardRef(() => DsDrawer) }],
  host: {
    style: 'display: contents',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.width]': 'null',
    '[attr.panelStyle]': 'null',
    '[attr.direction]': 'null',
    '[attr.swipeHandle]': 'null',
    '[attr.closeButton]': 'null',
  },
  template: MODAL_PANEL_TEMPLATE,
})
export class DsDrawer extends ModalPanel {
  protected readonly block = 'ds-drawer';
  /** Figma Direction (default `down`). */
  readonly direction = input<DrawerDirection>('down');
  /** Figma "Swipe handle" (default `true`; down and up only). */
  readonly swipeHandle = input(true, { transform: booleanAttribute });
  /** A Close button in the header's corner (default `false`). */
  readonly closeButton = input(false, { transform: booleanAttribute });
  protected override readonly modifiers = computed(() => [`ds-drawer--${this.direction()}`]);
  protected override readonly handle = computed(() => {
    const direction = this.direction();
    if (!this.swipeHandle() || direction === 'side') return null;
    return direction === 'down' ? 'before' : 'after';
  });
}
