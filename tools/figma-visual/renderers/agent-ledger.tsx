import { AgentLedger } from '@helloantek/ds-react';
import { AGENT, CHANGES, NOTICE, UNDONE } from '../../../packages/react/src/AgentLedger/AgentLedger.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Ledger" (6400:6355) to code: Changes, Pointing at Undo, Undone and Empty,
// 600 px wide as drawn.
export const renderAgentLedger: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 600 }}>
      {p.State === 'Pointing at Undo' ? (
        <AgentLedger agent={AGENT} changes={CHANGES} defaultConfirming="price" />
      ) : p.State === 'Undone' ? (
        <AgentLedger agent={AGENT} changes={UNDONE} notice={NOTICE} />
      ) : p.State === 'Empty' ? (
        <AgentLedger agent={AGENT} changes={[]} />
      ) : (
        <AgentLedger agent={AGENT} changes={CHANGES} />
      )}
    </div>
  </div>
);
