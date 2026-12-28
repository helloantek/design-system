import { SupportEval } from '../../../packages/react/src/EvalScorecard/EvalScorecard.fixtures';
import type { Renderer } from './types';

const STATE = { Running: 'running', Passed: 'passed', Failed: 'regressed', Empty: 'empty' } as const;

// Maps the Sort UI 2.0 pattern "Eval Scorecard" (8136:17029) to code: the four state cards, 560 px wide.
export const renderEvalScorecard: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 560 }}>
      <SupportEval state={STATE[p.State as keyof typeof STATE]} />
    </div>
  </div>
);
