import { FilterChip } from '@helloantek/ds-react';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 component "Filter Chip" (7889:13377) to code: State Applied, Open and Empty.
export const renderFilterChip: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    {p.State === 'Empty' ? (
      <FilterChip state="empty" field="Stage is" />
    ) : (
      <FilterChip state={p.State === 'Open' ? 'open' : 'applied'} field="Stage is" values="Qualified, Proposal sent" onRemove={() => {}} aria-expanded={p.State === 'Open'} />
    )}
  </div>
);
