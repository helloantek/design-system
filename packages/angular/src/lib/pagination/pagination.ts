import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, booleanAttribute, computed, input, model, numberAttribute } from '@angular/core';
import { paginationRange } from '@helloantek/ds-core';

// Styles live in @helloantek/ds-css (ds-pagination*, and ds-button for the items); this component renders ds-react's
// Pagination markup: a nav landmark with a list of page buttons (or links); the current page has aria-current="page";
// Previous / Next (and First / Last) are disabled at the ends.

/** Labels for other languages. */
export interface PaginationLabels {
  previous?: string;
  next?: string;
  first?: string;
  last?: string;
  /** The page item's accessible name (default "Page 3"). */
  page?: (page: number) => string;
}

type ItemKind = 'first' | 'previous' | 'previous-icon' | 'page' | 'ellipsis' | 'next' | 'next-icon' | 'last';

interface Item {
  key: string;
  kind: ItemKind;
  target: number;
  classes: string;
  label: string | null;
  current: boolean;
  disabled: boolean;
  href: string | null;
}

const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');

/**
 * Page buttons with Previous and Next: Sort UI 2.0 "Pagination" and "Pagination Ellipsis".
 *
 *     <nav dsPagination [(page)]="page" [pageCount]="12"></nav>
 *     <nav dsPagination [page]="5" [pageCount]="12" [getHref]="href" aria-label="Search results pages"></nav>
 *
 * `[(page)]` (from 1) and `pageCount`; `getHref` renders links instead of buttons; `siblingCount` and `boundaryCount`
 * pick the pages shown around the gaps (ds-core's `paginationRange`); `iconsOnly` and `showFirstLast` are the "Icons
 * only" demo; `align` puts the list at the start; `labels` names the items in another language.
 */
@Component({
  selector: 'nav[dsPagination]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  host: {
    class: 'ds-pagination',
    '[class.ds-pagination--start]': "align() === 'start'",
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.page]': 'null',
    '[attr.pageCount]': 'null',
    '[attr.siblingCount]': 'null',
    '[attr.boundaryCount]': 'null',
    '[attr.iconsOnly]': 'null',
    '[attr.showFirstLast]': 'null',
    '[attr.align]': 'null',
  },
  template: `
    <ul class="ds-pagination__list">
      @for (item of items(); track item.key) {
        <li>
          @if (item.kind === 'ellipsis') {
            <span class="ds-pagination__ellipsis" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.154" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="8" cy="8" r=".67" /><circle cx="12.67" cy="8" r=".67" /><circle cx="3.33" cy="8" r=".67" />
              </svg>
            </span>
          } @else if (getHref()) {
            <a
              [class]="item.classes"
              [attr.aria-label]="item.label"
              [attr.aria-current]="item.current ? 'page' : null"
              [attr.href]="item.href"
              [attr.aria-disabled]="item.disabled || null"
              [attr.role]="item.disabled ? 'link' : null"
              (click)="go($event, item)"
              ><ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: item }"
            /></a>
          } @else {
            <button
              type="button"
              [class]="item.classes"
              [attr.aria-label]="item.label"
              [attr.aria-current]="item.current ? 'page' : null"
              [disabled]="item.disabled"
              (click)="go($event, item)"
            >
              <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: item }" />
            </button>
          }
        </li>
      }
    </ul>
    <ng-template #content let-item>
      @switch (item.kind) {
        @case ('page') {
          <span class="ds-button__label">{{ item.target }}</span>
        }
        @case ('previous') {
          <ng-container [ngTemplateOutlet]="previousIcon" /><span class="ds-button__label">{{ text().previous }}</span>
        }
        @case ('next') {
          <span class="ds-button__label">{{ text().next }}</span><ng-container [ngTemplateOutlet]="nextIcon" />
        }
        @case ('previous-icon') {
          <ng-container [ngTemplateOutlet]="previousIcon" />
        }
        @case ('next-icon') {
          <ng-container [ngTemplateOutlet]="nextIcon" />
        }
        @case ('first') {
          <span class="ds-button__icon" aria-hidden="true"
            ><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7.33 11.33-3.33-3.33 3.33-3.33M12 11.33 8.67 8 12 4.67" /></svg
          ></span>
        }
        @case ('last') {
          <span class="ds-button__icon" aria-hidden="true"
            ><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 11.33 3.33-3.33L4 4.67m4.67 6.66L12 8 8.67 4.67" /></svg
          ></span>
        }
      }
    </ng-template>
    <ng-template #previousIcon>
      <span class="ds-button__icon" aria-hidden="true"
        ><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 12-4-4 4-4" /></svg
      ></span>
    </ng-template>
    <ng-template #nextIcon>
      <span class="ds-button__icon" aria-hidden="true"
        ><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 12 4-4-4-4" /></svg
      ></span>
    </ng-template>
  `,
})
export class DsPagination {
  /** The current page, from 1; two-way with `[(page)]`. */
  readonly page = model(1);
  readonly pageCount = input.required<number, unknown>({ transform: numberAttribute });
  /** Renders the items as links to these URLs (otherwise buttons). */
  readonly getHref = input<(page: number) => string>();
  /** Pages shown on each side of the current one (default 1). */
  readonly siblingCount = input(1, { transform: numberAttribute });
  /** Pages always shown at each end (default 1). */
  readonly boundaryCount = input(1, { transform: numberAttribute });
  /** "Icons only" demo: Previous and Next as icon buttons, with First and Last. */
  readonly iconsOnly = input(false, { transform: booleanAttribute });
  /** First and Last buttons (default: with `iconsOnly`). */
  readonly showFirstLast = input<boolean | undefined, unknown>(undefined, { transform: (v: unknown) => (v === undefined ? undefined : booleanAttribute(v)) });
  /** The list sits in the middle (default) or at the start. */
  readonly align = input<'center' | 'start'>('center');
  readonly labels = input<PaginationLabels>({});
  /** Names the landmark (default "Pagination"). */
  readonly ariaLabel = input('Pagination', { alias: 'aria-label' });

