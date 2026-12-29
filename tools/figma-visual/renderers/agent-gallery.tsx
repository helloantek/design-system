import { AgentGalleryStates } from '../../../packages/react/src/AgentGallery/AgentGallery.fixtures';
import type { Renderer } from './types';

const STATE = { 'All agents': 'all', 'A category': 'category', Preview: 'preview', Added: 'added' } as const;

// Maps the Sort UI 2.0 pattern "Agent Gallery" (8296:16887) to code: the four state cards, 640 px wide.
export const renderAgentGallery: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <AgentGalleryStates state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
