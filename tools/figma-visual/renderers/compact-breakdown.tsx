import { CompactBreakdown } from '@helloantek/ds-react';
import { LAST_30, LAST_90, money, NOTHING, PERIODS } from '../../../packages/react/src/CompactBreakdown/CompactBreakdown.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Compact Breakdown" (6457:7087) to code: the four state cards, 380 px wide.
export const renderCompactBreakdown: Renderer = (p) => {
  const base = { title: 'Revenue by channel', caption: 'Total revenue', periods: PERIODS, format: money };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 380 }}>
        {p.State === 'Last 90 days, falling' ? (
          <CompactBreakdown {...base} defaultPeriod="90d" value="$161,200" change="−3.4%" falling parts={LAST_90} />
        ) : p.State === 'Nothing yet' ? (
          <CompactBreakdown {...base} defaultPeriod="7d" value="$0" parts={NOTHING} empty="No revenue in this period" footer="Waiting for the first sale" />
        ) : (
          <CompactBreakdown {...base} defaultPeriod="30d" value="$57,600" change="+8.1%" parts={LAST_30} defaultActive={p.State === 'Hovering a part' ? 'social' : null} />
        )}
      </div>
    </div>
  );
};
