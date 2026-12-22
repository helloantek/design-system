import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { FilterBar, type FilterBarProps, type FilterBarValue } from './FilterBar';
import { DEAL_FIELDS, DEAL_LABELS, DEAL_VIEWS, DEALS, DealsTable, FILTERS_NONE, FILTERS_ON, FILTERS_SEARCH, PINNED_FIELDS, filterDeals } from './FilterBar.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=7889-13183';

const meta = {
  title: 'Patterns/Filter Bar',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Filter Bar** ([open in Figma](${FIGMA_URL})): filters for a list or table, in a bar above it. Saved \`views\` are tabs; a view loads its filters, and when they no longer match, **Cancel** and **Save view** appear. With \`saveViews\`, **Add view** (+) and **Save view** name a new view with the filters and the search that are on, and it opens as a tab; on a saved view, **Save** keeps the filters in it and **Save as new view** makes another. The views change through \`onViewsChange\` (or stay inside with \`defaultViews\`); the first view is never overwritten. The search (\`query\`) is first in the bar: a magnifier button while it is empty, a field while it has a phrase or the focus, so the phrase is read and edited in one place; its × or Escape clears it. Every field that is filtered (\`value\`) is a **Filter Chip** — "Stage is Qualified, Proposal sent" — that opens its values: **is / is not** (\`exclude\`), a search and checkboxes, applied at once; its × removes it. **Add filter** lists the fields (with a search) and opens the picked one's values. **Clear all** shows how many are on, the search included. \`result\` is the number of items, under the list. \`empty\` says when nothing matches, with a way out. \`pinned\` fields keep their chip while empty: an option for lists where some filters must always show (off by default). In a panel the focus stays in its search: Up and Down move, Enter ticks an option or picks a field, Escape closes.

**When to use:** a list or table people come back to and narrow by several fields (stage, owner, region, close date), where the active filters must stay visible next to the results and the same sets are used again.
**When not to use:** one field with a few options (a Toggle Group or Tabs is lighter), a short list nobody filters twice, or a free-text search only (use a search field).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode, height = 360) => <div style={{ width: 720, minHeight: height }}>{node}</div>;
const base = { fields: DEAL_FIELDS, defaultViews: DEAL_VIEWS, labels: DEAL_LABELS, saveViews: true, 'aria-label': 'Deals' } satisfies Partial<FilterBarProps>;

/** A still state of the bar over the deals its filters keep (as in Figma, "of 148 deals"). */
function Still(props: Partial<FilterBarProps> & { rows?: number }) {
  const { rows, ...rest } = props;
  const deals = filterDeals(rest.defaultValue ?? {}, rest.defaultExclude ?? [], rest.defaultQuery).slice(0, rows);
  const count = Object.values(rest.defaultValue ?? {}).length;
  return (
    <FilterBar {...base} result={count || rest.defaultQuery ? `${deals.length} of 148 deals` : '148 deals'} empty={deals.length === 0} {...rest}>
      <DealsTable deals={deals} />
    </FilterBar>
  );
}

/** Pick a view, search, add filters, open a chip, switch is / is not, remove chips, Clear all, save the filters as a new view (it opens as a tab), or into a saved view. */
export const Playground: StoryObj = {
  render: function Render() {
    const [value, setValue] = useState<FilterBarValue>({});
    const [exclude, setExclude] = useState<string[]>([]);
    const [query, setQuery] = useState('');
    const [views, setViews] = useState(DEAL_VIEWS);
    const deals = filterDeals(value, exclude, query);
    return box(
      <FilterBar
        {...base}
        views={views}
        value={value}
        onValueChange={setValue}
        exclude={exclude}
        onExcludeChange={setExclude}
        query={query}
        onQueryChange={setQuery}
        onViewsChange={setViews}
        result={`${deals.length} of ${DEALS.length}`}
        empty={deals.length === 0}
      >
        <DealsTable deals={deals} />
      </FilterBar>,
      520,
    );
  },
};

/** Figma's Default: views as tabs, the search as a button, Add filter. */
export const Default: StoryObj = { render: () => box(<Still />) };

/** Figma's Filters on: one chip per field, Save view appears. */
export const FiltersOn: StoryObj = { render: () => box(<Still defaultValue={FILTERS_ON} />) };

/** Figma's Chip open: its values, is / is not, applied at once. */
export const ChipOpen: StoryObj = { render: () => box(<Still defaultValue={FILTERS_ON} defaultOpenField="stage" />, 440) };

/** Figma's Add filter: pick a field, its values open next. */
export const AddFilter: StoryObj = { render: () => box(<Still defaultValue={FILTERS_ON} defaultAdding defaultActive="owner" />, 400) };

/** Figma's No results: the filters hide every row, with a way out. */
export const NoResults: StoryObj = { render: () => box(<Still defaultValue={FILTERS_NONE} />) };

/** Figma's Saved view: its filters load as chips, nothing to save. */
export const SavedView: StoryObj = {
  render: () => box(<Still defaultView="closing" defaultValue={DEAL_VIEWS[2].value} defaultExclude={DEAL_VIEWS[2].exclude} />),
};

/** Figma's Search: the phrase stays in its field, next to the chips. */
export const Search: StoryObj = { render: () => box(<Still defaultValue={FILTERS_SEARCH} defaultQuery="helvetia" />) };

/** Save view on the first view: name the new view; it opens as a tab with the filters. */
export const NameView: StoryObj = { render: () => box(<Still defaultValue={FILTERS_ON} defaultNaming="save" defaultViewName="DACH pipeline" />, 400) };

/** Figma's Save view: the new view keeps the filters and the search. */
export const FiltersAndSearch: StoryObj = {
  render: () => box(<Still defaultValue={FILTERS_SEARCH} defaultQuery="helvetia" defaultNaming="save" defaultViewName="DACH pipeline" />, 400),
};

/** Figma's On a saved view: Save keeps the filters in it, Save as new view makes another. */
export const SaveIntoView: StoryObj = { render: () => box(<Still defaultView="mine" defaultValue={FILTERS_ON} />) };

/** Figma's Optional: pinned fields (`pinned`) stay in the bar, empty or not. */
export const PinnedFields: StoryObj = { render: () => box(<Still fields={PINNED_FIELDS} defaultView="mine" defaultValue={DEAL_VIEWS[1].value} />) };

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 720px)', gap: 40, alignItems: 'start' }}>
          {box(<Still defaultValue={FILTERS_ON} defaultOpenField="stage" />, 440)}
          {box(<Still defaultValue={FILTERS_NONE} />)}
        </div>
      ))}
    </div>
  ),
};
