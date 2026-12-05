import { AgentMonitor } from '@helloantek/ds-react';
import {
  AGENT,
  ASK,
  COLLECTED,
  DRAFTED,
  FAILED_NOW,
  FINISHED_NOW,
  MATCHED,
  PAUSED_NOW,
  POSTED,
  PUBLISHED,
  RAN,
  RUNNING_NOW,
  RUNNING_STEPS,
} from '../../../packages/react/src/AgentMonitor/AgentMonitor.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Agent Monitor" (6150:3218) to code. Figma's Needs you and Finished frames list the
// newest step first; the list in code keeps the order the steps ran, so those two pass their steps in Figma's order.
export const renderAgentMonitor: Renderer = (p) => {
  const style = { width: 380 };
  let el;
  switch (p.State) {
    case 'Needs you':
      el = <AgentMonitor {...AGENT} cost="$0.05" status="needs-you" ask={ASK} now={{ label: '', seconds: 30 }} steps={[COLLECTED, DRAFTED, MATCHED, RAN]} progress="5 / 6" style={style} />;
      break;
    case 'Paused':
      el = <AgentMonitor {...AGENT} cost="$0.04" status="paused" now={PAUSED_NOW} steps={RUNNING_STEPS} progress="4 / 6" style={style} />;
      break;
    case 'Finished':
      el = <AgentMonitor {...AGENT} cost="$0.06" status="finished" now={FINISHED_NOW} steps={[COLLECTED, MATCHED, RAN, PUBLISHED, POSTED, DRAFTED]} progress="6 / 6" style={style} />;
      break;
    case 'Failed':
      el = <AgentMonitor {...AGENT} cost="$0.05" status="failed" now={FAILED_NOW} steps={RUNNING_STEPS} progress="5 / 6" style={style} />;
      break;
    case 'Step details':
      el = <AgentMonitor {...AGENT} cost="$0.04" now={RUNNING_NOW} steps={RUNNING_STEPS} progress="4 / 6" defaultOpenStep={1} style={style} />;
      break;
    case 'Folded':
      el = <AgentMonitor {...AGENT} cost="$0.04" now={RUNNING_NOW} steps={RUNNING_STEPS} progress="4 / 6" defaultOpen={false} style={style} />;
      break;
    default:
      el = <AgentMonitor {...AGENT} cost="$0.04" now={RUNNING_NOW} steps={RUNNING_STEPS} progress="4 / 6" style={style} />;
  }
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      {el}
    </div>
  );
};
