import { Exchange } from '../../../packages/react/src/BranchSwitcher/BranchSwitcher.fixtures';
import type { Renderer } from './types';

const STATE = { Latest: 'latest', Earlier: 'earlier', Writing: 'writing', 'Message Edit': 'edit', 'Message Edit unchanged': 'unchanged' } as const;

// Maps the Sort UI 2.0 pattern "Branch Switcher" (8470:19357) to code: the five state cards, 500 px wide.
export const renderBranchSwitcher: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <Exchange moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
