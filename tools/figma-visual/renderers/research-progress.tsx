import { Research, Search } from '../../../packages/react/src/ResearchProgress/ResearchProgress.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Research Progress" (8376:18600) to code: the web search cards (480 px; Done with the
// answer under it, as in a reply) and the deep research cards (560 px).
export const renderResearchProgress: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    {p.Kind === 'Web search' ? (
      <div data-figma-frame="" style={{ width: 480 }}>
        <Search moment={p.State.toLowerCase() as 'searching' | 'reading' | 'done'} />
      </div>
    ) : (
      <div data-figma-frame="" style={{ width: 560 }}>
        <Research moment={p.State.toLowerCase() as 'running' | 'stopped' | 'done'} />
      </div>
    )}
  </div>
);
