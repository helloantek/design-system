import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, booleanAttribute, contentChild, input, numberAttribute } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-card*); these components render ds-react's Card markup.

/** Figma "Size": 20 px (default) or 16 px around the parts. */
export type CardSize = 'default' | 'sm';

/**
 * Figma "Card": a surface (16 px radius, outside border, Surface/Card) for related content and actions, on the element
 * that suits it (`div`, or `article` / `section` / `li` when the card stands on its own):
 *
 *     <article dsCard>
 *       <div dsCardMedia><img src="…" alt="…" /></div>
 *       <div dsCardHeader title="Card title" description="Card description"><button dsButton dsCardAction …>Action</button></div>
 *       <div dsCardContent>…</div>
 *       <div dsCardFooter><button dsButton>Save</button></div>
 *     </article>
 *
 * Every part is optional.
 */
@Directive({
  selector: '[dsCard]',
  host: { class: 'ds-card', '[class.ds-card--sm]': "size() === 'sm'", '[attr.size]': 'null' },
})
export class DsCard {
  readonly size = input<CardSize>('default');
}

/** Figma "Media": a picture (`<img>` with `alt`, `<video>` or `<svg>`) over the card's full width, above the header. */
@Directive({
  selector: 'div[dsCardMedia]',
  host: { class: 'ds-card__media', '[style.--card-media-ratio]': 'ratio() ?? null', '[attr.ratio]': 'null' },
})
export class DsCardMedia {
  /** Width ÷ height (Figma: 16 / 9). */
  readonly ratio = input<number | undefined, unknown>(undefined, { transform: (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v)) });
}

/** A leading icon or picture in a CardHeader, e.g. a file icon. */
@Directive({ selector: '[dsCardIcon]' })
export class DsCardIcon {}

/** Figma "action" in a CardHeader: buttons (or anything) at the end of the header. */
@Directive({ selector: '[dsCardAction]' })
export class DsCardAction {}

/** Figma "Title" richer than text, e.g. a styled label: projected into the title element. */
@Directive({ selector: '[dsCardTitle]' })
export class DsCardTitle {}

/**
 * Figma "header" slot: `title` (16/24 medium, an `h3` unless `titleAs` says otherwise), `description` (14/20 muted),
 * an icon marked `dsCardIcon` and actions marked `dsCardAction`; other content goes under the description.
 */
@Component({
  selector: 'div[dsCardHeader]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-card__header', '[attr.title]': 'null', '[attr.titleAs]': 'null', '[attr.description]': 'null' },
  template: `
    @if (icon()) {
      <span class="ds-card__icon"><ng-content select="[dsCardIcon]" /></span>
    }
    <div class="ds-card__heading">
      <ng-template #titleText>{{ title() }}<ng-content select="[dsCardTitle]" /></ng-template>
      @switch (titleAs()) {
        @case ('h2') { <h2 class="ds-card__title"><ng-container [ngTemplateOutlet]="titleText" /></h2> }
        @case ('h4') { <h4 class="ds-card__title"><ng-container [ngTemplateOutlet]="titleText" /></h4> }
        @case ('h5') { <h5 class="ds-card__title"><ng-container [ngTemplateOutlet]="titleText" /></h5> }
        @case ('h6') { <h6 class="ds-card__title"><ng-container [ngTemplateOutlet]="titleText" /></h6> }
        @case ('p') { <p class="ds-card__title"><ng-container [ngTemplateOutlet]="titleText" /></p> }
        @case ('div') { <div class="ds-card__title"><ng-container [ngTemplateOutlet]="titleText" /></div> }
        @default { <h3 class="ds-card__title"><ng-container [ngTemplateOutlet]="titleText" /></h3> }
      }
      @if (description() !== undefined) {
        <p class="ds-card__description">{{ description() }}</p>
      }
      <ng-content />
    </div>
    @if (action()) {
      <div class="ds-card__action"><ng-content select="[dsCardAction]" /></div>
    }
  `,
  imports: [NgTemplateOutlet],
})
export class DsCardHeader {
  /** Figma "Title" (or project `[dsCardTitle]` for richer content). */
  readonly title = input<string>('');
  /** The title's element; `h3` by default, so set it to fit the page's headings. */
  readonly titleAs = input<'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'div'>('h3');
  /** Figma "Description". */
  readonly description = input<string>();
  protected readonly icon = contentChild(DsCardIcon);
  protected readonly action = contentChild(DsCardAction);
}

/** Figma "content" slot: anything, along the card's sides. */
@Directive({ selector: 'div[dsCardContent]', host: { class: 'ds-card__content' } })
export class DsCardContent {}

/** Figma "footer" slot: actions, 8 px apart. */
@Directive({
  selector: 'div[dsCardFooter]',
  host: {
    class: 'ds-card__footer',
    '[class.ds-card__footer--start]': "justify() === 'start'",
    '[class.ds-card__footer--between]': "justify() === 'between'",
    '[class.ds-card__footer--muted]': 'muted()',
    '[attr.justify]': 'null',
    '[attr.muted]': 'null',
  },
})
export class DsCardFooter {
  /** Where the footer's items go: `end` (default, Figma), `start` or `between` (spread to both ends). */
  readonly justify = input<'end' | 'start' | 'between'>('end');
  /** The "With action" demo: the footer on a fill-1 band, e.g. for a total. */
  readonly muted = input(false, { transform: booleanAttribute });
}
