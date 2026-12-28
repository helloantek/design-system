import { December } from '../../../packages/react/src/TokenBudget/TokenBudget.fixtures';
import type { Renderer } from './types';

const STATE = { Agents: 'agents', 'Alert at 55%': 'alert-55', Over: 'over', Teams: 'teams' } as const;

// Maps the Sort UI 2.0 pattern "Token Budget" (8136:16462) to code: the four state cards, 560 px wide.
export const renderTokenBudget: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 560 }}>
      <December state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
