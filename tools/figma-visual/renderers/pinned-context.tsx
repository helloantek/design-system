import { Pinned } from '../../../packages/react/src/PinnedContext/PinnedContext.fixtures';
import type { Renderer } from './types';

const STATE = { Empty: 'empty', Pinned: 'pinned', Used: 'used', Editing: 'editing', Unpinned: 'unpinned' } as const;

// Maps the Sort UI 2.0 pattern "Pinned Context" (8480:20677) to code: 500 px cards. Editing draws the field focused.
export const renderPinnedContext: Renderer = (p) => (
  <div id="target" ref={(el) => el?.querySelector('input')?.focus()} style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <Pinned moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
