import { DealDesk } from '../../../packages/react/src/AgentBuilder/AgentBuilder.fixtures';
import type { Renderer } from './types';

const STATE = { 'Setting up': 'setup', Testing: 'testing', Answered: 'answered', 'A tool off': 'tool-off' } as const;

// Maps the Sort UI 2.0 pattern "Agent Builder" (8297:17047) to code: the four state cards, 792 px wide.
export const renderAgentBuilder: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 792 }}>
      <DealDesk state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