  protected readonly text = computed(() => ({ previous: 'Previous', next: 'Next', first: 'First', last: 'Last', page: (p: number) => `Page ${p}`, ...this.labels() }));

  protected readonly items = computed<Item[]>(() => {
    const count = this.pageCount();
    const current = Math.min(Math.max(1, this.page()), Math.max(1, count));
    const text = this.text();
    const href = this.getHref();
    const icons = this.iconsOnly();
    const firstLast = this.showFirstLast() ?? icons;
    const atStart = current <= 1;
    const atEnd = current >= count;
    const item = (key: string, kind: ItemKind, target: number, opts: { label?: string; disabled?: boolean; current?: boolean; iconOnly?: boolean; className?: string }): Item => ({
      key,
      kind,
      target,
      classes: cx('ds-button', opts.current ? 'ds-button--outline' : 'ds-button--ghost', 'ds-button--size-default', opts.iconOnly && 'ds-button--icon-only', opts.className),
      label: opts.label ?? null,
      current: !!opts.current,
      disabled: !!opts.disabled,
      href: href && !opts.disabled ? href(target) : null,
    });
    const out: Item[] = [];
    if (firstLast) out.push(item('first', 'first', 1, { label: text.first, disabled: atStart, iconOnly: true }));
    out.push(icons ? item('previous', 'previous-icon', current - 1, { label: text.previous, disabled: atStart, iconOnly: true }) : item('previous', 'previous', current - 1, { className: 'ds-pagination__edge', disabled: atStart }));
    paginationRange(current, count, this.siblingCount(), this.boundaryCount()).forEach((p, i) =>
      out.push(p === 'ellipsis' ? item(`ellipsis-${i}`, 'ellipsis', 0, {}) : item(`page-${p}`, 'page', p, { className: 'ds-pagination__page', label: text.page(p), current: p === current })),
    );
    out.push(icons ? item('next', 'next-icon', current + 1, { label: text.next, disabled: atEnd, iconOnly: true }) : item('next', 'next', current + 1, { className: 'ds-pagination__edge', disabled: atEnd }));
    if (firstLast) out.push(item('last', 'last', count, { label: text.last, disabled: atEnd, iconOnly: true }));
    return out;
  });

  protected go(event: MouseEvent, item: Item) {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    this.page.set(item.target);
  }
}
