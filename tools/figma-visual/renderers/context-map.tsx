import { ContextMap } from '@helloantek/ds-react';
import { AGENTS, COMPACTED, COMPACTED_NOTE, FILLING, NEAR_LIMIT, WINDOW } from '../../../packages/react/src/ContextMap/ContextMap.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Context Map" (6391:5931) to code: Filling, Tile hovered, Near the limit and
// Compacted, 640 px wide as drawn.
export const renderContextMap: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Tile hovered' ? (
        <ContextMap agents={AGENTS} parts={FILLING} window={WINDOW} defaultHovered="receipt" />
      ) : p.State === 'Near the limit' ? (
        <ContextMap agents={AGENTS} parts={NEAR_LIMIT} window={WINDOW} />
      ) : p.State === 'Compacted' ? (
        <ContextMap agents={AGENTS} parts={COMPACTED} window={WINDOW} compacted={COMPACTED_NOTE} />
      ) : (
        <ContextMap agents={AGENTS} parts={FILLING} window={WINDOW} />
      )}
    </div>
  </div>
);
