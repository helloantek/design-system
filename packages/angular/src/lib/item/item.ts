import { ChangeDetectionStrategy, Component, Directive, ElementRef, booleanAttribute, contentChild, contentChildren, inject, input } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-item*); these components render ds-react's Item markup.

/** Figma Variant. */
export type ItemVariant = 'default' | 'outline' | 'muted';
/** Figma Size. */
export type ItemSize = 'default' | 'sm' | 'xs';

/** Figma "header" slot: 12/16 muted captions, spread across the row (each part marked `dsItemHeader`). */
@Directive({ selector: '[dsItemHeader]' })
export class DsItemHeader {}

/** Figma "media" slot for an Avatar, a Radio or other content (an `ItemMedia` counts as media by itself). */
@Directive({ selector: '[dsItemStart]' })
export class DsItemStart {}

/** The title richer than text, e.g. a `<span id>` a switch is labelled by. */
@Directive({ selector: '[dsItemTitle]' })
export class DsItemTitle {}

/** Figma "actions" slot: buttons, a Badge, a Switch, a chevron… */
@Directive({ selector: '[dsItemActions]' })
export class DsItemActions {}

/** Figma "footer" slot. */
@Directive({ selector: '[dsItemFooter]' })
export class DsItemFooter {}

/** Figma "Item Media": a 16 px icon, or (`variant="image"`) a 40 px tinted square with an icon or an `<img>`. */
@Directive({
  selector: 'span[dsItemMedia]',
  host: {
    class: 'ds-item-media',
    '[class.ds-item-media--image]': "variant() === 'image'",
    '[attr.aria-hidden]': "variant() === 'icon' ? 'true' : null",
    '[attr.variant]': 'null',
  },
})
export class DsItemMedia {
  /** Figma Variant: decorative `icon` (hidden from assistive technology) or `image`. */
  readonly variant = input<'icon' | 'image'>('icon');
}

/**
 * One row: Sort UI 2.0 "Item". Rows with their own buttons stay a `<div>`; a whole-row action makes the row an `<a href>`,
 * a `<button>` or a `<label>` (around a Switch, Radio or Checkbox):
 *
 *     <div dsItem variant="outline" title="Production database" description="Snapshot of 14 tables.">
 *       <span dsItemMedia variant="image"><svg …></svg></span>
 *       <button dsButton dsItemActions variant="outline" size="sm">Restore</button>
 *     </div>
 *
 * Other content goes under the title and description.
 */
@Component({
  selector: 'div[dsItem], a[dsItem], button[dsItem], label[dsItem]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[attr.title]': 'null',
    '[attr.description]': 'null',
    '[attr.variant]': 'null',
    '[attr.size]': 'null',
    '[attr.flush]': 'null',
  },
  template: `
    @if (header().length) {
      <div class="ds-item__header"><ng-content select="[dsItemHeader]" /></div>
    }
    <div class="ds-item__row">
      @if (media() || start()) {
        <div class="ds-item__media"><ng-content select="[dsItemMedia], [dsItemStart]" /></div>
      }
      <div class="ds-item__content">
        @if (title() !== undefined || titleSlot()) {
          <div class="ds-item__title">{{ title() }}<ng-content select="[dsItemTitle]" /></div>
        }
        @if (description() !== undefined) {
          <div class="ds-item__description">{{ description() }}</div>
        }
        <ng-content />
      </div>
      @if (actions().length) {
        <div class="ds-item__actions"><ng-content select="[dsItemActions]" /></div>
      }
    </div>
    @if (footer().length) {
      <div class="ds-item__footer"><ng-content select="[dsItemFooter]" /></div>
    }
  `,
})
export class DsItem {
  /** Figma Variant (default `default`). */
  readonly variant = input<ItemVariant>('default');
  /** Figma Size (default `default`). */
  readonly size = input<ItemSize>('default');
  /** The title (14/20 Medium); project `[dsItemTitle]` for richer content. */
  readonly title = input<string>();
  /** The description (14/20 muted). */
  readonly description = input<string>();
  /** No padding ("Separated list" demo). */
  readonly flush = input(false, { transform: booleanAttribute });

  protected readonly header = contentChildren(DsItemHeader);
  protected readonly media = contentChild(DsItemMedia);
  protected readonly start = contentChild(DsItemStart);
  protected readonly titleSlot = contentChild(DsItemTitle);
  protected readonly actions = contentChildren(DsItemActions);
  protected readonly footer = contentChildren(DsItemFooter);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly interactive = this.host.localName !== 'div';

  constructor() {
    if (this.host.localName === 'button' && !this.host.hasAttribute('type')) this.host.setAttribute('type', 'button');
  }

  protected classes() {
    const variant = this.variant();
    const size = this.size();
    return [
      'ds-item',
      variant !== 'default' && `ds-item--${variant}`,
      size !== 'default' && `ds-item--${size}`,
      this.flush() && 'ds-item--flush',
      this.interactive && 'ds-item--interactive',
    ]
      .filter(Boolean)
      .join(' ');
  }
}

/**
 * A list of Items: Figma "Item Group", `<ul dsItemGroup>` with one `<li dsItemEntry>` per item and `<li dsItemSeparator>`
 * between them where a line goes. `stack` (default): items 16 px apart; `joined` ("Navigation" demo): one block.
 */
@Directive({
  selector: 'ul[dsItemGroup]',
  host: { role: 'list', class: 'ds-item-group', '[class.ds-item-group--joined]': "variant() === 'joined'", '[attr.variant]': 'null' },
})
export class DsItemGroup {
  readonly variant = input<'stack' | 'joined'>('stack');
}

/** One entry of an ItemGroup, around an Item. */
@Directive({ selector: 'li[dsItemEntry]', host: { class: 'ds-item-group__entry' } })
export class DsItemEntry {}

/** Figma "Item Separator": a line between rows — `<li dsItemSeparator>` in an ItemGroup, `<div dsItemSeparator>` elsewhere. */
@Directive({
  selector: 'li[dsItemSeparator], div[dsItemSeparator]',
  host: { '[class]': 'listed ? "ds-item-group__separator" : "ds-item-separator"', '[attr.aria-hidden]': 'listed ? "true" : null', '[attr.role]': 'listed ? null : "none"' },
})
export class DsItemSeparator {
  protected readonly listed = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.localName === 'li';
}
