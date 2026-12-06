import { DelegateBoard } from '@helloantek/ds-react';
import { AUTO_AGENTS, BLOCKED_TASKS, MANUAL_AGENTS, MANUAL_TASKS } from '../../../packages/react/src/DelegateBoard/DelegateBoard.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Delegate Board" (6358:4818) to code: Manual, Dragging onto Writer (the task picked up
// with the keyboard, over Writer), Auto on and A task no agent can take, 640 px wide as drawn.
export const renderDelegateBoard: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Auto' ? (
        <DelegateBoard tasks={[]} agents={AUTO_AGENTS} queuedCost="$5.30" defaultAuto />
      ) : p.State === 'Blocked' ? (
        <DelegateBoard tasks={BLOCKED_TASKS} agents={AUTO_AGENTS} queuedCost="$5.30" defaultAuto />
      ) : (
        <DelegateBoard tasks={MANUAL_TASKS} agents={MANUAL_AGENTS} queuedCost="$4.80" defaultPicked={p.State === 'Dragging' ? { task: 'tickets', agent: 'writer' } : null} />
      )}
    </div>
  </div>
);
