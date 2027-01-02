import { Source } from '../../../packages/react/src/SourceViewer/SourceViewer.fixtures';
import type { Renderer } from './types';

const STATE = { Open: 'open', Gap: 'gap', Opening: 'opening', Narrow: 'narrow', Missing: 'missing' } as const;

// Maps the Sort UI 2.0 pattern "Source Viewer" (8476:20205) to code: 500 px cards, and Narrow in 380 px.
export const renderSourceViewer: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: p.State === 'Narrow' ? 380 : 500 }}>
      <Source moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
