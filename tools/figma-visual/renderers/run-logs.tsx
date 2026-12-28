import { NightlySync } from '../../../packages/react/src/RunLogs/RunLogs.fixtures';
import type { Renderer } from './types';

const START = { Streaming: 'streaming', 'Errors only': 'errors', 'Scrolled up': 'scrolled', Search: 'search', 'No match': 'empty' } as const;

// Maps the Sort UI 2.0 pattern "Run Logs" (8133:15709) to code: the five state cards, 640 px wide.
export const renderRunLogs: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <NightlySync start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
