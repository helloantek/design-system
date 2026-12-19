import { DateRangePicker } from '@helloantek/ds-react';
import { LAST_30, START_ONLY, TODAY } from '../../../packages/react/src/DateRangePicker/DateRangePicker.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Date Range Picker" (6721:10783) to code: the two closed triggers, and the open card
// of each state under its trigger at the trigger's start. Today is Nov 21, 2026.
export const renderDateRangePicker: Renderer = (p) => (
  <div id="target" style={{ width: 680, height: 450, padding: 8, background: 'var(--ds-background)' }}>
    {p.State === 'Closed' ? (
      <div className="closed" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>
        <DateRangePicker defaultValue={LAST_30} today={TODAY} />
        <DateRangePicker defaultValue={LAST_30} defaultCompare="previous-period" today={TODAY} />
      </div>
    ) : p.State === 'Custom' ? (
      <DateRangePicker defaultValue={LAST_30} defaultDraft={START_ONLY} today={TODAY} defaultOpen />
    ) : p.State === 'Compare' ? (
      <DateRangePicker defaultValue={LAST_30} defaultDraftCompare="previous-period" today={TODAY} defaultOpen />
    ) : (
      <DateRangePicker defaultValue={LAST_30} today={TODAY} defaultOpen />
    )}
  </div>
);
