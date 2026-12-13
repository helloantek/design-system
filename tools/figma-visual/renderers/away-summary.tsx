import { AwaySummary } from '@helloantek/ds-react';
import { ACTED, AWAY, ITEMS, MORE } from '../../../packages/react/src/AwaySummary/AwaySummary.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Away Summary" (6402:7109) to code: the card (Card in the thread, Acted on a row) and
// the divider it folds into (Folded after Got it, Nothing new), 568 px wide as drawn in the thread.
export const renderAwaySummary: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 568 }}>
      {p.State === 'Acted on a row' ? (
        <AwaySummary away={AWAY} items={ACTED} moreText={MORE} />
      ) : p.State === 'Folded after Got it' ? (
        <AwaySummary away={AWAY} items={ITEMS} moreText={MORE} defaultFolded />
      ) : p.State === 'Nothing new' ? (
        <AwaySummary away="40m" items={[]} defaultFolded />
      ) : (
        <AwaySummary away={AWAY} items={ITEMS} moreText={MORE} />
      )}
    </div>
  </div>
);
