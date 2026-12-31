import { Order } from '../../../packages/react/src/BrowserFrame/BrowserFrame.fixtures';
import type { Renderer } from './types';

const STATE = { Live: 'live', Loading: 'loading', Paused: 'paused', Failed: 'failed' } as const;

// Maps the Sort UI 2.0 pattern "Browser Frame" (8375:18524) to code: the four state frames, 560 px wide. Figma's Live
// frame includes the pulse rings, 6 px round the window: the renderer gives it that room (`data-figma-frame`).
export const renderBrowserFrame: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div data-figma-frame="" style={{ width: 560, padding: p.State === 'Live' ? 6 : 0 }}>
      <Order moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
