import { filterChips, filterCount, filterRowKey, filterRows, toggleFilter, type FilterRow } from '@helloantek/ds-core';
import { RiArrowDownLine, RiArrowDownSLine, RiArrowRightSLine, RiArrowUpLine, RiCornerDownLeftLine, RiFilterLine } from '@remixicon/react';
import { useId, useState, type KeyboardEvent } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { CheckboxMark } from '../Checkbox/Checkbox';
import { Kbd } from '../Kbd';
import { Popover } from '../Popover';

// Styles live in @helloantek/ds-css (classes ds-filter-menu*); this component renders the markup. What is on, the chips
// and the rows the keys walk come from ds-core (filters.ts), shared with the Angular adapter.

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
  /** The button and the card's title. */
  filters: string;
  clearAll: string;
  /** Under the title when nothing is on. */
  empty: string;
  /** A group's count of filters that are on: "1 filter", "2 filters". */
  on: (count: number) => string;
  /** A group's count of options, read after its name. */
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

export interface FilterMenuProps {
  groups: FilterMenuGroup[];
  /** The filters that are on; leave out for uncontrolled. */
  value?: FilterMenuValue;
  defaultValue?: FilterMenuValue;
  onValueChange?: (value: FilterMenuValue) => void;
  /** The group that is open (one at a time); `null` for none. */
  openGroup?: string | null;
  defaultOpenGroup?: string | null;
  onOpenGroupChange?: (group: string | null) => void;
  /** The card. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The row the keys start from (a group id, or `group:option`), as the draft points at "Proposal sent". */
  defaultActive?: string;
  /** Where the card lines up with the button. Default `start`. */
  align?: 'start' | 'center' | 'end';
  labels?: Partial<FilterMenuLabels>;
  className?: string;
}

/** `stage` → `g:stage`, `stage:qualified` → `o:stage:qualified`. */
const rowKeyOf = (active: string) => (active.includes(':') ? `o:${active}` : `g:${active}`);

/**
 * @deprecated Replaced by `FilterBar` (Patterns → Filter Bar), the filters in a bar above the list; Filter Menu will be
 * removed in the next major version.
 *
 * Filters for a list, table or board, grouped (stage, deal size, region) in a card under an Outline "Filters" button
 * that counts them. Every active filter is a chip on top with its own ×, Clear all drops them, each group opens to its
 * options with checkboxes and says how many of its filters are on. The groups are a tree: Up and Down move, Right
 * and Left open and close a group, Enter or Space opens a group or switches an option.
 */
