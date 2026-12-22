// Filter Menu (Sort UI 2.0 Patterns, 6731:12018): grouped filters for a list. What is on, the chips on top, the rows
// the keyboard walks through (a group, then its options while it is open), and switching one filter.

export interface FilterOptionLike {
  value: string;
  label: string;
  /** The chip's text when the label alone is unclear ("Deal: $5k–20k" for "$5k–20k"). */
  chip?: string;
}

export interface FilterGroupLike {
  id: string;
  label: string;
  options: readonly FilterOptionLike[];
}

/** The filters that are on, per group id: the values of its options. */
export type FilterValue = Readonly<Record<string, readonly string[]>>;

/** One row of the menu: a group's header, or an option of the open group. */
export type FilterRow = { kind: 'group'; group: string } | { kind: 'option'; group: string; option: string };

/** How many filters are on in all groups (or in one). */
export function filterCount(value: FilterValue, group?: string): number {
  if (group !== undefined) return value[group]?.length ?? 0;
  return Object.values(value).reduce((sum, on) => sum + on.length, 0);
}

/** The chips on top, in the groups' and options' order. */
export function filterChips(groups: readonly FilterGroupLike[], value: FilterValue): { group: string; option: string; label: string }[] {
  const chips: { group: string; option: string; label: string }[] = [];
  for (const g of groups) for (const o of g.options) if (value[g.id]?.includes(o.value)) chips.push({ group: g.id, option: o.value, label: o.chip ?? o.label });
  return chips;
}

/** Switches one filter on or off; a group with nothing on drops out of the value. */
export function toggleFilter(value: FilterValue, group: string, option: string): Record<string, string[]> {
  const on = value[group] ?? [];
  const nextGroup = on.includes(option) ? on.filter((v) => v !== option) : [...on, option];
  const next: Record<string, string[]> = {};
  for (const [id, values] of Object.entries(value)) if (id !== group && values.length) next[id] = [...values];
  if (nextGroup.length) next[group] = nextGroup;
  return next;
}

/** The rows in the order the arrow keys walk them: every group, and the options of the open one under it. */
export function filterRows(groups: readonly FilterGroupLike[], openGroup: string | null): FilterRow[] {
  const rows: FilterRow[] = [];
  for (const g of groups) {
    rows.push({ kind: 'group', group: g.id });
    if (g.id === openGroup) for (const o of g.options) rows.push({ kind: 'option', group: g.id, option: o.value });
  }
  return rows;
}

/** A row's stable id within the menu: `g:<group>` or `o:<group>:<option>`. */
export const filterRowKey = (row: FilterRow) => (row.kind === 'group' ? `g:${row.group}` : `o:${row.group}:${row.option}`);

// Filter Bar (Sort UI 2.0 Patterns, 7889:13183): the filters above a list, one chip per field. What a field's chip
// says, how many fields are on, the fields and options a search keeps, and whether the filters still match a view.

export interface FilterFieldLike extends FilterGroupLike {
  /** A pinned field keeps its chip in the bar while it has no value (an option a list turns on, off by default). */
  pinned?: boolean;
}

/** A field's operator: its values are kept (`is`) or left out (`is not`). */
export type FilterOperator = 'is' | 'is not';

/** One chip of the bar. */
export interface FilterFieldChip {
  field: string;
  /** The field's name ("Stage"). */
  label: string;
  operator: FilterOperator;
  /** The labels of its values, in the options' order. */
  values: string[];
  /** No value yet: a pinned field, or the field just picked from Add filter. */
  empty: boolean;
}

/**
 * The bar's chips, in the fields' order: every field with a value, every pinned field, and `picked` (the field just
 * chosen from Add filter, before it has a value). `exclude` lists the fields whose operator is "is not".
 */
export function filterFieldChips(
  fields: readonly FilterFieldLike[],
  value: FilterValue,
  exclude: readonly string[] = [],
  picked: string | null = null,
): FilterFieldChip[] {
  const chips: FilterFieldChip[] = [];
  for (const f of fields) {
    const on = value[f.id] ?? [];
    if (!on.length && !f.pinned && f.id !== picked) continue;
    chips.push({
      field: f.id,
      label: f.label,
      operator: exclude.includes(f.id) ? 'is not' : 'is',
      values: f.options.filter((o) => on.includes(o.value)).map((o) => o.label),
      empty: !on.length,
    });
  }
  return chips;
}

/** How many fields have a value: the number on Clear all. */
export const filterFieldCount = (value: FilterValue) => Object.values(value).filter((on) => on.length > 0).length;

/** Drops one field's values (its chip's ×). */
export function clearFilterField(value: FilterValue, field: string): Record<string, string[]> {
  const next: Record<string, string[]> = {};
  for (const [id, values] of Object.entries(value)) if (id !== field && values.length) next[id] = [...values];
  return next;
}

/** The options (or fields) whose label holds the search, ignoring case and accents. */
export function matchFilterLabels<T extends { label: string }>(items: readonly T[], query: string): T[] {
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const q = fold(query.trim());
  return q ? items.filter((item) => fold(item.label).includes(q)) : [...items];
}

/** Whether two sets of filters are the same, whatever the order of fields and values (a view with nothing to save). */
export function sameFilters(a: FilterValue, b: FilterValue, excludeA: readonly string[] = [], excludeB: readonly string[] = []): boolean {
  const on = (v: FilterValue) => Object.entries(v).filter(([, values]) => values.length);
  const ea = on(a);
  if (ea.length !== on(b).length) return false;
  for (const [id, values] of ea) {
    const other = b[id] ?? [];
    if (other.length !== values.length || values.some((x) => !other.includes(x))) return false;
    if (excludeA.includes(id) !== excludeB.includes(id)) return false;
  }
  return true;
}

/** Keeps a row when every field with a value matches: `is` keeps a row whose value is one of them, `is not` drops it. */
export function matchesFilters(row: Readonly<Record<string, string>>, value: FilterValue, exclude: readonly string[] = []): boolean {
  return Object.entries(value).every(([field, on]) => !on.length || on.includes(row[field] ?? '') !== exclude.includes(field));
}
