import { AgentSteering } from '@helloantek/ds-react';
import { DONE, DRAFTING, INTERRUPTED, NOTE, PAUSED, PICKED_UP, QUEUED, TITLE } from '../../../packages/react/src/AgentSteering/AgentSteering.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Steering" (one frame per state, no component set) to code.
export const renderAgentSteering: Renderer = (p) => {
  const style = { width: 440 };
  let el;
  switch (p.State) {
    case 'Writing':
      el = <AgentSteering style={style} title={TITLE} meta="Sonnet · step 2 of 5" statusText="Running · 1:24" steps={DRAFTING('0:41')} defaultNote={NOTE} />;
      break;
    case 'Queued':
      el = <AgentSteering style={style} title={TITLE} meta="Sonnet · step 2 of 5" statusText="Running · 1:31" steps={DRAFTING('0:48')} queued={QUEUED} />;
      break;
    case 'Picked up':
      el = <AgentSteering style={style} title={TITLE} meta="Sonnet · step 3 of 5" statusText="Running · 2:05" steps={PICKED_UP} />;
      break;
    case 'Interrupted':
      el = <AgentSteering style={style} title={TITLE} meta="Sonnet · interrupted" status="replanning" steps={INTERRUPTED} />;
      break;
    case 'Paused':
      el = <AgentSteering style={style} title={TITLE} meta="Sonnet · step 2 of 5" status="paused" statusText="Paused · 3:10" steps={PAUSED} />;
      break;
    default:
      el = <AgentSteering style={style} title={TITLE} meta="Sonnet · 5 steps · 4:12" status="done" steps={DONE} doneAction="Open pull request" />;
  }
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      {el}
    </div>
  );
};
