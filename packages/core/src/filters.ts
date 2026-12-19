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
