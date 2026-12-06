import { AgentLanes } from '@helloantek/ds-react';
import { FAILED, IDLE, LIVE } from '../../../packages/react/src/AgentLanes/AgentLanes.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Lanes" (6377:5631) to code: Live, Waiting block opened, A block failed and All
// idle, 640 px wide as drawn. Opened, the frame reaches down to the bottom of the question under the card.
const STATES = { Live: LIVE, Opened: LIVE, Failed: FAILED, Idle: IDLE };

export const renderAgentLanes: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div className="lanes-frame" style={{ width: 640, paddingBottom: p.State === 'Opened' ? 53 : 0 }}>
      <AgentLanes lanes={STATES[p.State as keyof typeof STATES]} defaultOpened={p.State === 'Opened' ? 'rotate' : null} />
    </div>
  </div>
);
