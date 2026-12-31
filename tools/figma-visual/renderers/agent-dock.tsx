import { Dock, Pill } from '../../../packages/react/src/AgentDock/AgentDock.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Dock" (8377:18749) to code: the dock folded in its corner, open and after
// Approve, and the Live Pill in its app header running, open and done.
export const renderAgentDock: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div data-figma-frame="">
      {p.Kind === 'Dock' ? <Dock moment={p.State.toLowerCase() as 'folded' | 'open' | 'approved'} /> : <Pill moment={p.State.toLowerCase() as 'running' | 'open' | 'done'} />}
    </div>
  </div>
);
