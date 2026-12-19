import { FilterMenu } from '@helloantek/ds-react';
import { DEAL_EMPTY, DEAL_FILTERS, FILTERS_ON, FILTERS_SEVERAL } from '../../../packages/react/src/FilterMenu/FilterMenu.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Filter Menu" (6731:12018) to code: the open card of each state, 380 px wide, under its
// button at the button's start, and the button itself with its count.
export const renderFilterMenu: Renderer = (p) => {
  const base = { groups: DEAL_FILTERS, labels: { empty: DEAL_EMPTY } };
  return (
    <div id="target" style={{ width: 400, height: 470, padding: 8, background: 'var(--ds-background)' }}>
      {p.State === 'Nothing on' ? (
        <FilterMenu {...base} defaultOpen />
      ) : p.State === 'Several in one group' ? (
        <FilterMenu {...base} defaultValue={FILTERS_SEVERAL} defaultOpenGroup="region" defaultOpen />
      ) : p.State === 'Button' ? (
        <FilterMenu {...base} defaultValue={FILTERS_ON} />
      ) : (
        <FilterMenu {...base} defaultValue={FILTERS_ON} defaultOpenGroup="stage" defaultActive="stage:proposal" defaultOpen />
      )}
    </div>
  );
};
