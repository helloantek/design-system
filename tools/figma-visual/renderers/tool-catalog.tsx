import { SupportTools } from '../../../packages/react/src/ToolCatalog/ToolCatalog.fixtures';
import type { Renderer } from './types';

const STATE = { 'As saved': 'default', Changed: 'changed', Searching: 'search', Saved: 'saved' } as const;

// Maps the Sort UI 2.0 pattern "Tool Catalog" (8298:17388) to code: the four state cards, 500 px wide.
export const renderToolCatalog: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <SupportTools state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
