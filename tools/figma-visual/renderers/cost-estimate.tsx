import { TicketsEstimate } from '../../../packages/react/src/CostEstimate/CostEstimate.fixtures';
import type { Renderer } from './types';

const STATE = { Estimating: 'estimating', Ready: 'ready', 'Another model': 'another', 'Over the credits': 'over' } as const;

// Maps the Sort UI 2.0 pattern "Cost Estimate" (8136:15990) to code: the four state cards, 500 px wide.
export const renderCostEstimate: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <TicketsEstimate state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
