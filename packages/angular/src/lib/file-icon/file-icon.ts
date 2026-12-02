import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import { fileIconFor, type FileIconVariant } from '@helloantek/ds-core';
import { uniqueId } from '../internal/ids';
import { FILE_ICONS } from './icons';

// Styles live in @helloantek/ds-css (classes ds-file-icon*); this directive draws Figma's File Icons as inline SVG,
// the same markup as ds-react's FileIcon.

export { fileIconFor };
export type { FileIconVariant };

const DRAW: Record<FileIconVariant, string> = {
  archive: 'Archive',
  file: 'File',
  document: 'Document',
  spreadsheet: 'Spreadsheet',
  presentation: 'Presentation',
  pdf: 'PDF',
  video: 'Video',
  music: 'Music',
  image: 'Image',
};

/**
 * Figma "File Icons" on a native `<svg>`: a file's type as a small illustration. Decorative unless it has a `title`.
 *
 *     <svg dsFileIcon variant="pdf"></svg>
 *     <svg dsFileIcon [variant]="fileIconFor(name)" [size]="32" title="PDF file"></svg>
 */
@Directive({
  selector: 'svg[dsFileIcon]',
  host: {
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    class: 'ds-file-icon',
    '[style.--file-icon-size]': 'size() == null ? null : typeof size() === "number" ? size() + "px" : size()',
    '[attr.role]': 'title() ? "img" : null',
    '[attr.aria-label]': 'title() || null',
    '[attr.aria-hidden]': 'title() ? null : "true"',
    '[attr.variant]': 'null',
    '[attr.size]': 'null',
    '[attr.title]': 'null',
  },
})
export class DsFileIcon {
  /** Figma Variant (default `file`); `fileIconFor(name)` picks it from a file name. */
  readonly variant = input<FileIconVariant>('file');
  /** Width and height (default 24 px; the demos use 16, 20, 24, 32 and 40). A number is pixels. */
  readonly size = input<number | string>();
  /** Names the icon for assistive technology; without it the icon is decorative. */
  readonly title = input<string>();

  private readonly id = uniqueId('file-icon');

  constructor() {
    const svg = inject<ElementRef<SVGSVGElement>>(ElementRef).nativeElement;
    // Constant drawings from the design system (no user content), so they are written as markup.
    effect(() => (svg.innerHTML = FILE_ICONS[DRAW[this.variant()]](this.id)));
  }
}
