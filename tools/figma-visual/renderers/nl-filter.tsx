import { Deals } from '../../../packages/react/src/NLFilter/NLFilter.fixtures';
import type { Renderer } from './types';

const STATE = { Empty: 'empty', Reading: 'reading', Read: 'read', Edit: 'edit' } as const;

// Maps the Sort UI 2.0 pattern "NL Filter" (8379:18943) to code: the four state cards, 640 px wide.
export const renderNLFilter: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <Deals moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
