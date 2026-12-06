import { AgentCursors } from '@helloantek/ds-react';
import { ACCEPTED, AGENTS, AT_WORK, COMMENTS, CURSORS, PATH, SUGGESTED } from '../../../packages/react/src/AgentCursors/AgentCursors.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Cursors" (6365:5231) to code: Agents at work, Suggestion opened, Comment beside
// the page and All accepted, 600 px wide as drawn. The comment hangs past the card; the check compares the card.
export const renderAgentCursors: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: '8px 72px 8px 8px', background: 'var(--ds-background)' }}>
    <div style={{ width: 600 }}>
      {p.State === 'Suggestion' ? (
        <AgentCursors path={PATH} agents={AGENTS} blocks={SUGGESTED} cost="$1.00" defaultOpenSuggestion="plan" />
      ) : p.State === 'Comment' ? (
        <AgentCursors path={PATH} agents={AGENTS} blocks={ACCEPTED} comments={COMMENTS} cost="$0.40" />
      ) : p.State === 'Accepted' ? (
        <AgentCursors path={PATH} agents={AGENTS} blocks={ACCEPTED} done />
      ) : (
        <AgentCursors path={PATH} agents={AGENTS} blocks={AT_WORK} cursors={CURSORS} cost="$1.00" />
      )}
    </div>
  </div>
);
