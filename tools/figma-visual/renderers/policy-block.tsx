import { OutboundEmailBlock } from '../../../packages/react/src/PolicyBlock/PolicyBlock.fixtures';
import type { Renderer } from './types';

const START = { 'In chat': 'blocked', Asked: 'asked', Approved: 'approved', Declined: 'declined' } as const;

// Maps the Sort UI 2.0 pattern "Policy Block" (8092:15038) to code: the four state cards, 460 px wide.
export const renderPolicyBlock: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 460 }}>
      <OutboundEmailBlock start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
