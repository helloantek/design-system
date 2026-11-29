import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, contentChild, input } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-empty*); this component renders ds-react's Empty markup.

/** Figma "Media" with an icon: a 16 px icon, drawn in a 32 px tile; decorative. */
@Directive({ selector: '[dsEmptyIcon]' })
export class DsEmptyIcon {}

/** Figma "Media" with anything else, e.g. an Avatar Group (instead of an icon). */
@Directive({ selector: '[dsEmptyMedia]' })
export class DsEmptyMedia {}

/** Figma "Buttons": actions side by side, 8 px apart. */
@Directive({ selector: '[dsEmptyAction]' })
export class DsEmptyAction {}

/** Figma "Slot": anything under the actions, e.g. a search field or a link. */
@Directive({ selector: '[dsEmptySlot]' })
export class DsEmptySlot {}

/**
 * Figma "Empty": what a view shows when it has nothing yet, with a way forward.
 *
 *     <div dsEmpty title="No deployments yet" description="Connect a repository…">
 *       <svg dsEmptyIcon …></svg>
 *       <button dsButton dsEmptyAction>Connect repository</button>
 *     </div>
 *
 * `title` (an `h3` unless `titleAs` says otherwise) and `description`; the media is an icon marked `dsEmptyIcon` or
 * anything marked `dsEmptyMedia`; actions are marked `dsEmptyAction`, and content under them `dsEmptySlot`.
 */
@Component({
  selector: 'div[dsEmpty]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ds-empty', '[attr.title]': 'null', '[attr.titleAs]': 'null', '[attr.description]': 'null' },
  template: `
    <div class="ds-empty__header">
      @if (icon()) {
        <div class="ds-empty__media ds-empty__media--icon" aria-hidden="true"><ng-content select="[dsEmptyIcon]" /></div>
      } @else if (media()) {
        <div class="ds-empty__media"><ng-content select="[dsEmptyMedia]" /></div>
      }
      <div class="ds-empty__text">
        <ng-template #titleText>{{ title() }}</ng-template>
        @switch (titleAs()) {
          @case ('h2') { <h2 class="ds-empty__title"><ng-container [ngTemplateOutlet]="titleText" /></h2> }
          @case ('h4') { <h4 class="ds-empty__title"><ng-container [ngTemplateOutlet]="titleText" /></h4> }
          @case ('p') { <p class="ds-empty__title"><ng-container [ngTemplateOutlet]="titleText" /></p> }
          @default { <h3 class="ds-empty__title"><ng-container [ngTemplateOutlet]="titleText" /></h3> }
        }
        @if (description() !== undefined) {
          <p class="ds-empty__description">{{ description() }}</p>
        }
      </div>
    </div>
    @if (action() || slot()) {
      <div class="ds-empty__content">
        @if (action()) {
          <div class="ds-empty__actions"><ng-content select="[dsEmptyAction]" /></div>
        }
        <ng-content select="[dsEmptySlot]" />
      </div>
    }
  `,
  imports: [NgTemplateOutlet],
})
export class DsEmpty {
  /** Figma "Title". */
  readonly title = input.required<string>();
  /** The title's element (default `h3`), to fit the page's heading levels. */
  readonly titleAs = input<'h2' | 'h3' | 'h4' | 'p'>('h3');
  /** Figma "Description". */
  readonly description = input<string>();
  protected readonly icon = contentChild(DsEmptyIcon);
  protected readonly media = contentChild(DsEmptyMedia);
  protected readonly action = contentChild(DsEmptyAction);
  protected readonly slot = contentChild(DsEmptySlot);
}
