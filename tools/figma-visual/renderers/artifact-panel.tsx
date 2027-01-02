import { Artifact } from '../../../packages/react/src/ArtifactPanel/ArtifactPanel.fixtures';
import type { Renderer } from './types';

const STATE = { Latest: 'latest', Earlier: 'earlier', Writing: 'writing', Code: 'code', Copied: 'copied', Chat: 'chat' } as const;

// Maps the Sort UI 2.0 pattern "Artifact Panel" (8475:20070) to code: 500 px cards.
export const renderArtifactPanel: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <Artifact moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
