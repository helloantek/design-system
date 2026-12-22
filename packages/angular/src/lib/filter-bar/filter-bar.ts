import { ChangeDetectionStrategy, Component, afterNextRender, booleanAttribute, computed, effect, input, model, output, signal } from '@angular/core';
import {
  clearFilterField,
  filterFieldChips,
  filterFieldCount,
  matchFilterLabels,
  sameFilters,
  toggleFilter,
  type FilterFieldChip,
  type FilterOperator,
} from '@helloantek/ds-core';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riAddLineIcon, riAddLineLead, riArrowDownLine, riArrowDownSLine, riArrowRightSLine, riArrowUpLine, riCloseLineHidden, riCornerDownLeftLine, riSearchLine } from '../internal/remix';
import { DsKbd } from '../kbd/kbd';
import { DsPopover, DsPopoverTrigger } from '../popover/popover';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsTabs, DsTabsList, DsTabsTrigger } from '../tabs/tabs';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';

// Styles live in @helloantek/ds-css (classes ds-filter-bar*, ds-filter-chip*); this component renders ds-react's
// FilterBar markup and behaviour. The chips, the count on Clear all, what a search keeps and whether a view changed
// come from ds-core (filters.ts).

export interface FilterBarOption {
  value: string;
  label: string;
}

export interface FilterBarField {
  id: string;
  label: string;
  options: FilterBarOption[];
  /** Keep the field's chip in the bar while it has no value (an option for lists where it must always show). */
  pinned?: boolean;
  /** The search in its values ("Search stages"); default `labels.search`. */
  search?: string;
}

/** The filters that are on: the values each field keeps. */
export type FilterBarValue = Record<string, string[]>;

/** A saved view: a tab that loads its filters. */
export interface FilterBarView {
  id: string;
  label: string;
  value?: FilterBarValue;
  /** The view's fields with the operator "is not". */
  exclude?: string[];
}

/** What `(saveView)` gives: the view and the filters to keep in it. */
export interface FilterBarSave {
  view: string;
  value: FilterBarValue;
  exclude: string[];
}

export interface FilterBarLabels {
  filters: string;
  views: string;
  search: string;
  addFilter: string;
  addView: string;
  cancel: string;
  saveView: string;
  clearAll: string;
  is: string;
  isNot: string;
  operator: string;
  filterBy: string;
  inUse: string;
  noMatch: string;
  remove: (field: string) => string;
  emptyTitle: string;
  emptyText: (count: number) => string;
  clearFilters: string;
  up: string;
  down: string;
  enter: string;
  move: string;
  select: string;
}

const LABELS: FilterBarLabels = {
  filters: 'Filters',
  views: 'Views',
  search: 'Search',
  addFilter: 'Add filter',
  addView: 'Add view',
  cancel: 'Cancel',
  saveView: 'Save view',
  clearAll: 'Clear all',
  is: 'is',
  isNot: 'is not',
  operator: 'Operator',
  filterBy: 'Filter by…',
  inUse: 'in use',
  noMatch: 'No matches',
  remove: (field) => `Remove ${field}`,
  emptyTitle: 'Nothing matches these filters',
  emptyText: (count) => `${count} ${count === 1 ? 'filter hides' : 'filters hide'} every item. Remove one, or clear them all.`,
  clearFilters: 'Clear all filters',
  up: 'Up',
  down: 'Down',
  enter: 'Enter',
  move: 'to move',
  select: 'to select',
};

const safe = (s: string) => s.replace(/[^\w-]/g, '_');

