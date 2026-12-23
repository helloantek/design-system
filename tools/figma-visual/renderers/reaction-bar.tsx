import { PostReactions, ReactionPost } from '../../../packages/react/src/ReactionBar/ReactionBar.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Reaction Bar" (6757:12888) to code: the bar of each state (280 px when compact) and
// the post card around it.
export const renderReactionBar: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: p.State === 'Compact' ? 280 : 360 }}>
      {p.State === 'In a post' ? <ReactionPost /> : <PostReactions start={p.State === 'Liked' ? 'liked' : p.State === 'Compact' ? 'compact' : 'default'} />}
    </div>
  </div>
);
