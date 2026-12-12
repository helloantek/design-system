import { RootCauseTree } from '@helloantek/ds-react';
import { FOUND, INVESTIGATING, NEEDS, STUCK } from '../../../packages/react/src/RootCauseTree/RootCauseTree.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Root Cause Tree" (6397:6135) to code: Investigating, Root cause found, Hypothesis
// opened and Stuck, needs you, 640 px wide as drawn.
export const renderRootCauseTree: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Root cause found' ? (
        <RootCauseTree failure={FOUND} />
      ) : p.State === 'Hypothesis opened' ? (
        <RootCauseTree failure={INVESTIGATING} defaultOpen="stripe" />
      ) : p.State === 'Stuck, needs you' ? (
        <RootCauseTree failure={STUCK} needs={NEEDS} />
      ) : (
        <RootCauseTree failure={INVESTIGATING} defaultOpen="coupon" />
      )}
    </div>
  </div>
);
