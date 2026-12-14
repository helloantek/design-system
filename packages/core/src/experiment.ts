// Experiment Card (Sort UI 2.0 Patterns, 6459:7725): an A/B test at a glance.

/** Each variant's bar as a share of the track (0–1): the best rate fills 96 % of it, the rest in proportion. */
export function experimentBars(rates: number[]) {
  const best = Math.max(0, ...rates);
  return rates.map((rate) => (best > 0 ? Math.round((Math.max(0, rate) / (best * 1.04)) * 10000) / 10000 : 0));
}

/** Which way a lift goes, read from its sign: "+11.9%" up, "−4.8%" (or "-4.8%") down, anything else flat. */
export function experimentLift(lift: string | undefined): 'up' | 'down' | 'flat' {
  const sign = lift?.trim()[0];
  return sign === '+' ? 'up' : sign === '−' || sign === '-' ? 'down' : 'flat';
}
