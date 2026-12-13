import { ScheduledRuns } from '@helloantek/ds-react';
import { AGENTS, AUTO, AUTO_NOTICE, DAYS, MANUAL, NOW, OVER, OVER_NOTICE, SESSIONS, TIMES } from '../../../packages/react/src/ScheduledRuns/ScheduledRuns.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Scheduled Runs" (6407:6989) to code: Manual, 4 to schedule; Dragging into a session;
// Auto: everything scheduled; A session over its limit — 640 px wide as drawn.
const base = { days: DAYS, times: TIMES, sessions: SESSIONS, agents: AGENTS, now: NOW };
export const renderScheduledRuns: Renderer = (p) => (
  <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
    <div style={{ width: 640 }}>
      {p.State === 'Dragging into a session' ? (
        <ScheduledRuns {...base} tasks={MANUAL} defaultMoving={{ task: 'flaky', over: 'wed-12' }} />
      ) : p.State === 'Auto: everything scheduled' ? (
        <ScheduledRuns {...base} tasks={AUTO} defaultMode="auto" notice={AUTO_NOTICE} />
      ) : p.State === 'A session over its limit' ? (
        <ScheduledRuns {...base} tasks={OVER} notice={OVER_NOTICE} />
      ) : (
        <ScheduledRuns {...base} tasks={MANUAL} />
      )}
    </div>
  </div>
);
