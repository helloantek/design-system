import { DecisionTree } from '@helloantek/ds-react';
import { DRAFT, OPTIONS, QUESTION } from '../../../packages/react/src/DecisionTree/DecisionTree.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Decision Tree" (6399:6355) to code: Waiting for you, Path chosen, Writing your own
// and Risky outcome picked, 640 px wide as drawn.
const next = () => {};
export const renderDecisionTree: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Path chosen' ? (
        <DecisionTree question={QUESTION} options={OPTIONS} waiting={1} index={1} count={2} onNext={next} defaultChoice={{ option: 'offer', outcome: 'two-years' }} />
      ) : p.State === 'Writing your own' ? (
        <DecisionTree question={QUESTION} options={OPTIONS} waiting={2} index={1} count={2} onNext={next} defaultChoice={{ option: 'other' }} defaultDraft={DRAFT} />
      ) : p.State === 'Risky outcome picked' ? (
        <DecisionTree question={QUESTION} options={OPTIONS} waiting={2} index={1} count={2} onNext={next} defaultChoice={{ option: 'accept', outcome: 'sign-off' }} />
      ) : (
        <DecisionTree question={QUESTION} options={OPTIONS} waiting={2} index={1} count={2} onNext={next} />
      )}
    </div>
  </div>
);
