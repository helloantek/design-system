import { ChangeDetectionStrategy, Component, Directive, ElementRef, computed, contentChild, contentChildren, effect, inject, input } from '@angular/core';
import { DsFileIcon, fileIconFor } from '../file-icon/file-icon';

// Styles live in @helloantek/ds-css (classes ds-attachment*); these components only render the markup, as ds-react's
// Attachment does.

/** Figma "Type": a row (`file`, `file-sm`), a square card (`card`) or a picture (`image`). */
export type AttachmentType = 'file' | 'file-sm' | 'card' | 'image';
/** Figma "State" (Hover comes from the pointer). */
export type AttachmentState = 'done' | 'uploading' | 'error';

/** Marks the icon of a row (`file`, `file-sm`): a File Icon, 32 px (20 px in `file-sm`). */
@Directive({ selector: '[dsAttachmentIcon]' })
export class DsAttachmentIcon {}

/** Marks an action: a ghost xs icon button (download, remove, retry) with an `aria-label`. */
@Directive({ selector: '[dsAttachmentAction]' })
export class DsAttachmentAction {}

/**
 * Figma "Attachment" on a native `<div>`: a file added to a message or a composer.
 *
 *     <div dsAttachment title="acme-audit.zip" description="2.1 MB">
 *       <button dsButton dsAttachmentAction variant="ghost" size="xs" aria-label="Download acme-audit.zip">…</button>
 *     </div>
 *
 * A row shows the File Icon for the title's extension unless an icon is marked `dsAttachmentIcon`.
 */
@Component({
  selector: 'div[dsAttachment]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsFileIcon],
  host: {
    '[class]': 'classes()',
    '[attr.aria-busy]': 'state() === "uploading" ? "true" : null',
    '[attr.type]': 'null',
    '[attr.state]': 'null',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.error]': 'null',
    '[attr.uploadingLabel]': 'null',
    '[attr.typeLabel]': 'null',
    '[attr.src]': 'null',
    '[attr.href]': 'null',
    '[attr.target]': 'null',
  },
  template: `
    @if (row()) {
      <span class="ds-attachment__media"><ng-content select="[dsAttachmentIcon]" />@if (!icon()) {<svg dsFileIcon [variant]="variant()"></svg>}</span>
    }
    @if (type() === 'card' && typeLabel() !== undefined) {
      <span class="ds-attachment__type">{{ typeLabel() }}</span>
    }
    <span class="ds-attachment__body">
      @if (href()) {
        <a class="ds-attachment__title" [href]="href()" [attr.target]="target() ?? null" [attr.rel]="target() === '_blank' ? 'noreferrer' : null">{{ title() }}</a>
      } @else {
        <span class="ds-attachment__title">{{ title() }}</span>
      }
      @if (type() !== 'file-sm' && second() !== undefined) {
        <span class="ds-attachment__description">{{ second() }}</span>
      }
    </span>
    @if (actions().length > 0) {
      <span class="ds-attachment__actions"><ng-content select="[dsAttachmentAction]" /></span>
    }
  `,
})
export class DsAttachment {
  /** Figma Type (default `file`). */
  readonly type = input<AttachmentType>('file');
  /** Figma State (default `done`). */
  readonly state = input<AttachmentState>('done');
  /** Figma "Title": the file name, cut with an ellipsis. */
  readonly title = input.required<string>();
  /** Figma "Size": the second line once uploaded (a size, a link's address). Not shown in `file-sm`. */
  readonly description = input<string>();
  /** Figma "Error": the message when `state="error"`. */
  readonly error = input<string>();
  /** The second line while uploading (default "Uploading…"). */
  readonly uploadingLabel = input('Uploading…');
  /** Figma "Type label" (`card`), e.g. "PDF" or a link's host. */
  readonly typeLabel = input<string>();
  /** The picture (`image`), shown once uploaded. It is decorative: the title names the file. */
  readonly src = input<string>();
  /** Opens the file or link: the title becomes a link that covers the attachment. */
  readonly href = input<string>();
  readonly target = input<string>();

  protected readonly icon = contentChild(DsAttachmentIcon);
  protected readonly actions = contentChildren(DsAttachmentAction);
  protected readonly row = computed(() => this.type() === 'file' || this.type() === 'file-sm');
  protected readonly picture = computed(() => this.type() === 'image' && this.state() === 'done' && !!this.src());
  protected readonly variant = computed(() => fileIconFor(this.title()));
  protected readonly second = computed(() => (this.state() === 'error' ? this.error() : this.state() === 'uploading' ? this.uploadingLabel() : this.description()));
  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // The picture goes before the element's own style, as React writes it ({ backgroundImage, ...style }).
    effect(() => {
      host.style.removeProperty('background-image');
      if (!this.picture()) return;
      const own = host.style.cssText;
      host.style.cssText = `background-image: url("${this.src()!.replace(/["\\]/g, (c) => `\\${c}`)}");${own ? ` ${own}` : ''}`;
    });
  }

  protected readonly classes = computed(() =>
    ['ds-attachment', `ds-attachment--${this.type()}`, this.picture() && 'ds-attachment--picture', this.state() !== 'done' && `ds-attachment--${this.state()}`].filter(Boolean).join(' '),
  );
}

/** Attachments side by side or stacked, 8 px apart (the "Group" demo). Name it with `aria-label`. */
@Directive({
  selector: 'div[dsAttachmentGroup]',
  host: {
    role: 'group',
    '[class]': 'direction() === "column" ? "ds-attachment-group ds-attachment-group--column" : "ds-attachment-group"',
    '[attr.direction]': 'null',
  },
})
export class DsAttachmentGroup {
  /** `row` (default; scrolls sideways when it overflows) or `column`. */
  readonly direction = input<'row' | 'column'>('row');
}
