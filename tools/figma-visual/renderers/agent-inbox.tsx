import { AgentInbox } from '@helloantek/ds-react';
import { TASKS } from '../../../packages/react/src/AgentInbox/AgentInbox.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Inbox" (6318:4181) to code: the Board, the waiting and the failed task opened,
// the List and the Empty card, 628 px wide as drawn.
export const renderAgentInbox: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 628 }}>
      <AgentInbox
        tasks={p.State === 'Empty' ? [] : TASKS}
        defaultView={p.State === 'List' ? 'list' : 'board'}
        defaultOpened={p.State === 'Waiting' ? 'renewals' : p.State === 'Failed' ? 'crm' : null}
      />
    </div>
  </div>
);
