import { ProgressTracker } from '@helloantek/ds-react';
import { ALL_DONE, STEPS, TWO_DONE } from '../../../packages/react/src/ProgressTracker/ProgressTracker.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Progress Tracker" (6703:10216) to code: the four state cards, 360 px wide (folded, 240 px).
export const renderProgressTracker: Renderer = (p) => {
  const base = { title: 'Getting started', steps: STEPS };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 360 }}>
        {p.State === 'Just started' ? (
          <ProgressTracker {...base} />
        ) : p.State === 'All done' ? (
          <ProgressTracker {...base} defaultDone={ALL_DONE} />
        ) : p.State === 'Folded' ? (
          <ProgressTracker {...base} defaultDone={TWO_DONE} defaultFolded />
        ) : (
          <ProgressTracker {...base} defaultDone={TWO_DONE} />
        )}
      </div>
    </div>
  );
};