export function FilterMenu({
  groups,
  value: valueProp,
  defaultValue = {},
  onValueChange,
  openGroup: openGroupProp,
  defaultOpenGroup = null,
  onOpenGroupChange,
  open,
  defaultOpen,
  onOpenChange,
  defaultActive,
  align = 'start',
  labels = {},
  className,
}: FilterMenuProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const titleId = `${id}-title`;
  const [uncontrolledValue, setUncontrolledValue] = useState<FilterMenuValue>(defaultValue);
  const value = valueProp ?? uncontrolledValue;
  const [uncontrolledGroup, setUncontrolledGroup] = useState<string | null>(defaultOpenGroup);
  const openGroup = openGroupProp !== undefined ? openGroupProp : uncontrolledGroup;
  const [activeKey, setActiveKey] = useState<string | null>(defaultActive !== undefined ? rowKeyOf(defaultActive) : null);

  const rows = filterRows(groups, openGroup);
  const keys = rows.map(filterRowKey);
  const active = activeKey !== null && keys.includes(activeKey) ? activeKey : null;
  const rowId = (key: string) => `${id}-${key.replace(/[^\w-]/g, '_')}`;
  const total = filterCount(value);
  const chips = filterChips(groups, value);

  const setValue = (next: FilterMenuValue) => {
    if (valueProp === undefined) setUncontrolledValue(next);
    onValueChange?.(next);
  };
  const setOpenGroup = (next: string | null) => {
    if (openGroupProp === undefined) setUncontrolledGroup(next);
    onOpenGroupChange?.(next);
  };
  const toggle = (group: string, option: string) => setValue(toggleFilter(value, group, option));

  const activate = (row: FilterRow) => {
    setActiveKey(filterRowKey(row));
    if (row.kind === 'group') setOpenGroup(openGroup === row.group ? null : row.group);
    else toggle(row.group, row.option);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const at = active === null ? -1 : keys.indexOf(active);
    const row = at >= 0 ? rows[at] : null;
    const move = (to: number) => {
      event.preventDefault();
      const next = keys[Math.max(0, Math.min(keys.length - 1, to))];
      setActiveKey(next);
      document.getElementById(rowId(next))?.scrollIntoView?.({ block: 'nearest' });
    };
    if (event.key === 'ArrowDown') move(at + 1);
    else if (event.key === 'ArrowUp') move(at < 0 ? 0 : at - 1);
    else if (event.key === 'Home') move(0);
    else if (event.key === 'End') move(keys.length - 1);
    else if (event.key === 'ArrowRight' && row?.kind === 'group' && openGroup !== row.group) {
      event.preventDefault();
      setOpenGroup(row.group);
    } else if (event.key === 'ArrowLeft' && row) {
      event.preventDefault();
      if (row.kind === 'option') setActiveKey(`g:${row.group}`);
      else if (openGroup === row.group) setOpenGroup(null);
    } else if ((event.key === 'Enter' || event.key === ' ') && row) {
      event.preventDefault();
      activate(row);
    }
  };

  const trigger = (
    <Button variant="outline" size="sm" leadingIcon={<RiFilterLine />} badge={total > 0 ? total : undefined}>
      {t.filters}
    </Button>
  );

  return (
    <Popover trigger={trigger} aria-label={t.filters} align={align} width="380px" className={['ds-filter-menu', className].filter(Boolean).join(' ')} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <div className="ds-filter-menu__header">
        <div className="ds-filter-menu__top">
          <h2 className="ds-filter-menu__title" id={titleId}>
            {t.filters}
          </h2>
          <Button variant="ghost" size="xs" disabled={total === 0} onClick={() => setValue({})}>
            {t.clearAll}
          </Button>
        </div>
        {chips.length ? (
          <div className="ds-filter-menu__chips">
            {chips.map((chip) => (
              <Badge key={`${chip.group}:${chip.option}`} variant="tint" color="neutral" className="ds-filter-menu__chip" onRemove={() => toggle(chip.group, chip.option)} removeLabel={t.remove(chip.label)}>
                {chip.label}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="ds-filter-menu__empty">{t.empty}</p>
        )}
      </div>
      <div className="ds-filter-menu__separator" aria-hidden />
      <div className="ds-filter-menu__groups" role="tree" tabIndex={0} aria-labelledby={titleId} aria-activedescendant={active !== null ? rowId(active) : undefined} onKeyDown={onKeyDown} onMouseLeave={() => setActiveKey(null)}>
        {groups.map((group) => {
          const isOpen = openGroup === group.id;
          const on = filterCount(value, group.id);
          const headKey = `g:${group.id}`;
          return (
            <div key={group.id} id={rowId(headKey)} className="ds-filter-menu__group" role="treeitem" aria-expanded={isOpen} aria-level={1} aria-label={[group.label, t.options(group.options.length), on ? t.on(on) : null].filter(Boolean).join(', ')}>
              <div className="ds-filter-menu__row ds-filter-menu__head" data-highlighted={active === headKey || undefined} onMouseMove={() => active !== headKey && setActiveKey(headKey)} onClick={() => activate({ kind: 'group', group: group.id })}>
                <span className="ds-filter-menu__chevron" aria-hidden>
                  {isOpen ? <RiArrowDownSLine /> : <RiArrowRightSLine />}
                </span>
                <span className="ds-filter-menu__label">{group.label}</span>
                <span className="ds-filter-menu__total">{group.options.length}</span>
                <span className="ds-filter-menu__spacer" />
                {on > 0 && <span className="ds-filter-menu__on">{t.on(on)}</span>}
              </div>
              {isOpen && (
                <div role="group">
                  {group.options.map((option) => {
                    const key = `o:${group.id}:${option.value}`;
                    const checked = value[group.id]?.includes(option.value) ?? false;
                    return (
                      <div
                        key={option.value}
                        id={rowId(key)}
                        className="ds-filter-menu__row ds-filter-menu__option"
                        role="treeitem"
                        aria-level={2}
                        aria-checked={checked}
                        data-highlighted={active === key || undefined}
                        onMouseMove={() => active !== key && setActiveKey(key)}
                        onClick={() => activate({ kind: 'option', group: group.id, option: option.value })}
                      >
                        <CheckboxMark checked={checked} />
                        <span className="ds-filter-menu__label">{option.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="ds-filter-menu__separator" aria-hidden />
      <div className="ds-filter-menu__footer" aria-hidden>
        <Kbd size="sm" icon={<RiArrowUpLine />} label={t.up} />
        <Kbd size="sm" icon={<RiArrowDownLine />} label={t.down} />
        <span>{t.move}</span>
        <span className="ds-filter-menu__spacer" />
        <Kbd size="sm" icon={<RiCornerDownLeftLine />} label={t.enter} />
        <span>{t.select}</span>
      </div>
    </Popover>
  );
}
