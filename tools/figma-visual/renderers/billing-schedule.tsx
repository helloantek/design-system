import { BillingSchedule } from '@helloantek/ds-react';
import { DISCOUNTED, DURATIONS, MINIMUM, MISSING, ONE_OFF, START } from '../../../packages/react/src/BillingSchedule/BillingSchedule.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Billing Schedule" (6463:7672) to code: the four state cards, 600 px wide.
export const renderBillingSchedule: Renderer = (p) => {
  const base = { phase: 'Year one', defaultStart: START, durations: DURATIONS, defaultDuration: '12' };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 600 }}>
        {p.State === 'One-off set-up' ? (
          <BillingSchedule {...base} phase="Build-out phase" defaultDuration="milestone" defaultLines={ONE_OFF} />
        ) : p.State === 'Monthly with a discount' ? (
          <BillingSchedule {...base} defaultLines={DISCOUNTED} />
        ) : p.State === 'With a minimum' ? (
          <BillingSchedule {...base} defaultLines={MINIMUM} />
        ) : (
          <BillingSchedule {...base} defaultLines={MISSING} />
        )}
      </div>
    </div>
  );
};
