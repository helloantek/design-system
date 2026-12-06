import { AgentQueue } from '@helloantek/ds-react';
import { DRAINED, FAILED, LIVE, PAUSED } from '../../../packages/react/src/AgentQueue/AgentQueue.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Queue" (6379:5635) to code: Live, Paused by a rate limit, A job failed and
// Drained, 640 px wide as drawn.
const STATES = { Live: LIVE, Paused: PAUSED, Failed: FAILED, Drained: DRAINED };

export const renderAgentQueue: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <AgentQueue {...STATES[p.State as keyof typeof STATES]} />
    </div>
  </div>
);
