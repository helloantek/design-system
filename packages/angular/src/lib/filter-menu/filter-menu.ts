import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { filterChips, filterCount, filterRowKey, filterRows, toggleFilter, type FilterRow } from '@helloantek/ds-core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riArrowDownLine, riArrowDownSLine, riArrowRightSLine, riArrowUpLine, riCornerDownLeftLine, riFilterLineLead } from '../internal/remix';
import { DsKbd } from '../kbd/kbd';
import { DsPopover, DsPopoverTrigger } from '../popover/popover';
import { DsLeadingIcon } from '../slots/slots';

// Styles live in @helloantek/ds-css (classes ds-filter-menu*); this component renders ds-react's FilterMenu markup and
// behaviour. What is on, the chips and the rows the keys walk come from ds-core (filters.ts).

export interface FilterMenuOption {
  value: string;
  label: string;
  /** The chip's text when the label alone is unclear: "Deal: $5k–20k". */
  chip?: string;
}

export interface FilterMenuGroup {
  id: string;
  label: string;
  options: FilterMenuOption[];
}

/** The filters that are on, per group id. */
export type FilterMenuValue = Record<string, string[]>;

export interface FilterMenuLabels {
  filters: string;
  clearAll: string;
  empty: string;
  on: (count: number) => string;
  options: (count: number) => string;
  remove: (label: string) => string;
  up: string;
  down: string;
  enter: string;
  move: string;
  select: string;
}

const LABELS: FilterMenuLabels = {
  filters: 'Filters',
  clearAll: 'Clear all',
  empty: 'Nothing filtered – every item is shown.',
  on: (count) => `${count} ${count === 1 ? 'filter' : 'filters'}`,
  options: (count) => `${count} options`,
  remove: (label) => `Remove ${label}`,
  up: 'Up',
  down: 'Down',
  enter: 'Enter',
  move: 'to move',
  select: 'to select',
};

/** `stage` → `g:stage`, `stage:qualified` → `o:stage:qualified`. */
const rowKeyOf = (active: string) => (active.includes(':') ? `o:${active}` : `g:${active}`);

/**
 * Figma pattern "Filter Menu" (`<ds-filter-menu>`, which takes no space of its own): filters for a list, table or
 * board, grouped in a card under an Outline "Filters" button that counts them. Every active filter is a chip on top
 * with its own ×, Clear all drops them, each group opens to its options with checkboxes (one at a time) and says how
 * many of its filters are on. The groups are a tree: Up and Down move, Right and Left open and close a group, Enter or
 * Space opens a group or switches an option.
 *
 *     <ds-filter-menu [groups]="groups" [(value)]="filters" [(openGroup)]="group" />
 *
 * @deprecated Replaced by the Filter Bar pattern (`<section dsFilterBar>`) and Filter Chip; removed in the next major.
 */
