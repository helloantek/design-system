import { Directive, input } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-button-group*); these directives give elements ds-react's ButtonGroup markup.

/** Figma "Orientation". */
export type ButtonGroupOrientation = 'horizontal' | 'vertical';

/**
 * Figma "Button Group": Buttons, a Button Group Text, an Input or a Select that touch, only the outer corners rounded,
 * `<div dsButtonGroup aria-label="…">` (a group is announced with its name, so give one).
 */
@Directive({
  selector: 'div[dsButtonGroup]',
  host: {
    role: 'group',
    '[class]': "orientation() === 'vertical' ? 'ds-button-group ds-button-group--vertical' : 'ds-button-group'",
    '[attr.orientation]': 'null',
  },
})
export class DsButtonGroup {
  readonly orientation = input<ButtonGroupOrientation>('horizontal');
}

/** Figma "Button Group Text": a label segment in a group (put the label in a `<span>`, after an optional icon). */
@Directive({ selector: 'span[dsButtonGroupText]', host: { class: 'ds-button-group__text' } })
export class DsButtonGroupText {}
