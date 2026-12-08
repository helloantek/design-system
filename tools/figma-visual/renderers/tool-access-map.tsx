import { ToolAccessMap } from '@helloantek/ds-react';
import { FAILED, NOT_STARTED, OPENED, RUNNING } from '../../../packages/react/src/ToolAccessMap/ToolAccessMap.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Tool Access Map" (6371:5521) to code: Running, Tool opened, A call failed and Not
// started, 640 px wide as drawn.
export const renderToolAccessMap: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Opened' ? (
        <ToolAccessMap agents={OPENED} defaultAgent="coder" defaultOpenTool="github" />
      ) : p.State === 'Failed' ? (
        <ToolAccessMap agents={FAILED} defaultAgent="coder" />
      ) : p.State === 'Not started' ? (
        <ToolAccessMap agents={NOT_STARTED} defaultAgent="coder" />
      ) : (
        <ToolAccessMap agents={RUNNING} defaultAgent="coder" />
      )}
    </div>
  </div>
);
