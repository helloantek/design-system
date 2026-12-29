import { SupportAnswer } from '../../../packages/react/src/PromptPlayground/PromptPlayground.fixtures';
import type { Renderer } from './types';

const STATE = { Ready: 'ready', Thinking: 'thinking', Streaming: 'streaming', Done: 'done', 'Missing value': 'missing' } as const;

// Maps the Sort UI 2.0 pattern "Prompt Playground" (8138:17337) to code: the state cards, 640 px wide.
export const renderPromptPlayground: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <SupportAnswer state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
