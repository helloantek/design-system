import { RunningNow } from '@helloantek/ds-react';
import { FINISHED_TASKS, PAUSED_TASKS, REFUND_ANA, REFUND_QUEUE, REPORT, TASKS, TRANSLATE } from '../../../packages/react/src/RunningNow/RunningNow.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Running Now" (6155:3741) to code: the trigger pills of the Closed frame, and the
// Background tasks panel (open under its trigger, lined up with its end) of the Open, Done and failed, Only paused and
// Empty frames. The Open frame's third row is under the pointer (the manifest's `hover`).
export const renderRunningNow: Renderer = (p) => {
  const tasks =
    {
      'Running, two need you': TASKS,
      'One needs you': [REFUND_QUEUE, REPORT, { ...REFUND_QUEUE, id: 'third' }, REFUND_ANA],
      'Only running': [REFUND_QUEUE, REPORT],
      'Only paused tasks left': [TRANSLATE, TRANSLATE, TRANSLATE, TRANSLATE, TRANSLATE].map((t, i) => ({ ...t, id: `p${i}` })),
      'Nothing at all': [],
      Open: TASKS,
      'Done and failed': FINISHED_TASKS,
      'Only paused': PAUSED_TASKS,
      Empty: [],
    }[p.State] ?? TASKS;
  const panel = !['Running, two need you', 'One needs you', 'Only running', 'Only paused tasks left', 'Nothing at all'].includes(p.State);
  return (
    <div id="target" style={{ display: 'inline-flex', justifyContent: 'flex-end', width: panel ? 380 : undefined, padding: 8, background: 'var(--ds-background)' }}>
      <RunningNow tasks={tasks} defaultOpen={panel} />
    </div>
  );
};