@Component({
  selector: 'ds-filter-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsButton, DsKbd, DsLeadingIcon, DsPopover, DsPopoverTrigger],
  host: {
    style: 'display: contents',
    '[attr.groups]': 'null',
    '[attr.value]': 'null',
    '[attr.openGroup]': 'null',
    '[attr.open]': 'null',
    '[attr.active]': 'null',
    '[attr.align]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <div dsPopover [aria-label]="t().filters" [align]="align()" width="380px" panelClass="ds-filter-menu" [open]="open()" (openChange)="open.set($event)">
      <button type="button" dsButton dsPopoverTrigger variant="outline" size="sm" [badge]="total() > 0 ? total() : undefined">${riFilterLineLead}{{ t().filters }}</button>
      <div class="ds-filter-menu__header">
        <div class="ds-filter-menu__top">
          <h2 class="ds-filter-menu__title" [id]="titleId">{{ t().filters }}</h2>
          <button type="button" dsButton variant="ghost" size="xs" [disabled]="total() === 0" (click)="value.set({})">{{ t().clearAll }}</button>
        </div>
        @if (chips().length) {
          <div class="ds-filter-menu__chips">
            @for (chip of chips(); track chip.group + ':' + chip.option) {
              <span dsBadge variant="tint" color="neutral" class="ds-filter-menu__chip" removable [removeLabel]="t().remove(chip.label)" (remove)="toggle(chip.group, chip.option)">{{ chip.label }}</span>
            }
          </div>
        } @else {
          <p class="ds-filter-menu__empty">{{ t().empty }}</p>
        }
      </div>
      <div class="ds-filter-menu__separator" aria-hidden="true"></div>
      <div
        class="ds-filter-menu__groups"
        role="tree"
        tabindex="0"
        [attr.aria-labelledby]="titleId"
        [attr.aria-activedescendant]="current() !== null ? rowId(current()!) : null"
        (keydown)="onKeyDown($event)"
        (mouseleave)="active.set(null)"
      >
        @for (group of groups(); track group.id) {
          <div
            [id]="rowId('g:' + group.id)"
            class="ds-filter-menu__group"
            role="treeitem"
            [attr.aria-expanded]="openGroup() === group.id"
            aria-level="1"
            [attr.aria-label]="groupLabel(group)"
          >
            <div class="ds-filter-menu__row ds-filter-menu__head" [attr.data-highlighted]="current() === 'g:' + group.id ? 'true' : null" (mousemove)="point('g:' + group.id)" (click)="activateGroup(group.id)">
              <span class="ds-filter-menu__chevron" aria-hidden="true">
                @if (openGroup() === group.id) {
                  ${riArrowDownSLine}
                } @else {
                  ${riArrowRightSLine}
                }
              </span>
              <span class="ds-filter-menu__label">{{ group.label }}</span>
              <span class="ds-filter-menu__total">{{ group.options.length }}</span>
              <span class="ds-filter-menu__spacer"></span>
              @if (countOf(group.id) > 0) {
                <span class="ds-filter-menu__on">{{ t().on(countOf(group.id)) }}</span>
              }
            </div>
            @if (openGroup() === group.id) {
              <div role="group">
                @for (option of group.options; track option.value) {
                  <div
                    [id]="rowId('o:' + group.id + ':' + option.value)"
                    class="ds-filter-menu__row ds-filter-menu__option"
                    role="treeitem"
                    aria-level="2"
                    [attr.aria-checked]="isOn(group.id, option.value)"
                    [attr.data-highlighted]="current() === 'o:' + group.id + ':' + option.value ? 'true' : null"
                    (mousemove)="point('o:' + group.id + ':' + option.value)"
                    (click)="activateOption(group.id, option.value)"
                  >
                    <span class="ds-checkbox" aria-hidden="true">
                      <input class="ds-checkbox__input" type="checkbox" [checked]="isOn(group.id, option.value)" readonly tabindex="-1" inert />
                      <svg class="ds-checkbox__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.14" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                    </span>
                    <span class="ds-filter-menu__label">{{ option.label }}</span>
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>
      <div class="ds-filter-menu__separator" aria-hidden="true"></div>
      <div class="ds-filter-menu__footer" aria-hidden="true">
        <kbd dsKbd size="sm" [label]="t().up">${riArrowUpLine}</kbd>
        <kbd dsKbd size="sm" [label]="t().down">${riArrowDownLine}</kbd>
        <span>{{ t().move }}</span>
        <span class="ds-filter-menu__spacer"></span>
        <kbd dsKbd size="sm" [label]="t().enter">${riCornerDownLeftLine}</kbd>
        <span>{{ t().select }}</span>
      </div>
    </div>
  `,
})
export class DsFilterMenu {
  readonly groups = input.required<FilterMenuGroup[]>();
  /** The filters that are on, two-way with `[(value)]`. */
  readonly value = model<FilterMenuValue>({});
  /** The open group (one at a time), two-way with `[(openGroup)]`; `null` for none. */
  readonly openGroup = model<string | null>(null);
  /** The card, two-way with `[(open)]`. */
  readonly open = model(false);
  /** The row the keys start from (a group id, or `group:option`). */
  readonly active = model<string | null>(null);
  /** Where the card lines up with the button. Default `start`. */
  readonly align = input<'start' | 'center' | 'end'>('start');
  readonly labels = input<Partial<FilterMenuLabels>>({});

  protected readonly t = computed<FilterMenuLabels>(() => ({ ...LABELS, ...this.labels() }));
  private readonly id = uniqueId('ds-filter-menu');
  protected readonly titleId = `${this.id}-title`;
  protected readonly total = computed(() => filterCount(this.value()));
  protected readonly chips = computed(() => filterChips(this.groups(), this.value()));
  private readonly rows = computed(() => filterRows(this.groups(), this.openGroup()));
  private readonly keys = computed(() => this.rows().map(filterRowKey));
  /** The highlighted row's key, if it is shown. */
  protected readonly current = computed(() => {
    const active = this.active();
    if (active === null) return null;
    const key = active.startsWith('g:') || active.startsWith('o:') ? active : rowKeyOf(active);
    return this.keys().includes(key) ? key : null;
  });

  protected rowId(key: string) {
    return `${this.id}-${key.replace(/[^\w-]/g, '_')}`;
  }

  protected countOf(group: string) {
    return filterCount(this.value(), group);
  }

  protected isOn(group: string, option: string) {
    return this.value()[group]?.includes(option) ?? false;
  }

  protected groupLabel(group: FilterMenuGroup) {
    const t = this.t();
    const on = this.countOf(group.id);
    return [group.label, t.options(group.options.length), on ? t.on(on) : null].filter(Boolean).join(', ');
  }

  protected toggle(group: string, option: string) {
    this.value.set(toggleFilter(this.value(), group, option));
  }

  protected point(key: string) {
    if (this.current() !== key) this.active.set(key);
  }

  protected activateGroup(group: string) {
    this.active.set(`g:${group}`);
    this.openGroup.set(this.openGroup() === group ? null : group);
  }

  protected activateOption(group: string, option: string) {
    this.active.set(`o:${group}:${option}`);
    this.toggle(group, option);
  }

  private activate(row: FilterRow) {
    if (row.kind === 'group') this.activateGroup(row.group);
    else this.activateOption(row.group, row.option);
  }

  protected onKeyDown(event: KeyboardEvent) {
    const keys = this.keys();
    const rows = this.rows();
    const current = this.current();
    const at = current === null ? -1 : keys.indexOf(current);
    const row = at >= 0 ? rows[at] : null;
    const move = (to: number) => {
      event.preventDefault();
      const next = keys[Math.max(0, Math.min(keys.length - 1, to))];
      this.active.set(next);
      document.getElementById(this.rowId(next))?.scrollIntoView?.({ block: 'nearest' });
    };
    if (event.key === 'ArrowDown') move(at + 1);
    else if (event.key === 'ArrowUp') move(at < 0 ? 0 : at - 1);
    else if (event.key === 'Home') move(0);
    else if (event.key === 'End') move(keys.length - 1);
    else if (event.key === 'ArrowRight' && row?.kind === 'group' && this.openGroup() !== row.group) {
      event.preventDefault();
      this.openGroup.set(row.group);
    } else if (event.key === 'ArrowLeft' && row) {
      event.preventDefault();
      if (row.kind === 'option') this.active.set(`g:${row.group}`);
      else if (this.openGroup() === row.group) this.openGroup.set(null);
    } else if ((event.key === 'Enter' || event.key === ' ') && row) {
      event.preventDefault();
      this.activate(row);
    }
  }
}
