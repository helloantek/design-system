import { AgentTrail } from '@helloantek/ds-react';
import { DONE, FAILED, LONG, STARTING, WAITING, WORKING } from '../../../packages/react/src/AgentTrail/AgentTrail.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Trail" (6150:2956) to code: working, needs you, failed, long run, starting, done.
export const renderAgentTrail: Renderer = (p) => {
  const style = { width: 400 };
  const title = 'Refund Ana Silva’s order';
  let el;
  switch (p.State) {
    case 'Needs you':
      el = <AgentTrail title={title} status="needs-you" steps={WAITING} approveLabel="Send email" onApprove={() => {}} onDecline={() => {}} style={style} />;
      break;
    case 'Failed':
      el = <AgentTrail title={title} status="failed" steps={FAILED} onRetry={() => {}} onSkip={() => {}} style={style} />;
      break;
    case 'Long run':
      el = <AgentTrail title="Migrate the billing tables" meta="9 / 12" steps={LONG} foldDone={2} foldAhead={1} style={style} />;
      break;
    case 'Starting':
      el = <AgentTrail title={title} meta="Planning…" steps={STARTING} style={style} />;
      break;
    case 'Done':
      el = <AgentTrail title="Refunded Ana Silva’s order" meta="5 steps · 1:32" status="done" steps={DONE} style={style} />;
      break;
    default:
      el = <AgentTrail title={title} meta="3 / 5" steps={WORKING} style={style} />;
  }
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      {el}
    </div>
  );
};
