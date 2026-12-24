import { CustomerUpdatePreview } from '../../../packages/react/src/ChangePreview/ChangePreview.fixtures';
import type { Renderer } from './types';

const START = { Working: 'running', Ready: 'ready', 'One left out': 'one-left', Applied: 'applied' } as const;

// Maps the Sort UI 2.0 pattern "Change Preview" (8096:15332) to code: the four state cards, 460 px wide.
export const renderChangePreview: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 460 }}>
      <CustomerUpdatePreview start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
