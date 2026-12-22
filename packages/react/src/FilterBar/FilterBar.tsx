import {
  clearFilterField,
  filterFieldChips,
  filterFieldCount,
  matchFilterLabels,
  onLeave,
  sameFilters,
  toggleFilter,
  type FilterFieldChip,
  type FilterOperator,
} from '@helloantek/ds-core';
import { RiAddLine, RiArrowDownLine, RiArrowRightSLine, RiArrowUpLine, RiCloseLine, RiCornerDownLeftLine, RiSearchLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../Button';
import { CheckboxMark } from '../Checkbox/Checkbox';
import { FilterChip } from '../FilterChip';
import { Input, InputAction } from '../Input';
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
  /** The view's search text. */
  query?: string;
}

export interface FilterBarLabels {
  /** Names the bar of filters. */
  filters: string;
  /** Names the tabs of views. */
  views: string;
  /** The list's search. */
  search: string;
  /** The × in the search. */
  clearSearch: string;
  addFilter: string;
  addView: string;
  cancel: string;
  saveView: string;
  /** Saves the filters as a new view (on a saved view, next to Save; the title of the naming popover). */
  saveAsView: string;
  /** Saves the filters into the selected view. */
  save: string;
  /** The name field of a new view. */
  viewName: string;
  /** Under the name field when another view has the name. */
  nameTaken: string;
  /** Under the title of the naming popover: what the new view keeps. */
  keeps: (filters: number, query: string) => string;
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
  /** Under the title of an empty result, with the number of fields on (a search counts as one). */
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
  clearSearch: 'Clear search',
  addFilter: 'Add filter',
  addView: 'Add view',
  cancel: 'Cancel',
  saveView: 'Save view',
  saveAsView: 'Save as new view',
  save: 'Save',
  viewName: 'View name',
  nameTaken: 'A view with this name already exists',
  keeps: (filters, query) => {
    const parts = [filters > 0 && `${filters} ${filters === 1 ? 'filter' : 'filters'}`, query && `the search “${query}”`].filter(Boolean);
    return parts.length ? `Keeps ${parts.join(' and ')}.` : 'Starts with no filters or search.';
  },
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
  /** Saved views, as tabs above the filters; leave out (with `defaultViews`) for uncontrolled. */
  views?: FilterBarView[];
  defaultViews?: FilterBarView[];
  /** The views after one is made or saved: keep them (and store them) here. */
  onViewsChange?: (views: FilterBarView[]) => void;
  view?: string;
  defaultView?: string;
  onViewChange?: (view: string) => void;
  /**
   * Lets people make and save views: Add view (a + after the tabs) and, when the filters no longer match the view,
   * Save view. Both name a new view with the filters and the search that are on. The first view ("All") is never overwritten; on any
   * other, Save keeps the filters in it and Save as new view makes another.
   */
  saveViews?: boolean;
  /** Starts with a new view being named, from Add view ('add') or Save view ('save'). */
  defaultNaming?: 'add' | 'save' | null;
  /** The name typed so far, with `defaultNaming`. */
  defaultViewName?: string;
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
  /** The number of items, under the list ("3 of 148 deals"). */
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
 * Filters for a list or table, in a bar above it: saved views as tabs, a search (a button while it is empty, a field
 * while it has a phrase), one Filter Chip per field that is filtered ("Stage is Qualified, Proposal sent"). A chip
 * opens its values (is / is not, a search, checkboxes, applied at once); Add filter lists the fields and opens the
 * picked one's values; Clear all says how many are on, the search included; Save view keeps the filters and the
 * search when they no longer match the view; `result` is the number of items, under the list. In a panel the search
 * keeps the focus: Up and Down move, Enter ticks an option or picks a field, Escape closes.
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
  views: viewsProp,
  defaultViews,
  onViewsChange,
  view: viewProp,
  defaultView,
  onViewChange,
  saveViews = false,
  defaultNaming = null,
  defaultViewName = '',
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
  const [uViews, setUViews] = useState(defaultViews);
  const views = viewsProp ?? uViews;
  // The search is a button while it is empty, and a field while it has a phrase or the focus.
  const [searching, setSearching] = useState(false);
  const searchField = useRef<HTMLInputElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const backToButton = useRef(false);
  const addButton = useRef<HTMLButtonElement>(null);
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
  const phrase = query.trim();
  const selectView = (next: string) => {
    if (viewProp === undefined) setUView(next);
    onViewChange?.(next);
    const v = views?.find((x) => x.id === next);
    setValue(v?.value ?? {});
    setExclude(v?.exclude ?? []);
    setQuery(v?.query ?? '');
  };
  // Naming a new view: from Add view ('add') or Save view ('save'), each with its own popover.
  const [naming, setNaming] = useState<'add' | 'save' | null>(defaultNaming);
  const [name, setName] = useState(defaultViewName);
  const setViews = (next: FilterBarView[]) => {
    if (viewsProp === undefined) setUViews(next);
    onViewsChange?.(next);
  };
  const openNaming = (from: 'add' | 'save' | null) => {
    setNaming(from);
    setName('');
  };
  const taken = views?.some((v) => v.label.trim().toLowerCase() === name.trim().toLowerCase()) ?? false;
  const createView = () => {
    const label = name.trim();
    if (!label || taken) return;
    const ids = new Set(views?.map((v) => v.id));
    const stem = safe(label.toLowerCase()).replace(/_+/g, '-') || 'view';
    let next = stem;
    for (let i = 2; ids.has(next); i++) next = `${stem}-${i}`;
    setViews([...(views ?? []), { id: next, label, value, exclude, query: phrase }]);
    if (viewProp === undefined) setUView(next);
    onViewChange?.(next);
    openNaming(null);
  };
  const updateView = () => setViews((views ?? []).map((v) => (v.id === view ? { ...v, value, exclude, query: phrase } : v)));
  const fixedView = views?.[0]?.id === view;
  const dirty = current !== undefined && (!sameFilters(value, current.value ?? {}, exclude, current.exclude ?? []) || phrase !== (current.query ?? '').trim());
  // Clear all counts the fields that are on, and the search as one more.
  const count = filterFieldCount(value) + (phrase ? 1 : 0);
  const chips = filterFieldChips(fields, value, exclude, picked ?? (openField !== null && !value[openField]?.length ? openField : null));

