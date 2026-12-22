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
import { RiAddLine, RiArrowDownLine, RiArrowRightSLine, RiArrowUpLine, RiCornerDownLeftLine, RiSearchLine } from '@remixicon/react';
import { useEffect, useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../Button';
import { CheckboxMark } from '../Checkbox/Checkbox';
import { FilterChip } from '../FilterChip';
import { Input } from '../Input';
import { Kbd } from '../Kbd';
import { Popover } from '../Popover';
import { Tabs, TabsList, TabsTrigger } from '../Tabs';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-filter-bar*, ds-filter-chip*); this component renders the markup.
// The chips, the count on Clear all, what a search keeps and whether a view changed come from ds-core (filters.ts),
// shared with the Angular adapter.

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

export interface FilterBarLabels {
  /** Names the bar of filters. */
  filters: string;
  /** Names the tabs of views. */
  views: string;
  /** The list's search. */
  search: string;
  addFilter: string;
  addView: string;
  cancel: string;
  saveView: string;
  clearAll: string;
  is: string;
  isNot: string;
  /** Names is / is not. */
  operator: string;
  /** The search in Add filter. */
  filterBy: string;
  /** After a field that already has a chip. */
  inUse: string;
  /** A search that keeps nothing. */
  noMatch: string;
  remove: (field: string) => string;
  emptyTitle: string;
  /** Under the title of an empty result, with the number of fields on. */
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

export interface FilterBarProps {
  fields: FilterBarField[];
  /** The filters that are on; leave out for uncontrolled. */
  value?: FilterBarValue;
  defaultValue?: FilterBarValue;
  onValueChange?: (value: FilterBarValue) => void;
  /** The fields with the operator "is not". */
  exclude?: string[];
  defaultExclude?: string[];
  onExcludeChange?: (exclude: string[]) => void;
  /** The search text. */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Saved views, as tabs above the filters. */
  views?: FilterBarView[];
  view?: string;
  defaultView?: string;
  onViewChange?: (view: string) => void;
  /** Shows Add view (a + after the tabs). */
  onAddView?: () => void;
  /** Save view, offered when the filters no longer match the view. */
  onSaveView?: (view: string, value: FilterBarValue, exclude: string[]) => void;
  /** The field whose values show (`null` for none). */
  openField?: string | null;
  defaultOpenField?: string | null;
  onOpenFieldChange?: (field: string | null) => void;
  /** Add filter's list of fields. */
  adding?: boolean;
  defaultAdding?: boolean;
  onAddingChange?: (adding: boolean) => void;
  /** The row the keys start from in the open panel (an option value, or a field id in Add filter). */
  defaultActive?: string;
  /** The result count after the filters ("3 of 148"). */
  result?: ReactNode;
  /** Nothing matches: a line under the list says so, with Clear all filters. */
  empty?: boolean;
  /** The list or table the filters apply to. */
  children?: ReactNode;
  /** Names the whole card (the list). */
  'aria-label'?: string;
  labels?: Partial<FilterBarLabels>;
  className?: string;
}

const safe = (s: string) => s.replace(/[^\w-]/g, '_');

/**
 * Filters for a list or table, in a bar above it: saved views as tabs, a search, one Filter Chip per field that is
 * filtered ("Stage is Qualified, Proposal sent"). A chip opens its values (is / is not, a search, checkboxes, applied at
 * once); Add filter lists the fields and opens the picked one's values; Clear all says how many fields are on; Save view
 * keeps the set when it no longer matches the view. In a panel the search keeps the focus: Up and Down move, Enter
 * ticks an option or picks a field, Escape closes.
 */
export function FilterBar({
  fields,
  value: valueProp,
  defaultValue = {},
  onValueChange,
  exclude: excludeProp,
  defaultExclude = [],
  onExcludeChange,
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  views,
  view: viewProp,
  defaultView,
  onViewChange,
  onAddView,
  onSaveView,
  openField: openFieldProp,
  defaultOpenField = null,
  onOpenFieldChange,
  adding: addingProp,
  defaultAdding = false,
  onAddingChange,
  defaultActive,
  result,
  empty = false,
  children,
  'aria-label': ariaLabel,
  labels = {},
  className,
}: FilterBarProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [uValue, setUValue] = useState<FilterBarValue>(defaultValue);
  const value = valueProp ?? uValue;
  const [uExclude, setUExclude] = useState<string[]>(defaultExclude);
  const exclude = excludeProp ?? uExclude;
  const [uQuery, setUQuery] = useState(defaultQuery);
  const query = queryProp ?? uQuery;
  const [uView, setUView] = useState(defaultView ?? views?.[0]?.id ?? '');
  const view = viewProp ?? uView;
  const [uOpen, setUOpen] = useState<string | null>(defaultOpenField);
  const openField = openFieldProp !== undefined ? openFieldProp : uOpen;
  const [uAdding, setUAdding] = useState(defaultAdding);
  const adding = addingProp ?? uAdding;
  // The field just picked from Add filter: it has a chip before it has a value.
  const [picked, setPicked] = useState<string | null>(null);
  const [find, setFind] = useState('');
  const [active, setActive] = useState<string | null>(defaultActive ?? null);
  const [focusField, setFocusField] = useState<string | null>(null);

  const setValue = (next: FilterBarValue) => {
    if (valueProp === undefined) setUValue(next);
    onValueChange?.(next);
  };
  const setExclude = (next: string[]) => {
    if (excludeProp === undefined) setUExclude(next);
    onExcludeChange?.(next);
  };
  const setQuery = (next: string) => {
    if (queryProp === undefined) setUQuery(next);
    onQueryChange?.(next);
  };
  const setOpenField = (next: string | null) => {
    if (openFieldProp === undefined) setUOpen(next);
    onOpenFieldChange?.(next);
    setFind('');
    setActive(null);
    if (next === null) setPicked(null);
  };
  const setAdding = (next: boolean) => {
    if (addingProp === undefined) setUAdding(next);
    onAddingChange?.(next);
    setFind('');
    setActive(null);
  };
  const current = views?.find((v) => v.id === view);
  const selectView = (next: string) => {
    if (viewProp === undefined) setUView(next);
    onViewChange?.(next);
    const v = views?.find((x) => x.id === next);
    setValue(v?.value ?? {});
    setExclude(v?.exclude ?? []);
  };
  const dirty = current !== undefined && !sameFilters(value, current.value ?? {}, exclude, current.exclude ?? []);
  const count = filterFieldCount(value);
  const chips = filterFieldChips(fields, value, exclude, picked ?? (openField !== null && !value[openField]?.length ? openField : null));

  // A field picked from Add filter: its values open with the focus in their search.
  useEffect(() => {
    if (focusField === null) return;
    const frame = requestAnimationFrame(() => document.getElementById(`${id}-find-${safe(focusField)}`)?.focus());
    setFocusField(null);
    return () => cancelAnimationFrame(frame);
  }, [focusField, id]);

  const removeField = (field: string) => {
    setValue(clearFilterField(value, field));
    if (exclude.includes(field)) setExclude(exclude.filter((f) => f !== field));
    if (openField === field) setOpenField(null);
  };
  const clearAll = () => {
    setValue({});
    if (exclude.length) setExclude([]);
    setOpenField(null);
  };
  const pick = (field: string) => {
    setAdding(false);
    setPicked(field);
    if (openFieldProp === undefined) setUOpen(field);
    onOpenFieldChange?.(field);
    setFind('');
    setActive(null);
    setFocusField(field);
  };

  // Up / Down / Enter in a panel's search (a combobox over its list).
  const listKeys = (keys: string[], choose: (key: string) => void) => (event: KeyboardEvent<HTMLInputElement>) => {
    const at = active === null ? -1 : keys.indexOf(active);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!keys.length) return;
      const next = event.key === 'ArrowDown' ? Math.min(keys.length - 1, at + 1) : Math.max(0, at < 0 ? 0 : at - 1);
      setActive(keys[next]);
      document.getElementById(`${id}-row-${safe(keys[next])}`)?.scrollIntoView?.({ block: 'nearest' });
    } else if (event.key === 'Enter' && at >= 0) {
      event.preventDefault();
      choose(keys[at]);
    }
  };

  const footer = (
    <>
      <div className="ds-filter-bar__separator" aria-hidden />
      <div className="ds-filter-bar__footer" aria-hidden>
        <Kbd size="sm" icon={<RiArrowUpLine />} label={t.up} />
        <Kbd size="sm" icon={<RiArrowDownLine />} label={t.down} />
        <span>{t.move}</span>
        <span className="ds-filter-bar__spacer" />
        <Kbd size="sm" icon={<RiCornerDownLeftLine />} label={t.enter} />
        <span>{t.select}</span>
      </div>
    </>
  );

  const valuesPanel = (chip: FilterFieldChip) => {
    const field = fields.find((f) => f.id === chip.field)!;
    const shown = matchFilterLabels(field.options, openField === chip.field ? find : '');
    const listId = `${id}-list-${safe(field.id)}`;
    const keys = shown.map((o) => `${field.id}:${o.value}`);
    const activeKey = active !== null && !active.includes(':') ? `${field.id}:${active}` : active;
    const on = value[field.id] ?? [];
    const toggle = (option: string) => setValue(toggleFilter(value, field.id, option));
    return (
      <>
        <div className="ds-filter-bar__head">
          <h2 className="ds-filter-bar__title" id={`${id}-title-${safe(field.id)}`}>
            {field.label}
          </h2>
          <ToggleGroup
            type="single"
            size="sm"
            aria-label={t.operator}
            value={chip.operator}
            onValueChange={(next) => {
              if (!next || next === chip.operator) return;
              setExclude(next === 'is not' ? [...exclude, field.id] : exclude.filter((f) => f !== field.id));
            }}
          >
            <ToggleGroupItem value="is">{t.is}</ToggleGroupItem>
            <ToggleGroupItem value="is not">{t.isNot}</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className="ds-filter-bar__find">
          <Input
            id={`${id}-find-${safe(field.id)}`}
            type="search"
            leadIcon={<RiSearchLine />}
            placeholder={field.search ?? t.search}
            aria-label={field.search ?? t.search}
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeKey !== null && keys.includes(activeKey) ? `${id}-row-${safe(activeKey)}` : undefined}
            value={openField === field.id ? find : ''}
            onChange={(event) => {
              setFind(event.target.value);
              setActive(null);
            }}
            onKeyDown={listKeys(keys, (key) => toggle(key.slice(field.id.length + 1)))}
          />
        </div>
        <div className="ds-filter-bar__list" role="listbox" id={listId} aria-multiselectable aria-labelledby={`${id}-title-${safe(field.id)}`} onMouseLeave={() => setActive(null)}>
          {shown.length ? (
            shown.map((option) => {
              const key = `${field.id}:${option.value}`;
              const checked = on.includes(option.value);
              return (
                <div
                  key={option.value}
                  id={`${id}-row-${safe(key)}`}
                  className="ds-filter-bar__row ds-filter-bar__option"
                  role="option"
                  aria-selected={checked}
                  data-highlighted={activeKey === key || undefined}
                  onMouseMove={() => activeKey !== key && setActive(key)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => toggle(option.value)}
                >
                  <CheckboxMark checked={checked} />
                  <span className="ds-filter-bar__label">{option.label}</span>
                </div>
              );
            })
          ) : (
            <div className="ds-filter-bar__nothing">{t.noMatch}</div>
          )}
        </div>
        {footer}
      </>
    );
  };

  const fieldsPanel = () => {
    // Fields that are on (have values) go last, marked "in use": picking one opens its chip.
    const inUse = new Set(chips.filter((c) => !c.empty).map((c) => c.field));
    const matched = matchFilterLabels(fields, find);
    const shown = [...matched.filter((f) => !inUse.has(f.id)), ...matched.filter((f) => inUse.has(f.id))];
    const listId = `${id}-fields`;
    const keys = shown.map((f) => f.id);
    return (
      <>
        <div className="ds-filter-bar__find">
          <Input
            type="search"
            leadIcon={<RiSearchLine />}
            placeholder={t.filterBy}
            aria-label={t.filterBy}
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active !== null && keys.includes(active) ? `${id}-row-${safe(active)}` : undefined}
            value={find}
            onChange={(event) => {
              setFind(event.target.value);
              setActive(null);
            }}
            onKeyDown={listKeys(keys, pick)}
          />
        </div>
        <div className="ds-filter-bar__list" role="listbox" id={listId} aria-label={t.addFilter} onMouseLeave={() => setActive(null)}>
          {shown.length ? (
            shown.map((field) => (
              <div
                key={field.id}
                id={`${id}-row-${safe(field.id)}`}
                className="ds-filter-bar__row ds-filter-bar__field"
                role="option"
                aria-selected={false}
                data-highlighted={active === field.id || undefined}
                onMouseMove={() => active !== field.id && setActive(field.id)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(field.id)}
              >
                <span className="ds-filter-bar__label">{field.label}</span>
                <span className="ds-filter-bar__spacer" />
                {inUse.has(field.id) && <span className="ds-filter-bar__in-use">{t.inUse}</span>}
                <span className="ds-filter-bar__chevron" aria-hidden>
                  <RiArrowRightSLine />
                </span>
              </div>
            ))
          ) : (
            <div className="ds-filter-bar__nothing">{t.noMatch}</div>
          )}
        </div>
      </>
    );
  };

  const opLabel = (op: FilterOperator) => (op === 'is' ? t.is : t.isNot);

  return (
    <section className={['ds-filter-bar', className].filter(Boolean).join(' ')} aria-label={ariaLabel}>
      {views && (
        <>
          <div className="ds-filter-bar__toolbar">
            <Tabs value={view} onValueChange={selectView} className="ds-filter-bar__views">
              <TabsList aria-label={t.views}>
                {views.map((v) => (
                  <TabsTrigger key={v.id} value={v.id}>
                    {v.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            {onAddView && <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label={t.addView} onClick={onAddView} />}
            <span className="ds-filter-bar__spacer" />
            {dirty && (
              <>
                <Button variant="ghost" size="sm" onClick={() => selectView(view)}>
                  {t.cancel}
                </Button>
                {onSaveView && (
                  <Button variant="outline" size="sm" onClick={() => onSaveView(view, value, exclude)}>
                    {t.saveView}
                  </Button>
                )}
              </>
            )}
          </div>
          <div className="ds-filter-bar__separator" aria-hidden />
        </>
      )}
      <div className="ds-filter-bar__bar" role="group" aria-label={t.filters}>
        <Input type="search" className="ds-filter-bar__search" leadIcon={<RiSearchLine />} placeholder={t.search} aria-label={t.search} value={query} onChange={(event) => setQuery(event.target.value)} />
        {chips.map((chip) => (
          <Popover
            key={chip.field}
            align="start"
            width="260px"
            className="ds-filter-bar__panel"
            aria-label={chip.label}
            open={openField === chip.field}
            onOpenChange={(open) => {
              setOpenField(open ? chip.field : null);
              if (open) setFocusField(chip.field);
            }}
            trigger={
              <FilterChip
                field={chip.empty && chip.field !== openField ? chip.label : `${chip.label} ${opLabel(chip.operator)}`}
                values={chip.values.join(', ')}
                state={openField === chip.field ? 'open' : chip.empty ? 'empty' : 'applied'}
                onRemove={chip.empty ? undefined : () => removeField(chip.field)}
                removeLabel={t.remove(chip.label)}
              />
            }
          >
            {valuesPanel(chip)}
          </Popover>
        ))}
        <Popover
          align="start"
          width="240px"
          className="ds-filter-bar__panel ds-filter-bar__panel--fields"
          aria-label={t.addFilter}
          open={adding}
          onOpenChange={setAdding}
          trigger={
            <Button variant="ghost" size="sm" leadingIcon={<RiAddLine />}>
              {t.addFilter}
            </Button>
          }
        >
          {fieldsPanel()}
        </Popover>
        <span className="ds-filter-bar__spacer" />
        {result !== undefined && (
          <span className="ds-filter-bar__result" role="status">
            {result}
          </span>
        )}
        {count > 0 && (
          <Button variant="ghost" size="sm" badge={count} onClick={clearAll}>
            {t.clearAll}
          </Button>
        )}
      </div>
      <div className="ds-filter-bar__separator" aria-hidden />
      <div className="ds-filter-bar__content">
        {children}
        {empty && (
          <div className="ds-filter-bar__empty">
            <p className="ds-filter-bar__empty-title">{t.emptyTitle}</p>
            <p className="ds-filter-bar__empty-text">{t.emptyText(count)}</p>
            <Button variant="outline" size="sm" onClick={clearAll}>
              {t.clearFilters}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
