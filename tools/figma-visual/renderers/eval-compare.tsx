import { SupportCompare } from '../../../packages/react/src/EvalCompare/EvalCompare.fixtures';
import type { Renderer } from './types';

const STATE = { All: 'all', Changed: 'changed', 'Open row': 'open', Failing: 'failing' } as const;

// Maps the Sort UI 2.0 pattern "Eval Compare" (8138:16184) to code: the state cards, 640 px wide.
export const renderEvalCompare: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      <SupportCompare state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
