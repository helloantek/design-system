import { InboxNotices } from '../../../packages/react/src/NotificationStack/NotificationStack.fixtures';
import type { Renderer } from './types';

const START = { 'Three waiting': 'three', 'One dismissed': 'two', 'Pointed at': 'fanned', 'Last one': 'last' } as const;

// Maps the Sort UI 2.0 pattern "Notification Stack" (6754:12802) to code: the four state stacks, 360 px wide.
export const renderNotificationStack: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 360 }}>
      <InboxNotices start={START[p.State as keyof typeof START]} />
    </div>
  </div>
);
