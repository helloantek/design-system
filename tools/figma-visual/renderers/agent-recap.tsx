import { AgentRecap } from '@helloantek/ds-react';
import { ACTED, AXIS, NIGHT, QUIET, QUIET_NIGHT, SINCE, SPAN } from '../../../packages/react/src/AgentRecap/AgentRecap.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Recap" (6402:6436) to code: Recap, Hovering a peak, Acted on a card and Quiet
// night, 640 px wide as drawn.
export const renderAgentRecap: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Hovering a peak' ? (
        <AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={NIGHT} defaultPeak="sync" />
      ) : p.State === 'Acted on a card' ? (
        <AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={ACTED} />
      ) : p.State === 'Quiet night' ? (
        <AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={QUIET_NIGHT} quiet={QUIET} />
      ) : (
        <AgentRecap since={SINCE} span={SPAN} axis={AXIS} items={NIGHT} />
      )}
    </div>
  </div>
);
