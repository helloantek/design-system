import { BreakdownChart } from '@helloantek/ds-react';
import { EMPTY, MEASURES, PRIORITIES, SEGMENT_OPTIONS, SLICES, STATUSES, TOTALS } from '../../../packages/react/src/BreakdownChart/BreakdownChart.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Breakdown Chart" (6455:7027) to code: the four state cards, 560 px wide.
export const renderBreakdownChart: Renderer = (p) => {
  const base = { title: 'Sprint 24', unit: 'tasks', measures: MEASURES, slices: SLICES, segmentOptions: SEGMENT_OPTIONS, sliceLabel: 'Status', measureLabel: 'Tasks', defaultMeasure: 'count', defaultSlice: 'status' };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 560 }}>
        {p.State === 'No segment' ? (
          <BreakdownChart {...base} defaultSegmentBy="none" rows={TOTALS} />
        ) : p.State === 'Empty sprint' ? (
          <BreakdownChart {...base} defaultSegmentBy="none" rows={EMPTY} max={100} empty="No tasks in this sprint yet" />
        ) : (
          <BreakdownChart {...base} defaultSegmentBy="priority" segments={PRIORITIES} rows={STATUSES} defaultActive={p.State === 'Hovering a bar' ? 'done' : null} />
        )}
      </div>
    </div>
  );
};