/**
 * Figma pattern "Filter Bar" (`<section dsFilterBar>`): filters for a list or table, in a bar above it. Saved
 * `[views]` are tabs (`[(view)]`); a view loads its filters, and when they no longer match, Cancel and Save view
 * (`saveViews`, `(saveView)`) appear. The search (`[(query)]`) sits in the same bar. Every field that is filtered
 * (`[(value)]`) is a Filter Chip that opens its values (`[(openField)]`): is / is not (`[(exclude)]`), a search and
 * checkboxes, applied at once; its × removes it. Add filter (`[(adding)]`) lists the fields and opens the picked one's
 * values. Clear all shows how many fields are on. `empty` says when nothing matches, with a way out. The content is
 * the list the filters apply to. In a panel the focus stays in its search: Up and Down move, Enter ticks an option
 * or picks a field, Escape closes.
 *
 *     <section dsFilterBar aria-label="Deals" [fields]="fields" [views]="views" [(value)]="filters" [result]="'3 of 148'">
 *       <ds-table>…</ds-table>
 *     </section>
 */
@Component({
  selector: 'section[dsFilterBar]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsIcon, DsKbd, DsLeadingIcon, DsPopover, DsPopoverTrigger, DsTabs, DsTabsList, DsTabsTrigger, DsToggle, DsToggleGroup],
  host: {
    class: 'ds-filter-bar',
    '[attr.fields]': 'null',
    '[attr.value]': 'null',
    '[attr.exclude]': 'null',
    '[attr.query]': 'null',
    '[attr.views]': 'null',
    '[attr.view]': 'null',
    '[attr.openField]': 'null',
    '[attr.adding]': 'null',
    '[attr.active]': 'null',
    '[attr.result]': 'null',
    '[attr.empty]': 'null',
    '[attr.saveViews]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    @if (views(); as views) {
      <div class="ds-filter-bar__toolbar">
        <div dsTabs class="ds-filter-bar__views" [value]="tabsValue()" (valueChange)="selectView($event)">
          <div dsTabsList [aria-label]="t().views">
            @for (v of views; track v.id) {
              <button dsTabsTrigger [value]="v.id">{{ v.label }}</button>
            }
          </div>
        </div>
        @if (saveViews()) {
          <button type="button" dsButton variant="ghost" size="sm" [attr.aria-label]="t().addView" (click)="addView.emit()">${riAddLineIcon}</button>
        }
        <span class="ds-filter-bar__spacer"></span>
        @if (dirty()) {
          <button type="button" dsButton variant="ghost" size="sm" (click)="selectView(view())">{{ t().cancel }}</button>
          @if (saveViews()) {
            <button type="button" dsButton variant="outline" size="sm" (click)="saveView.emit({ view: view(), value: value(), exclude: exclude() })">{{ t().saveView }}</button>
          }
        }
      </div>
      <div class="ds-filter-bar__separator" aria-hidden="true"></div>
    }
    <div class="ds-filter-bar__bar" role="group" [attr.aria-label]="t().filters">
      <div class="ds-field ds-field--default ds-filter-bar__search">
        <div class="ds-input ds-input--default" (mousedown)="focusInput($event)">
          <div class="ds-input__control">
            <div class="ds-input__main">
              <span class="ds-input__icon" aria-hidden="true">${riSearchLine}</span>
              <input
                type="search"
                [id]="id + '-search'"
                class="ds-input__native"
                [attr.placeholder]="t().search"
                [attr.aria-label]="t().search"
                [value]="query()"
                (input)="query.set($any($event.target).value)"
              />
            </div>
          </div>
        </div>
      </div>
      @for (chip of chips(); track chip.field) {
        <div dsPopover align="start" width="260px" panelClass="ds-filter-bar__panel" [aria-label]="chip.label" [open]="openField() === chip.field" (openChange)="chipOpen(chip.field, $event)">
          <ng-container ngProjectAs="[dsPopoverTrigger]"><span [class]="chipClass(chip)">
            <button type="button" dsPopoverTrigger class="ds-filter-chip__button">
              <span class="ds-filter-chip__field">{{ chip.empty && chip.field !== openField() ? chip.label : chip.label + ' ' + opLabel(chip.operator) }}</span>
              @if (chip.empty && chip.field !== openField()) {
                <span class="ds-filter-chip__chevron" aria-hidden="true">${riArrowDownSLine}</span>
              } @else {
                <span class="ds-filter-chip__values">{{ chip.values.join(', ') }}</span>
              }
            </button>
            @if (!chip.empty) {
              <button type="button" class="ds-filter-chip__remove" [attr.aria-label]="t().remove(chip.label)" (click)="removeField(chip.field)">${riCloseLineHidden}</button>
            }
          </span></ng-container>
          <div class="ds-filter-bar__head">
            <h2 class="ds-filter-bar__title" [id]="id + '-title-' + safe(chip.field)">{{ fieldOf(chip.field).label }}</h2>
            <div dsToggleGroup type="single" size="sm" [allowEmpty]="false" [aria-label]="t().operator" [value]="chip.operator" (valueChange)="setOperator(chip, $event)">
              <button dsToggle value="is">{{ t().is }}</button>
              <button dsToggle value="is not">{{ t().isNot }}</button>
            </div>
          </div>
          <div class="ds-filter-bar__find">
            <div class="ds-field ds-field--default">
              <div class="ds-input ds-input--default" (mousedown)="focusInput($event)">
                <div class="ds-input__control">
                  <div class="ds-input__main">
                    <span class="ds-input__icon" aria-hidden="true">${riSearchLine}</span>
                    <input
                      type="search"
                      [id]="id + '-find-' + safe(chip.field)"
                      class="ds-input__native"
                      [attr.placeholder]="fieldOf(chip.field).search ?? t().search"
                      [attr.aria-label]="fieldOf(chip.field).search ?? t().search"
                      role="combobox"
                      aria-expanded="true"
                      [attr.aria-controls]="id + '-list-' + safe(chip.field)"
                      aria-autocomplete="list"
                      [attr.aria-activedescendant]="optionActive(chip.field)"
                      [value]="openField() === chip.field ? find() : ''"
                      (input)="search($any($event.target).value)"
                      (keydown)="optionKeys($event, chip.field)"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div
            class="ds-filter-bar__list"
            role="listbox"
            [id]="id + '-list-' + safe(chip.field)"
            aria-multiselectable="true"
            [attr.aria-labelledby]="id + '-title-' + safe(chip.field)"
            (mouseleave)="active.set(null)"
          >
            @for (option of optionsOf(chip.field); track option.value) {
              <div
                [id]="id + '-row-' + safe(chip.field + ':' + option.value)"
                class="ds-filter-bar__row ds-filter-bar__option"
                role="option"
                [attr.aria-selected]="isOn(chip.field, option.value)"
                [attr.data-highlighted]="activeKey(chip.field) === chip.field + ':' + option.value ? 'true' : null"
                (mousemove)="point(chip.field + ':' + option.value, activeKey(chip.field))"
                (mousedown)="$event.preventDefault()"
                (click)="toggle(chip.field, option.value)"
              >
                <span class="ds-checkbox" aria-hidden="true">
                  <input class="ds-checkbox__input" type="checkbox" [checked]="isOn(chip.field, option.value)" readonly tabindex="-1" inert />
                  <svg class="ds-checkbox__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.14" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
                </span>
                <span class="ds-filter-bar__label">{{ option.label }}</span>
              </div>
            } @empty {
              <div class="ds-filter-bar__nothing">{{ t().noMatch }}</div>
            }
          </div>
          <div class="ds-filter-bar__separator" aria-hidden="true"></div>
          <div class="ds-filter-bar__footer" aria-hidden="true">
            <kbd dsKbd size="sm" [label]="t().up">${riArrowUpLine}</kbd>
            <kbd dsKbd size="sm" [label]="t().down">${riArrowDownLine}</kbd>
            <span>{{ t().move }}</span>
            <span class="ds-filter-bar__spacer"></span>
            <kbd dsKbd size="sm" [label]="t().enter">${riCornerDownLeftLine}</kbd>
            <span>{{ t().select }}</span>
          </div>
        </div>
      }
      <div dsPopover align="start" width="240px" panelClass="ds-filter-bar__panel ds-filter-bar__panel--fields" [aria-label]="t().addFilter" [open]="adding()" (openChange)="setAdding($event)">
        <button type="button" dsButton dsPopoverTrigger variant="ghost" size="sm">${riAddLineLead}{{ t().addFilter }}</button>
        <div class="ds-filter-bar__find">
          <div class="ds-field ds-field--default">
            <div class="ds-input ds-input--default" (mousedown)="focusInput($event)">
              <div class="ds-input__control">
                <div class="ds-input__main">
                  <span class="ds-input__icon" aria-hidden="true">${riSearchLine}</span>
                  <input
                    type="search"
                    [id]="id + '-filter-by'"
                    class="ds-input__native"
                    [attr.placeholder]="t().filterBy"
                    [attr.aria-label]="t().filterBy"
                    role="combobox"
                    aria-expanded="true"
                    [attr.aria-controls]="id + '-fields'"
                    aria-autocomplete="list"
                    [attr.aria-activedescendant]="fieldActive()"
                    [value]="adding() ? find() : ''"
                    (input)="search($any($event.target).value)"
                    (keydown)="fieldKeys($event)"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="ds-filter-bar__list" role="listbox" [id]="id + '-fields'" [attr.aria-label]="t().addFilter" (mouseleave)="active.set(null)">
          @for (field of pickable(); track field.id) {
            <div
              [id]="id + '-row-' + safe(field.id)"
              class="ds-filter-bar__row ds-filter-bar__field"
              role="option"
              aria-selected="false"
              [attr.data-highlighted]="active() === field.id ? 'true' : null"
              (mousemove)="point(field.id, active())"
              (mousedown)="$event.preventDefault()"
              (click)="pick(field.id)"
            >
              <span class="ds-filter-bar__label">{{ field.label }}</span>
              <span class="ds-filter-bar__spacer"></span>
              @if (inUse().has(field.id)) {
                <span class="ds-filter-bar__in-use">{{ t().inUse }}</span>
              }
              <span class="ds-filter-bar__chevron" aria-hidden="true">${riArrowRightSLine}</span>
            </div>
          } @empty {
            <div class="ds-filter-bar__nothing">{{ t().noMatch }}</div>
          }
        </div>
      </div>
      <span class="ds-filter-bar__spacer"></span>
      @if (result() !== undefined) {
        <span class="ds-filter-bar__result" role="status">{{ result() }}</span>
      }
      @if (count() > 0) {
        <button type="button" dsButton variant="ghost" size="sm" [badge]="count()" (click)="clearAll()">{{ t().clearAll }}</button>
      }
    </div>
    <div class="ds-filter-bar__separator" aria-hidden="true"></div>
    <div class="ds-filter-bar__content">
      <ng-content />
      @if (empty()) {
        <div class="ds-filter-bar__empty">
          <p class="ds-filter-bar__empty-title">{{ t().emptyTitle }}</p>
          <p class="ds-filter-bar__empty-text">{{ t().emptyText(count()) }}</p>
          <button type="button" dsButton variant="outline" size="sm" (click)="clearAll()">{{ t().clearFilters }}</button>
        </div>
      }
    </div>
  `,
})
export class DsFilterBar {
  readonly fields = input.required<FilterBarField[]>();
  /** The filters that are on, two-way with `[(value)]`. */
  readonly value = model<FilterBarValue>({});
  /** The fields with the operator "is not", two-way with `[(exclude)]`. */
  readonly exclude = model<string[]>([]);
  /** The search text, two-way with `[(query)]`. */
  readonly query = model('');
  /** Saved views, as tabs above the filters. */
  readonly views = input<FilterBarView[]>();
  /** The selected view, two-way with `[(view)]` (default: the first). */
  readonly view = model('');
  /** The field whose values show, two-way with `[(openField)]`; `null` for none. */
  readonly openField = model<string | null>(null);
  /** Add filter's list of fields, two-way with `[(adding)]`. */
  readonly adding = model(false);
  /** The row the keys start from in the open panel (an option value, or a field id in Add filter). */
  readonly active = model<string | null>(null);
  /** The result count after the filters ("3 of 148"). */
  readonly result = input<string>();
  /** Nothing matches: a line under the list says so, with Clear all filters. */
  readonly empty = input(false, { transform: booleanAttribute });
  /** Shows Add view and Save view (`(addView)`, `(saveView)`). */
  readonly saveViews = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<FilterBarLabels>>({});
  /** Add view (the + after the tabs) was pressed. */
  readonly addView = output<void>();
  /** Save view was pressed, with the filters to keep in the view. */
  readonly saveView = output<FilterBarSave>();

  protected readonly t = computed<FilterBarLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uniqueId('ds-filter-bar');
  protected readonly safe = safe;
  /** The field just picked from Add filter: it has a chip before it has a value. */
  private readonly picked = signal<string | null>(null);
  protected readonly find = signal('');

  private readonly currentView = computed(() => this.views()?.find((v) => v.id === this.view()));
  protected readonly dirty = computed(() => {
    const view = this.currentView();
    return view !== undefined && !sameFilters(this.value(), view.value ?? {}, this.exclude(), view.exclude ?? []);
  });
  protected readonly count = computed(() => filterFieldCount(this.value()));
  protected readonly chips = computed(() => {
    const open = this.openField();
    return filterFieldChips(this.fields(), this.value(), this.exclude(), this.picked() ?? (open !== null && !this.value()[open]?.length ? open : null));
  });
  /** Fields that are on (have values): last in Add filter, marked "in use". */
  protected readonly inUse = computed(() => new Set(this.chips().filter((c) => !c.empty).map((c) => c.field)));
  protected readonly pickable = computed(() => {
    const matched = matchFilterLabels(this.fields(), this.adding() ? this.find() : '');
    const inUse = this.inUse();
    return [...matched.filter((f) => !inUse.has(f.id)), ...matched.filter((f) => inUse.has(f.id))];
  });

  // The tab list reads its triggers' values to find its Tab stop; the triggers of an @for get theirs one by one, so
  // the first render selects the first tab (which needs no other trigger's value) and the view takes over after it.
  private readonly rendered = signal(false);
  protected readonly tabsValue = computed(() => (this.rendered() ? this.view() : (this.views()?.[0]?.id ?? '')));

  constructor() {
    afterNextRender(() => this.rendered.set(true));
    // Without a view, the first one is selected.
    effect(() => {
      const views = this.views();
      if (!this.view() && views?.length) this.view.set(views[0].id);
    });
  }

  protected fieldOf(field: string) {
    return this.fields().find((f) => f.id === field)!;
  }

  protected optionsOf(field: string) {
    return matchFilterLabels(this.fieldOf(field).options, this.openField() === field ? this.find() : '');
  }

  protected opLabel(op: FilterOperator) {
    return op === 'is' ? this.t().is : this.t().isNot;
  }

  protected chipClass(chip: FilterFieldChip) {
    const state = this.openField() === chip.field ? 'open' : chip.empty ? 'empty' : null;
    return ['ds-filter-chip', state && `ds-filter-chip--${state}`].filter(Boolean).join(' ');
  }

  protected isOn(field: string, option: string) {
    return this.value()[field]?.includes(option) ?? false;
  }

  /** The highlighted option's key (`field:value`) in a field's panel. */
  protected activeKey(field: string) {
    const active = this.active();
    if (active === null) return null;
    return active.includes(':') ? active : `${field}:${active}`;
  }

  protected optionActive(field: string) {
    const key = this.activeKey(field);
    return key !== null && this.optionsOf(field).some((o) => `${field}:${o.value}` === key) ? `${this.id}-row-${safe(key)}` : null;
  }

  protected fieldActive() {
    const active = this.active();
    return active !== null && this.pickable().some((f) => f.id === active) ? `${this.id}-row-${safe(active)}` : null;
  }

  protected point(key: string, current: string | null) {
    if (current !== key) this.active.set(key);
  }

  protected search(text: string) {
    this.find.set(text);
    this.active.set(null);
  }

  protected toggle(field: string, option: string) {
    this.value.set(toggleFilter(this.value(), field, option));
  }

  protected setOperator(chip: FilterFieldChip, next: string | string[]) {
    if (!next || next === chip.operator) return;
    const exclude = this.exclude();
    this.exclude.set(next === 'is not' ? [...exclude, chip.field] : exclude.filter((f) => f !== chip.field));
  }

  protected selectView(next: string) {
    this.view.set(next);
    const view = this.views()?.find((v) => v.id === next);
    this.value.set(view?.value ?? {});
    this.exclude.set(view?.exclude ?? []);
  }

  private setOpenField(next: string | null) {
    this.openField.set(next);
    this.find.set('');
    this.active.set(null);
    if (next === null) this.picked.set(null);
  }

  protected chipOpen(field: string, open: boolean) {
    if (open) this.setOpenField(field);
    else if (this.openField() === field) this.setOpenField(null);
    if (open) this.focusSearch(field);
  }

  protected setAdding(next: boolean) {
    this.adding.set(next);
    this.find.set('');
    this.active.set(null);
  }

  protected removeField(field: string) {
    this.value.set(clearFilterField(this.value(), field));
    if (this.exclude().includes(field)) this.exclude.set(this.exclude().filter((f) => f !== field));
    if (this.openField() === field) this.setOpenField(null);
  }

  protected clearAll() {
    this.value.set({});
    if (this.exclude().length) this.exclude.set([]);
    this.setOpenField(null);
  }

  protected pick(field: string) {
    this.setAdding(false);
    this.picked.set(field);
    this.openField.set(field);
    this.find.set('');
    this.active.set(null);
    this.focusSearch(field);
  }

  /** A field's values open with the focus in their search (after the Popover moves focus into the panel). */
  private focusSearch(field: string) {
    requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(`${this.id}-find-${safe(field)}`)?.focus()));
  }

  /** Clicking the box's padding or icon focuses its input. */
  protected focusInput(event: MouseEvent) {
    const input = (event.currentTarget as HTMLElement).querySelector('input');
    if (!input || event.target === input) return;
    event.preventDefault();
    input.focus();
  }

  // Up / Down / Enter in a panel's search (a combobox over its list).
  private listKeys(event: KeyboardEvent, keys: string[], current: string | null, choose: (key: string) => void) {
    const at = current === null ? -1 : keys.indexOf(current);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!keys.length) return;
      const next = event.key === 'ArrowDown' ? Math.min(keys.length - 1, at + 1) : Math.max(0, at < 0 ? 0 : at - 1);
      this.active.set(keys[next]);
      document.getElementById(`${this.id}-row-${safe(keys[next])}`)?.scrollIntoView?.({ block: 'nearest' });
    } else if (event.key === 'Enter' && at >= 0) {
      event.preventDefault();
      choose(keys[at]);
    }
  }

  protected optionKeys(event: KeyboardEvent, field: string) {
    const keys = this.optionsOf(field).map((o) => `${field}:${o.value}`);
    this.listKeys(event, keys, this.activeKey(field), (key) => this.toggle(field, key.slice(field.length + 1)));
  }

  protected fieldKeys(event: KeyboardEvent) {
    this.listKeys(
      event,
      this.pickable().map((f) => f.id),
      this.active(),
      (field) => this.pick(field),
    );
  }
}
