import { InjectionToken, type Signal } from '@angular/core';

/**
 * What a Field tells the control inside it (ds-react's `useField()`): the ids to wire and its state. Input, Select and
 * Textarea read it; a custom control can too: `inject(DS_FIELD, { optional: true })`.
 */
export interface DsFieldState {
  /** The control's id; the Field's `<label for>` points at it. */
  readonly id: Signal<string>;
  /** The label's id, for controls a `<label for>` cannot name (a `role="combobox"` element). */
  readonly labelId: Signal<string>;
  /** The description and error ids, for `aria-describedby`. */
  readonly describedBy: Signal<string | undefined>;
  readonly invalid: Signal<boolean>;
  readonly disabled: Signal<boolean>;
  readonly required: Signal<boolean>;
}

export const DS_FIELD = new InjectionToken<DsFieldState>('DsField');
