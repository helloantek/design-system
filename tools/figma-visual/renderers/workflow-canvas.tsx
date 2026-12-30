import { TicketReplies } from '../../../packages/react/src/WorkflowCanvas/WorkflowCanvas.fixtures';
import type { Renderer } from './types';

const STATE = { Finished: 'finished', Running: 'running', Stopped: 'stopped', 'Plan B, selected': 'planb' } as const;

// Maps the Sort UI 2.0 pattern "Workflow Canvas" (8302:17760) to code: the four state cards, 792 px wide.
export const renderWorkflowCanvas: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 792 }}>
      <TicketReplies state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
