import { Leads } from '../../../packages/react/src/AIColumn/AIColumn.fixtures';
import type { Renderer } from './types';

const STATE = { Ready: 'ready', Filling: 'filling', Done: 'done', Prompt: 'prompt' } as const;

// Maps the Sort UI 2.0 pattern "AI Column" (8374:18006) to code: the four state cards, 640 px wide.
export const renderAIColumn: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <Leads moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
