import { TraceWaterfall } from '@helloantek/ds-react';
import { DONE, FOLDED, LIVE, LIVE_NOW, TASK } from '../../../packages/react/src/TraceWaterfall/TraceWaterfall.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Trace Waterfall" (6387:5645) to code: Live, Failed call opened, Done and Branch
// folded, 640 px wide as drawn.
export const renderTraceWaterfall: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Failed call opened' ? (
        <TraceWaterfall task={TASK} root={LIVE} now={LIVE_NOW} defaultFolded={FOLDED} defaultSelected="tests" />
      ) : p.State === 'Done' ? (
        <TraceWaterfall task={TASK} root={DONE} defaultFolded={FOLDED} />
      ) : p.State === 'Branch folded' ? (
        <TraceWaterfall task={TASK} root={DONE} defaultFolded={[...FOLDED, 'coder']} />
      ) : (
        <TraceWaterfall task={TASK} root={LIVE} now={LIVE_NOW} defaultFolded={FOLDED} />
      )}
    </div>
  </div>
);
