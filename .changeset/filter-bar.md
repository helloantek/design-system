---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Filter Bar (Patterns/Filter Bar) replaces Filter Menu: filters for a list or table in a bar above it, as in Shopify Admin. Saved views as tabs (Cancel and Save view once the filters no longer match), a search, one Filter Chip per filtered field ("Stage is Qualified, Proposal sent") that opens its values with is / is not, a search and checkboxes applied at once, Add filter with a field picker, Clear all with the number of fields on, an empty state with a way out, and optional pinned fields. React `FilterBar`, Angular `<section dsFilterBar>`; `filterFieldChips`, `filterFieldCount`, `clearFilterField`, `matchFilterLabels`, `sameFilters` and `matchesFilters` in ds-core.

New component Filter Chip (Components/Filter Chip): Applied, Open and Empty. React `FilterChip`, Angular `<span dsFilterChip>`.

Filter Menu (React `FilterMenu`, Angular `<ds-filter-menu>`) is deprecated and leaves Storybook; it will be removed in the next major.
