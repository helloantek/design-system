---
'@helloantek/ds-core': minor
'@helloantek/ds-css': minor
'@helloantek/ds-react': minor
'@helloantek/ds-angular': minor
---

Filter Bar (Patterns/Filter Bar) replaces Filter Menu: filters for a list or table in a bar above it, as in Shopify Admin. Saved views as tabs (with `saveViews`, people name new views that keep the filters and the search, or save into a view), a search that is a button until it is used and a field while it has a phrase, one Filter Chip per filtered field ("Stage is Qualified, Proposal sent") that opens its values with is / is not, a search and checkboxes applied at once, Add filter with a field picker, Clear all with the number of fields on, the number of items under the list, an empty state with a way out, and optional pinned fields. React `FilterBar`, Angular `<section dsFilterBar>`; `filterFieldChips`, `filterFieldCount`, `clearFilterField`, `matchFilterLabels`, `sameFilters` and `matchesFilters` and `onLeave` in ds-core.

The clear button of every `type="search"` Input follows the theme (Chrome drew its own, in blue).

New component Filter Chip (Components/Filter Chip): Applied, Open and Empty. React `FilterChip`, Angular `<span dsFilterChip>`.

Filter Menu (React `FilterMenu`, Angular `<ds-filter-menu>`) is deprecated and leaves Storybook; it will be removed in the next major.

Angular Tabs: a tab added to an `@for` after the first render no longer throws (NG0950).

Filter Bar: in a narrow bar the view's actions go under the tabs, and more views than fit scroll sideways; a chip's × and Clear all give the focus to Add filter.
