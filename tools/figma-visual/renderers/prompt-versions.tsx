import { SupportReply } from '../../../packages/react/src/PromptVersions/PromptVersions.fixtures';
import type { Renderer } from './types';

const STATE = { List: 'list', 'Two ticked': 'picked', Compare: 'compare', Restored: 'restored' } as const;

// Maps the Sort UI 2.0 pattern "Prompt Versions" (8138:16814) to code: the state cards, 600 px wide.
export const renderPromptVersions: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 600 }}>
      <SupportReply state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
