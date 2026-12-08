import { AgentTree } from '@helloantek/ds-react';
import { DONE, FAILED, FOLDED, RUNNING } from '../../../packages/react/src/AgentTree/AgentTree.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Tree" (6348:4518) to code: Running, A sub-agent failed, Branch folded and Done,
// 640 px wide as drawn.
export const renderAgentTree: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Failed' ? (
        <AgentTree root={FAILED} defaultFolded={['researcher']} />
      ) : p.State === 'Folded' ? (
        <AgentTree root={FOLDED} defaultFolded={['researcher', 'coder']} />
      ) : p.State === 'Done' ? (
        <AgentTree root={DONE} defaultFolded={['researcher', 'coder']} />
      ) : (
        <AgentTree root={RUNNING} defaultFolded={['researcher']} />
      )}
    </div>
  </div>
);
