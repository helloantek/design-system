import type { KpiSeries } from './KpiChart';

// The week drawn in Figma (KPI Chart, 6453:7014): revenue from the top 5 channels, Mar 3 to Mar 9. The Angular
// stories use the same.

export const DAYS = ['Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9'];
export const MAX = 6000;

/** "$6k" on the axis, "$5.4k" in the tooltip. */
export const money = (v: number) => (v === 0 ? '$0' : `$${(v / 1000).toFixed(1)}k`);
export const moneyTick = (v: number) => (v === 0 ? '$0' : `$${Math.round(v / 1000)}k`);

export const CHANNELS: KpiSeries[] = [
  { id: 'organic', label: 'Organic search', color: 'var(--ds-palette-violet-solid)', values: [4200, 4700, 3900, 4600, 5400, 5100, 5900] },
  { id: 'paid', label: 'Paid social', color: 'var(--ds-palette-pink-solid)', values: [3600, 3300, 4400, 4800, 4000, 4500, 4200] },
  { id: 'email', label: 'Email', color: 'var(--ds-palette-teal-solid)', values: [1800, 2300, 2000, 1500, 2400, 2200, 2700] },
  { id: 'referrals', label: 'Referrals', color: 'var(--ds-palette-cyan-solid)', values: [1200, 1100, 1700, 2100, 1600, 1300, 1500] },
  { id: 'direct', label: 'Direct', color: 'var(--ds-muted-foreground)', values: [600, 900, 700, 800, 1000, 1400, 1100] },
];

/** Paid social alone, falling through the week. */
export const PAID: KpiSeries[] = [{ id: 'paid', label: 'Paid social', color: 'var(--ds-palette-pink-solid)', values: [4900, 4700, 4400, 4300, 4000, 3800, 3600] }];
