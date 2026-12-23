import { PricingThread } from '../../../packages/react/src/CommentThread/CommentThread.fixtures';
import type { Renderer } from './types';

const START = { Working: 'working', Done: 'done', Opened: 'opened', 'Typing @': 'mention' } as const;

// Maps the Sort UI 2.0 pattern "Comment Thread" (6749:12545) to code: the four state cards, 400 px wide.
export const renderCommentThread: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 400 }}>
      <PricingThread start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
