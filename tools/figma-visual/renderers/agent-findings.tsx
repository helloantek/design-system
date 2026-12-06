import { AgentFindings } from '@helloantek/ds-react';
import { CHECKING, CLEAN, DONE, DONE_FEED, FEED, OPENED, OPENED_FEED } from '../../../packages/react/src/AgentFindings/AgentFindings.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Findings" (6368:5354) to code: Checking, Finding opened, Done with findings and
// Clean, 600 px wide as drawn.
export const renderAgentFindings: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 600 }}>
      {p.State === 'Opened' ? (
        <AgentFindings agents={OPENED} findings={OPENED_FEED} defaultOpenFinding="supply" />
      ) : p.State === 'Done' ? (
        <AgentFindings agents={DONE} findings={DONE_FEED} />
      ) : p.State === 'Clean' ? (
        <AgentFindings agents={CLEAN} />
      ) : (
        <AgentFindings agents={CHECKING} findings={FEED} />
      )}
    </div>
  </div>
);
