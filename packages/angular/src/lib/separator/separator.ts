import { Directive, booleanAttribute, input } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-separator); this directive gives an element ds-react's Separator markup.

/** Figma "Orientation". */
export type SeparatorOrientation = 'horizontal' | 'vertical';

/**
 * Figma "Separator": a 1 px line between groups of content, `<div dsSeparator>`. Visual only by default (`role="none"`);
 * `[decorative]="false"` makes it a `separator` that screen readers announce.
 */
@Directive({
  selector: 'div[dsSeparator]',
  host: {
    '[class]': "orientation() === 'vertical' ? 'ds-separator ds-separator--vertical' : 'ds-separator'",
    '[attr.role]': "decorative() ? 'none' : 'separator'",
    '[attr.aria-orientation]': "!decorative() && orientation() === 'vertical' ? 'vertical' : null",
    '[attr.orientation]': 'null',
    '[attr.decorative]': 'null',
  },
})
export class DsSeparator {
  readonly orientation = input<SeparatorOrientation>('horizontal');
  readonly decorative = input(true, { transform: booleanAttribute });
}
