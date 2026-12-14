import { UsageMeter } from '@helloantek/ds-react';
import { LIMITS, MONTH, NEAR, NEW, NEW_LIMITS, OVER, OVER_LIMITS, PERIODS } from '../../../packages/react/src/UsageMeter/UsageMeter.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Usage Meter" (6479:7853) to code: the four state cards, 520 px wide.
export const renderUsageMeter: Renderer = (p) => {
  const base = { name: 'Acme AI', plan: 'Pro plan', resets: 'Resets in 9 days', periods: PERIODS, limit: 10000, unit: 'credits', action: 'Upgrade' };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 520 }}>
        {p.State === 'Near the limit' ? (
          <UsageMeter {...base} {...NEAR} limits={LIMITS} note="390 credits left. At this pace you run out tomorrow." />
        ) : p.State === 'Over the limit' ? (
          <UsageMeter {...base} {...OVER} limits={OVER_LIMITS} note="1,240 credits over: billed at $0.002 each." />
        ) : p.State === 'New account' ? (
          <UsageMeter {...base} {...NEW} plan="Free plan" resets="Resets in 30 days" limit={1000} limits={NEW_LIMITS} none="No use yet this period" note="1,000 credits to start with" />
        ) : (
          <UsageMeter {...base} {...MONTH} limits={LIMITS} note="2,580 credits left" />
        )}
      </div>
    </div>
  );
};
