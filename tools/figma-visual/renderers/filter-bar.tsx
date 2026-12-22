import { FilterBar, type FilterBarProps } from '@helloantek/ds-react';
import { DEAL_FIELDS, DEAL_LABELS, DEAL_VIEWS, DealsTable, FILTERS_NONE, FILTERS_ON, PINNED_FIELDS, filterDeals } from '../../../packages/react/src/FilterBar/FilterBar.fixtures';
import type { Renderer } from './types';

/** A still state of the bar over the deals its filters keep, "N of 148" as in Figma. */
function Still(props: Partial<FilterBarProps>) {
  const deals = filterDeals(props.defaultValue ?? {}, props.defaultExclude ?? []);
  const count = Object.values(props.defaultValue ?? {}).length;
  return (
    <FilterBar
      fields={DEAL_FIELDS}
      views={DEAL_VIEWS}
      labels={DEAL_LABELS}
      onAddView={() => {}}
      onSaveView={() => {}}
      aria-label="Deals"
      result={count ? `${deals.length} of 148` : '148 deals'}
      empty={deals.length === 0}
      {...props}
    >
      <DealsTable deals={deals} />
    </FilterBar>
  );
}

// Maps the Sort UI 2.0 pattern "Filter Bar" (7889:13183) to code: the List card of each state, 720 px wide, and the two
// panels (a chip's values, Add filter's fields) where Figma draws them, under their trigger.
export const renderFilterBar: Renderer = (p) => (
  <div id="target" style={{ width: 720, minHeight: 440, padding: 8, background: 'var(--ds-background)' }}>
    {p.State === 'Filters on' ? (
      <Still defaultValue={FILTERS_ON} />
    ) : p.State === 'Chip open' ? (
      <Still defaultValue={FILTERS_ON} defaultOpenField="stage" />
    ) : p.State === 'Add filter' ? (
      <Still defaultValue={FILTERS_ON} defaultAdding defaultActive="owner" />
    ) : p.State === 'No results' ? (
      <Still defaultValue={FILTERS_NONE} />
    ) : p.State === 'Saved view' ? (
      <Still defaultView="closing" defaultValue={DEAL_VIEWS[2].value} defaultExclude={DEAL_VIEWS[2].exclude} />
    ) : p.State === 'Optional pinned' ? (
      <Still fields={PINNED_FIELDS} defaultView="mine" defaultValue={DEAL_VIEWS[1].value} />
    ) : (
      <Still />
    )}
  </div>
);
