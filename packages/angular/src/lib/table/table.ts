import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, booleanAttribute, input, output } from '@angular/core';

// Styles live in @helloantek/ds-css (ds-table*); these components render ds-react's Table markup: a native <table> in a
// scroll container, with header, body and footer rows (plain <thead>, <tbody>, <tfoot>), cells aligned left or right,
// selected rows, sortable column headers and a caption.

// Figma "chevrons-up-down" (not sorted), "arrow-down" / "arrow-up" at 14 px. Literal strings: the template must be static.
const SORT_NONE = '<svg class="ds-table__sort-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.43" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.67 10 3.33 3.33L11.33 10M4.67 6 8 2.67 11.33 6" /></svg>';
const SORT_DESCENDING = '<svg class="ds-table__sort-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.43" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3.33v9.34M12.67 8 8 12.67 3.33 8" /></svg>';
const SORT_ASCENDING = '<svg class="ds-table__sort-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.43" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 12.67V3.33M3.33 8 8 3.33 12.67 8" /></svg>';

/**
 * Sort UI 2.0 "Table". The element itself takes no space (`display: contents`); it renders the scroll container and
 * the native `<table>`, into which its content (`<thead>`, `<tbody>`, `<tfoot>`) goes:
 *
 *     <ds-table variant="card" aria-label="Members">
 *       <thead><tr><th dsTableHead>Name</th><th dsTableHead align="right">Seats</th></tr></thead>
 *       <tbody><tr dsTableRow [selected]="…"><td dsTableCell>Ada</td><td dsTableCell align="right">8</td></tr></tbody>
 *     </ds-table>
 */
@Component({
  selector: 'ds-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents', '[attr.variant]': 'null', '[attr.caption]': 'null', '[attr.containerClass]': 'null', '[attr.aria-label]': 'null', '[attr.aria-labelledby]': 'null' },
  template: `
    <div class="ds-table" [class.ds-table--card]="variant() === 'card'" [class]="containerClass() ?? ''">
      <table class="ds-table__table" [attr.aria-label]="ariaLabel() ?? null" [attr.aria-labelledby]="ariaLabelledby() ?? null">
        @if (caption() !== undefined) {
          <caption class="ds-table__caption">{{ caption() }}</caption>
        }
        <ng-content />
      </table>
    </div>
  `,
})
export class DsTable {
  /** `default`: Figma "Table". `card` (most demos): the header on the muted fill, the body in a bordered box. */
  readonly variant = input<'default' | 'card'>('default');
  /** Figma "caption" slot, under the table. Also names the table for assistive technology. */
  readonly caption = input<string>();
  /** Classes for the scroll container. */
  readonly containerClass = input<string>();
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | undefined>(undefined, { alias: 'aria-labelledby' });
}

/** Figma "Table Row": `selected` is State=Selected (fill-2); Hover (fill-1) comes from the pointer. */
@Directive({ selector: 'tr[dsTableRow]', host: { '[attr.data-state]': "selected() ? 'selected' : null", '[attr.selected]': 'null' } })
export class DsTableRow {
  readonly selected = input(false, { transform: booleanAttribute });
}

/** Sort direction of a column (`aria-sort`). */
export type TableSort = 'none' | 'ascending' | 'descending';

/**
 * Figma "Table Cell" Type=Head: a column header (`scope="col"` unless `scope` says otherwise). With `sort` it is a sort
 * button ("Sorting" demo); `(sortClick)` fires when it is pressed.
 */
@Component({
  selector: 'th[dsTableHead]',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.scope]': 'scope()',
    '[attr.aria-sort]': 'sort() ?? null',
    class: 'ds-table__head',
    '[class.ds-table__head--right]': "align() === 'right'",
    '[class.ds-table__head--fit]': 'fit()',
    '[attr.align]': 'null',
    '[attr.fit]': 'null',
    '[attr.sort]': 'null',
  },
  template: `
    <ng-template #content><ng-content /></ng-template>
    @switch (sort()) {
      @case ('none') { <button type="button" class="ds-table__sort" (click)="sortClick.emit()"><ng-container [ngTemplateOutlet]="content" />${SORT_NONE}</button> }
      @case ('ascending') { <button type="button" class="ds-table__sort" (click)="sortClick.emit()"><ng-container [ngTemplateOutlet]="content" />${SORT_ASCENDING}</button> }
      @case ('descending') { <button type="button" class="ds-table__sort" (click)="sortClick.emit()"><ng-container [ngTemplateOutlet]="content" />${SORT_DESCENDING}</button> }
      @default { <ng-container [ngTemplateOutlet]="content" /> }
    }
  `,
})
export class DsTableHead {
  /** Figma Align (default `left`). */
  readonly align = input<'left' | 'right'>('left');
  /** As narrow as its content with no end padding: a column of checkboxes or expand chevrons. */
  readonly fit = input(false, { transform: booleanAttribute });
  /** Makes the header a sort button with this direction. */
  readonly sort = input<TableSort>();
  readonly scope = input('col');
  /** The sort button was pressed. */
  readonly sortClick = output<void>();
}

/** Figma "Table Cell" Type=Cell (in the footer: Type=Footer). */
@Directive({
  selector: 'td[dsTableCell]',
  host: {
    class: 'ds-table__cell',
    '[class.ds-table__cell--right]': "align() === 'right'",
    '[class.ds-table__cell--fit]': 'fit()',
    '[class.ds-table__cell--wrap]': 'wrap()',
    '[attr.align]': 'null',
    '[attr.fit]': 'null',
    '[attr.wrap]': 'null',
  },
})
export class DsTableCell {
  /** Figma Align (default `left`). */
  readonly align = input<'left' | 'right'>('left');
  /** As narrow as its content with no end padding: a checkbox or an expand chevron. */
  readonly fit = input(false, { transform: booleanAttribute });
  /** Lets the text wrap (descriptions, expanded details). */
  readonly wrap = input(false, { transform: booleanAttribute });
}
