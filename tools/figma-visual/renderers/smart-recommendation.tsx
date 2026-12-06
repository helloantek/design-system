import { SmartRecommendation } from '@helloantek/ds-react';
import { PLANS } from '../../../packages/react/src/SmartRecommendation/SmartRecommendation.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Smart Recommendation" (6157:3968) to code: the card of the Suggested, Alternatives,
// Alternative picked, Accepted and Folded frames. In the Alternatives frame the menu is open, its first item under the
// pointer (the manifest's `hover`).
export const renderSmartRecommendation: Renderer = (p) => (
  <div id="target" style={{ width: 440, minHeight: p.State === 'Alternatives' ? 260 : undefined, padding: 8, background: 'var(--ds-background)' }}>
    <SmartRecommendation
      options={PLANS}
      defaultValue={p.State === 'Alternative picked' ? 'team-yearly' : undefined}
      defaultAccepted={p.State === 'Accepted'}
      defaultOpen={p.State !== 'Folded'}
      defaultMenuOpen={p.State === 'Alternatives'}
    />
  </div>
);
