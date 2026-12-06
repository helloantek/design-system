import { FanoutGrid } from '@helloantek/ds-react';
import { ALL_DONE, FINISHED_WITH_FAILURES, RUNNING } from '../../../packages/react/src/FanoutGrid/FanoutGrid.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Fan-out Grid" (6355:4789) to code: Running, Hovering a failed task, Finished with
// failures and All done, 600 px wide as drawn. Hovering, the frame reaches down to the bottom of the card that hangs
// 6 px below the grid.
export const renderFanoutGrid: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div className="fanout-frame" style={{ width: 600, paddingBottom: p.State === 'Hovering' ? 6 : 0 }}>
      {p.State === 'Finished' ? (
        <FanoutGrid job="Enrich 240 leads" tasks={FINISHED_WITH_FAILURES} cost="$3.08" />
      ) : p.State === 'Done' ? (
        <FanoutGrid job="Enrich 240 leads" tasks={ALL_DONE} cost="$3.11" duration="2m 14s" />
      ) : (
        <FanoutGrid job="Enrich 240 leads" tasks={RUNNING} cost="$1.77" left="~8.6s left" defaultOpened={p.State === 'Hovering' ? 'lead-58' : null} />
      )}
    </div>
  </div>
);
