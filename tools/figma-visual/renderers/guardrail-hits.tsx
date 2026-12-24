import { SupportBotHits } from '../../../packages/react/src/GuardrailHits/GuardrailHits.fixtures';
import type { Renderer } from './types';

const START = { 'The log': 'list', Open: 'open', 'Not a hit': 'not-hit', 'No hits': 'empty' } as const;

// Maps the Sort UI 2.0 pattern "Guardrail Hits" (8093:15104) to code: the four state cards, 500 px wide.
export const renderGuardrailHits: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 500 }}>
      <SupportBotHits start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
