import { SendInvoice } from '../../../packages/react/src/RetryTimeline/RetryTimeline.fixtures';
import type { Renderer } from './types';

const START = { 'Counting down': 'counting', Held: 'held', Trying: 'trying', Recovered: 'recovered', 'Gave up': 'gave-up' } as const;

// Maps the Sort UI 2.0 pattern "Retry Timeline" (8135:16471) to code: the five state cards, 560 px wide.
export const renderRetryTimeline: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 560 }}>
      <SendInvoice start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
