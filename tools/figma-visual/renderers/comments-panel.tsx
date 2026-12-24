import { PricingComments } from '../../../packages/react/src/CommentsPanel/CommentsPanel.fixtures';
import type { Renderer } from './types';

const START = { All: 'all', Edits: 'edits', 'Empty tab': 'empty' } as const;

// Maps the Sort UI 2.0 pattern "Comments Panel" (6752:12729) to code: the three state cards, 380 px wide.
export const renderCommentsPanel: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 380 }}>
      <PricingComments start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
