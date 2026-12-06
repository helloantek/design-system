import { AgentFleet } from '@helloantek/ds-react';
import { AGENTS } from '../../../packages/react/src/AgentFleet/AgentFleet.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Fleet" (6321:4407) to code: the Fleet card (600 px), Release manager and Launch
// lead opened (640 px) and the Empty card, as drawn.
export const renderAgentFleet: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: p.State === 'Failed' || p.State === 'Needs you' ? 640 : 600 }}>
      <AgentFleet agents={p.State === 'Empty' ? [] : AGENTS} cost={p.State === 'Empty' ? undefined : '$4.80'} defaultOpened={p.State === 'Failed' ? 'release' : p.State === 'Needs you' ? 'launch' : null} />
    </div>
  </div>
);
