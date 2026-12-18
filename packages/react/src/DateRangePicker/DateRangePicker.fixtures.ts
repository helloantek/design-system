// Figma's Date Range Picker sample (6721:10783): today is Saturday, Nov 21, 2026; Last 30 days is Oct 23 – Nov 21.

export const TODAY = new Date(2026, 10, 21);
export const LAST_30 = { from: new Date(2026, 9, 23), to: new Date(2026, 10, 21) };
/** "Custom": the start picked, waiting for the end. */
export const START_ONLY = { from: new Date(2026, 9, 23) };
