import { InvoiceCollector } from '../../../packages/react/src/AutomationCard/AutomationCard.fixtures';
import type { Renderer } from './types';

const STATE = { On: 'on', Running: 'running', Paused: 'paused', Error: 'error' } as const;

// Maps the Sort UI 2.0 pattern "Automation Card" (8300:17683) to code: the four state cards, 440 px wide.
export const renderAutomationCard: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 440 }}>
      <InvoiceCollector status={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
