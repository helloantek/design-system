import { JudgeBracket } from '@helloantek/ds-react';
import { ANSWERS, FINAL_ANSWERS, JUDGE, JUDGING, TASK, TOO_CLOSE, WINNER } from '../../../packages/react/src/JudgeBracket/JudgeBracket.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Judge Bracket" (6395:6030) to code: Judging, Match opened, Winner and Too close to
// call, 640 px wide as drawn.
export const renderJudgeBracket: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Match opened' ? (
        <JudgeBracket task={TASK} judge={JUDGE} answers={ANSWERS} matches={JUDGING} defaultOpen={0} />
      ) : p.State === 'Winner' ? (
        <JudgeBracket task={TASK} judge={JUDGE} answers={ANSWERS} matches={WINNER} />
      ) : p.State === 'Too close to call' ? (
        <JudgeBracket task={TASK} judge={JUDGE} answers={FINAL_ANSWERS} matches={TOO_CLOSE} />
      ) : (
        <JudgeBracket task={TASK} judge={JUDGE} answers={ANSWERS} matches={JUDGING} />
      )}
    </div>
  </div>
);
