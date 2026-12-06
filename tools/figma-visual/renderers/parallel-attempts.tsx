import { ParallelAttempts } from '@helloantek/ds-react';
import { FINISHED, MIXED, RACING, SUMMARY, TASK } from '../../../packages/react/src/ParallelAttempts/ParallelAttempts.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Parallel Attempts" (6157:3552) to code: the card of the Racing, Mixed, Finished
// (the best picked) and Switched (C picked) frames.
export const renderParallelAttempts: Renderer = (p) => {
  const attempts = { Racing: RACING, Mixed: MIXED }[p.State] ?? FINISHED;
  const cost = { Racing: '$0.29', Mixed: '$0.53' }[p.State] ?? '$0.54';
  return (
    <div id="target" style={{ width: 640, padding: 8, background: 'var(--ds-background)' }}>
      <ParallelAttempts task={TASK} attempts={attempts} cost={cost} summary={SUMMARY} defaultPicked={p.State === 'Switched' ? 'c' : undefined} onOpen={() => {}} />
    </div>
  );
};
