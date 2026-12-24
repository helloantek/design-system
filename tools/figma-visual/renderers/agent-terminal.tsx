import { BillingMigration } from '../../../packages/react/src/AgentTerminal/AgentTerminal.fixtures';
import type { Renderer } from './types';

const START = { Waiting: 'waiting', Running: 'running', Denied: 'denied', Failed: 'failed' } as const;

// Maps the Sort UI 2.0 pattern "Agent Terminal" (8097:15404) to code: the four state cards, 500 px wide.
export const renderAgentTerminal: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <BillingMigration start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
