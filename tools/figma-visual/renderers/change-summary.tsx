import { ChangeSummary } from '@helloantek/ds-react';
import { NOT_ENOUGH, QUIET, WEEK } from '../../../packages/react/src/ChangeSummary/ChangeSummary.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Change Summary" (6457:7402) to code: the four state cards, 500 px wide.
export const renderChangeSummary: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      {p.State === 'A quiet week' ? (
        <ChangeSummary period="Last week" changes={QUIET} />
      ) : p.State === 'Not enough data' ? (
        <ChangeSummary period="This week" changes={[]} empty={NOT_ENOUGH} />
      ) : (
        <ChangeSummary period="This week" changes={WEEK} defaultOpen={p.State === 'A row opened' ? 'tickets' : null} />
      )}
    </div>
  </div>
);
