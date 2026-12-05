import { PlanVsActual } from '@helloantek/ds-react';
import { AHEAD, BEHIND, FINISHED, TASK } from '../../../packages/react/src/PlanVsActual/PlanVsActual.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Plan vs Actual" (one frame per state, no component set) to code.
export const renderPlanVsActual: Renderer = (p) => {
  const style = { width: 760 };
  let el;
  switch (p.State) {
    case 'Behind':
      el = <PlanVsActual style={style} task={TASK} steps={BEHIND} now={108} cost={{ spent: '$0.21', budget: '$0.60' }} />;
      break;
    case 'Ahead':
      el = <PlanVsActual style={style} task={TASK} steps={AHEAD} now={70} cost={{ spent: '$0.12', budget: '$0.60' }} />;
      break;
    default:
      el = <PlanVsActual style={style} task={TASK} steps={FINISHED} cost={{ spent: '$0.58', budget: '$0.60' }} />;
  }
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      {el}
    </div>
  );
};
