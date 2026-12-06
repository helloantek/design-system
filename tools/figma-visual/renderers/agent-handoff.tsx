import { AgentHandoff } from '@helloantek/ds-react';
import { AGENTS, HANDOFFS, NARROW_AGENTS, NARROW_HANDOFFS } from '../../../packages/react/src/AgentHandoff/AgentHandoff.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Handoff" (6157:3856) to code: the Relay of the Overview, Opened (Refund reply
// macro open) and Narrow frames.
export const renderAgentHandoff: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    {p.State === 'Narrow' ? (
      <AgentHandoff agents={NARROW_AGENTS} handoffs={NARROW_HANDOFFS} narrow />
    ) : (
      <AgentHandoff agents={AGENTS} handoffs={HANDOFFS} defaultOpened={p.State === 'Opened' ? 'refund' : undefined} onGive={() => {}} onAddBack={() => {}} />
    )}
  </div>
);
