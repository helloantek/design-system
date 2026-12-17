import type { BillingDuration, BillingLine } from './BillingSchedule';

// The phases drawn in Figma (Billing Schedule, 6463:7672). The Angular stories use the same.

export const DURATIONS: BillingDuration[] = [
  { value: 'milestone', label: 'Milestone', months: null },
  { value: '3', label: '3 months', months: 3 },
  { value: '6', label: '6 months', months: 6 },
  { value: '12', label: '12 months', months: 12, per: 'year' },
  { value: '24', label: '24 months', months: 24 },
];

export const START = new Date(2026, 0, 1);

const setUp: BillingLine = { id: 'setup', kind: 'product', name: 'Set-up fee', price: 4999, repeat: 'once', timing: 'advance' };
const platform: BillingLine = { id: 'platform', kind: 'product', name: 'Platform', note: '25 seats', price: 1250, repeat: 'month', timing: 'advance' };

/** One-off set-up: a fee until a milestone. */
export const ONE_OFF: BillingLine[] = [setUp];

/** Monthly with a discount: 10 % off Platform for its first 6 months. */
export const DISCOUNTED: BillingLine[] = [setUp, platform, { id: 'discount', kind: 'discount', name: 'Discount', percent: 10, target: 'platform', months: 6 }];

/** With a minimum: metered API calls in arrears, at least $20,000 over the phase. */
export const MINIMUM: BillingLine[] = [
  platform,
  { id: 'api', kind: 'product', name: 'API usage', note: '$0.002 per call', metered: true, repeat: 'month', timing: 'arrears' },
  { id: 'minimum', kind: 'minimum', name: 'Minimum', note: 'Top-up billed at the end of the phase', price: 20000, repeat: 'phase' },
];

/** A price is missing: Platform has none yet. */
export const MISSING: BillingLine[] = [setUp, { ...platform, price: null }];
