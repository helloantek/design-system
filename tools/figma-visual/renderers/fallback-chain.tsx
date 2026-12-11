import { FallbackChain } from '@helloantek/ds-react';
import { FALLBACK, FIRST, NONE, ROUTE, TITLE, TRYING } from '../../../packages/react/src/FallbackChain/FallbackChain.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Fallback Chain" (6393:5988) to code: Trying the next model, Answered by a fallback,
// First model answered and No model answered, 640 px wide as drawn.
export const renderFallbackChain: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Answered by a fallback' ? (
        <FallbackChain title={TITLE} route={ROUTE} models={FALLBACK} responseTokens={412} />
      ) : p.State === 'First model answered' ? (
        <FallbackChain title={TITLE} route={ROUTE} models={FIRST} responseTokens={398} />
      ) : p.State === 'No model answered' ? (
        <FallbackChain title={TITLE} route={ROUTE} models={NONE} />
      ) : (
        <FallbackChain title={TITLE} route={ROUTE} models={TRYING} />
      )}
    </div>
  </div>
);
