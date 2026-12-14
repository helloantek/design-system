import type { CompactPart, CompactPeriod } from './CompactBreakdown';

// The revenue drawn in Figma (Compact Breakdown, 6457:7087): five channels over 30 and 90 days. The Angular stories
// use the same.

export const PERIODS: CompactPeriod[] = [
  { value: '7d', label: '7d' },
  { value: '30d', label: '30d' },
  { value: '90d', label: '90d' },
];

export const money = (v: number) => `$${v.toLocaleString('en-US')}`;

const COLORS = ['var(--ds-palette-violet-solid)', 'var(--ds-palette-pink-solid)', 'var(--ds-palette-teal-solid)', 'var(--ds-palette-cyan-solid)', 'var(--ds-border)'];
const channels = (...values: number[]): CompactPart[] =>
  ['Organic search', 'Direct', 'Social', 'Referrals', 'Email'].map((label, i) => ({ id: label.toLowerCase().replace(' ', '-'), label, value: values[i], color: COLORS[i] }));

/** The last 30 days: $57,600. */
export const LAST_30 = channels(18400, 16900, 9800, 7300, 5200);

/** The last 90 days: $161,200, down 3.4%. */
export const LAST_90 = channels(52100, 49800, 26300, 19900, 13100);

/** A new shop: nothing sold yet. */
export const NOTHING = channels(0, 0, 0, 0, 0);
