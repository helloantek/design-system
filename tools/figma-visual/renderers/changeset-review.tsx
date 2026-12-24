import { VatRoundingReview } from '../../../packages/react/src/ChangesetReview/ChangesetReview.fixtures';
import type { Renderer } from './types';

const START = { Reviewing: 'reviewing', Rejected: 'rejected', 'All decided': 'decided', Applied: 'applied' } as const;

// Maps the Sort UI 2.0 pattern "Changeset Review" (8098:15449) to code: the four state cards, 640 px wide.
export const renderChangesetReview: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <VatRoundingReview start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