  // A field picked from Add filter: its values open with the focus in their search.
  useEffect(() => {
    if (focusField === null) return;
    const frame = requestAnimationFrame(() => document.getElementById(`${id}-find-${safe(focusField)}`)?.focus());
    setFocusField(null);
    return () => cancelAnimationFrame(frame);
  }, [focusField, id]);

  // Opening the search moves the focus into it; leaving it empty folds it back into the button.
  useEffect(() => {
    if (searching && searchField.current) {
      searchField.current.focus();
      return onLeave(searchField.current, () => setSearching(false));
    }
    if (backToButton.current) searchButton.current?.focus();
    backToButton.current = false;
  }, [searching]);

  // The × and Clear all go away with what they clear: the focus moves to Add filter, which is always there.
  const removeField = (field: string) => {
    setValue(clearFilterField(value, field));
    if (exclude.includes(field)) setExclude(exclude.filter((f) => f !== field));
    if (openField === field) setOpenField(null);
    addButton.current?.focus();
  };
  const clearAll = () => {
    setValue({});
    if (exclude.length) setExclude([]);
    if (query) setQuery('');
    setOpenField(null);
    addButton.current?.focus();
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

  const namePopover = (from: 'add' | 'save', trigger: Parameters<typeof Popover>[0]['trigger']) => (
    <Popover
      align="end"
      className="ds-filter-bar__name"
      title={t.saveAsView}
      description={t.keeps(filterFieldCount(value), phrase)}
      open={naming === from}
      onOpenChange={(open) => {
        openNaming(open ? from : null);
      }}
      trigger={trigger}
    >
      <form
        className="ds-filter-bar__name-form"
        onSubmit={(event) => {
          event.preventDefault();
          createView();
        }}
      >
        <Input
          id={`${id}-name-${from}`}
          aria-label={t.viewName}
          placeholder={t.viewName}
          value={naming === from ? name : ''}
          onChange={(event) => setName(event.target.value)}
          error={naming === from && name.trim() && taken ? t.nameTaken : undefined}
          autoComplete="off"
        />
        <div className="ds-popover__actions">
          <Button type="button" variant="ghost" size="sm" onClick={() => openNaming(null)}>
            {t.cancel}
          </Button>
          <Button type="submit" size="sm" disabled={!name.trim() || taken}>
            {t.save}
          </Button>
        </div>
      </form>
    </Popover>
  );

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
            {saveViews && namePopover('add', <Button variant="ghost" size="sm" icon={<RiAddLine />} aria-label={t.addView} />)}
            {dirty && (
              <div className="ds-filter-bar__view-actions">
                <Button variant="ghost" size="sm" onClick={() => selectView(view)}>
                  {t.cancel}
                </Button>
                {saveViews &&
                  (fixedView ? (
                    namePopover('save', <Button variant="outline" size="sm">{t.saveView}</Button>)
                  ) : (
                    <>
                      {namePopover('save', <Button variant="ghost" size="sm">{t.saveAsView}</Button>)}
                      <Button variant="outline" size="sm" onClick={updateView}>
                        {t.save}
                      </Button>
                    </>
                  ))}
              </div>
            )}
          </div>
          <div className="ds-filter-bar__separator" aria-hidden />
        </>
      )}
      <div className="ds-filter-bar__bar" role="group" aria-label={t.filters}>
        {searching || query ? (
          <Input
            ref={searchField}
            type="search"
            className="ds-filter-bar__search"
            leadIcon={<RiSearchLine />}
            placeholder={t.search}
            aria-label={t.search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setSearching(true)}
            onKeyDown={(event) => {
              if (event.key !== 'Escape') return;
              event.preventDefault();
              if (query) return setQuery('');
              backToButton.current = true;
              setSearching(false);
            }}
            action={
              query && (
                <InputAction
                  variant="ghost"
                  aria-label={t.clearSearch}
                  onClick={() => {
                    searchField.current?.focus();
                    setQuery('');
                  }}
                >
                  <RiCloseLine aria-hidden />
                </InputAction>
              )
            }
          />
        ) : (
          <Button ref={searchButton} variant="ghost" icon={<RiSearchLine />} aria-label={t.search} onClick={() => setSearching(true)} />
        )}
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
            <Button ref={addButton} variant="ghost" size="sm" leadingIcon={<RiAddLine />}>
              {t.addFilter}
            </Button>
          }
        >
          {fieldsPanel()}
        </Popover>
        <span className="ds-filter-bar__spacer" />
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
      {result !== undefined && (
        <>
          <div className="ds-filter-bar__separator" aria-hidden />
          <p className="ds-filter-bar__result" role="status">
            {result}
          </p>
        </>
      )}
    </section>
  );
}
