import { KpiChart } from '@helloantek/ds-react';
import { CHANNELS, DAYS, MAX, money, moneyTick, PAID } from '../../../packages/react/src/KpiChart/KpiChart.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "KPI Chart" (6453:7014) to code: the four state cards, 440 px wide.
export const renderKpiChart: Renderer = (p) => {
  const base = { days: DAYS, max: MAX, format: money, formatTick: moneyTick };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 440 }}>
        {p.State === 'One series, falling' ? (
          <KpiChart {...base} title="Revenue · Paid social" value="$28.8k" change="−$2.1k" falling series={PAID} footer="Paid social only" />
        ) : p.State === 'No data' ? (
          <KpiChart {...base} title="Revenue" value="—" series={[]} empty="No revenue in this period" footer="Top 5 channels" />
        ) : (
          <KpiChart {...base} title="Revenue" value="$96.4k" change="+$7.9k" series={CHANNELS} footer="Top 5 channels" defaultDay={p.State === 'Hovering a day' ? 4 : null} />
        )}
      </div>
    </div>
  );
};
