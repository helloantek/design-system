import { Invoice } from '../../../packages/react/src/ExtractedFields/ExtractedFields.fixtures';
import type { Renderer } from './types';

const STATE = { Reading: 'reading', 'Needs a check': 'check', Peek: 'peek', Edit: 'edit', Ready: 'ready' } as const;

// Maps the Sort UI 2.0 pattern "Extracted Fields" (8372:17909) to code: the five state cards, 440 px wide.
export const renderExtractedFields: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 440 }}>
      <Invoice moment={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
