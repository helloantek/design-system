import { Directive, ElementRef, booleanAttribute, computed, inject, input } from '@angular/core';
import { leadingStyles } from '../internal/styles';

// Styles live in @helloantek/ds-css (ds-aspect-ratio*); this directive gives a <div> ds-react's AspectRatio markup.

/** Figma "ratio" values; any other `width / height` number works too. */
export type AspectRatioPreset = '1:1' | '4:3' | '3:2' | '16:9' | '21:9' | '2:3' | '3:4' | '9:16';

/**
 * Figma "Aspect Ratio": a box that keeps its width-to-height ratio, filled by its picture, `<div dsAspectRatio>`:
 *
 *     <div dsAspectRatio ratio="16:9" rounded><img src="…" alt="…" /></div>
 */
@Directive({
  selector: 'div[dsAspectRatio]',
  host: { class: 'ds-aspect-ratio', '[class.ds-aspect-ratio--rounded]': 'rounded()', '[attr.ratio]': 'null', '[attr.rounded]': 'null' },
})
export class DsAspectRatio {
  /** Figma "ratio": a preset such as `"16:9"`, or a number (width / height). Default 1:1. */
  readonly ratio = input<AspectRatioPreset | number>('1:1');
  /** The demos' 12 px rounded corners. */
  readonly rounded = input(false, { transform: booleanAttribute });

  private readonly css = computed(() => {
    const ratio = this.ratio();
    return typeof ratio === 'number' ? String(ratio) : ratio.replace(':', ' / ');
  });

  constructor() {
    // The ratio goes first in the style attribute, before the element's own styles, as ds-react writes it.
    leadingStyles(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => ({ '--aspect-ratio': this.css() }));
  }
}
