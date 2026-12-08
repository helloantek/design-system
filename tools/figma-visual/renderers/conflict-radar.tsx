import { ConflictRadar } from '@helloantek/ds-react';
import { AGENTS, CLEAN, PICKED, SETTLED, TWO } from '../../../packages/react/src/ConflictRadar/ConflictRadar.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Conflict Radar" (6366:5290) to code: Two conflicts one opened, A way picked, All
// settled and No conflicts, 640 px wide as drawn.
export const renderConflictRadar: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Picked' ? (
        <ConflictRadar agents={AGENTS} files={PICKED} defaultPicked={{ spec: 'checkout' }} />
      ) : p.State === 'Settled' ? (
        <ConflictRadar agents={AGENTS} files={SETTLED} />
      ) : p.State === 'Clean' ? (
        <ConflictRadar agents={AGENTS} files={CLEAN} />
      ) : (
        <ConflictRadar agents={AGENTS} files={TWO} />
      )}
    </div>
  </div>
);
