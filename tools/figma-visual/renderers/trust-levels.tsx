import { SupportTrustLevels } from '../../../packages/react/src/TrustLevels/TrustLevels.fixtures';
import type { Renderer } from './types';

const START = { 'Per action': 'saved', 'If risky, explained': 'risky', Changed: 'changed' } as const;

// Maps the Sort UI 2.0 pattern "Trust Levels" (8090:14550) to code: the three state cards, 560 px wide.
export const renderTrustLevels: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 560 }}>
      <SupportTrustLevels start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
