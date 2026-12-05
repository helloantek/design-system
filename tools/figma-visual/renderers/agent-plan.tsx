import { AgentPlan } from '@helloantek/ds-react';
import { DONE_PLAN, FAILED_PLAN, IMPORT, PLAN, RUNNING_PLAN, TITLE } from '../../../packages/react/src/AgentPlan/AgentPlan.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Plan" to code. Edit renames step 3 (its Input holds the new name) with the
// pointer on step 2 (the manifest's `hover`). Dragging is a pointer gesture; the interaction tests cover it.
export const renderAgentPlan: Renderer = (p) => {
  const style = { width: 420 };
  let el;
  switch (p.State) {
    case 'Edit':
      el = <AgentPlan title={TITLE} summary="~6 min" defaultSteps={PLAN.map((s) => (s === IMPORT ? { ...s, label: 'Import into support.acme.com' } : s))} defaultRenaming="import" style={style} />;
      break;
    case 'Running':
      el = <AgentPlan title={TITLE} status="running" summary="Running · 2:02" steps={RUNNING_PLAN} style={style} />;
      break;
    case 'Failed':
      el = <AgentPlan title={TITLE} status="failed" summary="Stopped at step 4" steps={FAILED_PLAN} onRetry={() => {}} stepAction="Show links" style={style} />;
      break;
    case 'Done':
      el = <AgentPlan title={TITLE} status="done" summary="Done in 5:13" steps={DONE_PLAN} style={style} />;
      break;
    default:
      el = <AgentPlan title={TITLE} summary="~6 min" defaultSteps={PLAN} style={style} />;
  }
  return (
    <div
      id="target"
      style={{
        display: 'inline-block',
        padding: 8,
        background: 'var(--ds-background)',
      }}
    >
      {el}
    </div>
  );
};
