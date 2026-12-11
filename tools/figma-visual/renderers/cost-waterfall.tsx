import { CostWaterfall } from '@helloantek/ds-react';
import { DONE, FOLDED, RUNNING, RUNNING_SCALE, TASK } from '../../../packages/react/src/CostWaterfall/CostWaterfall.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Cost Waterfall" (6389:5776) to code: Cost, Top step opened, Tokens and Running, 640 px
// wide as drawn.
export const renderCostWaterfall: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Top step opened' ? (
        <CostWaterfall task={TASK} steps={DONE} defaultFolded={FOLDED} defaultOpened="write" />
      ) : p.State === 'Tokens' ? (
        <CostWaterfall task={TASK} steps={DONE} defaultFolded={FOLDED} defaultView="tokens" />
      ) : p.State === 'Running' ? (
        <CostWaterfall task={TASK} steps={RUNNING} defaultFolded={FOLDED} scale={RUNNING_SCALE} />
      ) : (
        <CostWaterfall task={TASK} steps={DONE} defaultFolded={FOLDED} />
      )}
    </div>
  </div>
);
