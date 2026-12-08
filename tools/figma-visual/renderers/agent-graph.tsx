import { AgentGraph } from '@helloantek/ds-react';
import { LIVE, NEEDS_YOU, QUIET } from '../../../packages/react/src/AgentGraph/AgentGraph.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Graph" (6501:7853) to code: Live, Agent selected, Needs you and a failed call,
// and Quiet, 672 px wide as drawn.
export const renderAgentGraph: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 672 }}>
      {p.State === 'Selected' ? (
        <AgentGraph {...LIVE} defaultSelected="coder" />
      ) : p.State === 'Needs you' ? (
        <AgentGraph {...NEEDS_YOU} />
      ) : p.State === 'Quiet' ? (
        <AgentGraph {...QUIET} />
      ) : (
        <AgentGraph {...LIVE} />
      )}
    </div>
  </div>
);
