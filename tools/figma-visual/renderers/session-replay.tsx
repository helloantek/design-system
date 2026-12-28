import { InvoiceReplay } from '../../../packages/react/src/SessionReplay/SessionReplay.fixtures';
import type { Renderer } from './types';

const START = { Paused: { start: 7 }, Playing: { start: 13, speed: 2, still: true }, 'On a failure': { start: 18 }, Ended: { start: 23 } } as const;

// Maps the Sort UI 2.0 pattern "Session Replay" (8135:15837) to code: the four state cards, 640 px wide.
export const renderSessionReplay: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <InvoiceReplay {...START[p.State as keyof typeof START]} />
    </div>
  </div>
);
