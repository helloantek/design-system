import { AgentCheckpoints } from '@helloantek/ds-react';
import { FAILED, REWOUND, RUN, RUNNING, STOPPED, TASK } from '../../../packages/react/src/AgentCheckpoints/AgentCheckpoints.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Checkpoints" (one frame per state, no component set) to code. Hover points at
// Built the plan table (the manifest's `hover`).
export const renderAgentCheckpoints: Renderer = (p) => {
  const style = { width: 480 };
  const rewind = () => {};
  let el;
  switch (p.State) {
    case 'Run':
    case 'Hover':
      el = <AgentCheckpoints style={style} task={TASK} meta="4 checkpoints · $0.13" checkpoints={RUN} onRewind={rewind} />;
      break;
    case 'Running':
      el = <AgentCheckpoints style={style} task={TASK} meta="4 checkpoints · $0.15" checkpoints={RUNNING} onRewind={rewind} />;
      break;
    case 'Failed':
      el = <AgentCheckpoints style={style} task={TASK} meta="4 checkpoints · $0.16" checkpoints={FAILED} onRewind={rewind} />;
      break;
    case 'Rewound':
      el = <AgentCheckpoints style={style} task={TASK} meta="Attempt 2 · $0.22" checkpoints={REWOUND} onRewind={rewind} />;
      break;
    default:
      el = <AgentCheckpoints style={style} task={TASK} meta="2 checkpoints · $0.04" checkpoints={STOPPED} onRewind={rewind} />;
  }
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      {el}
    </div>
  );
};
