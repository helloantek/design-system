// Figma's Filter Menu sample (6731:12018): deals filtered by stage, deal size and region.

export const DEAL_FILTERS = [
  {
    id: 'stage',
    label: 'Stage',
    options: [
      { value: 'new', label: 'New lead' },
      { value: 'qualified', label: 'Qualified' },
      { value: 'proposal', label: 'Proposal sent' },
      { value: 'negotiation', label: 'Negotiation' },
    ],
  },
  {
    id: 'deal',
    label: 'Deal size',
    options: [
      { value: 'small', label: 'Under $5k', chip: 'Deal: under $5k' },
      { value: 'mid', label: '$5k–20k', chip: 'Deal: $5k–20k' },
      { value: 'large', label: '$20k–100k', chip: 'Deal: $20k–100k' },
      { value: 'enterprise', label: 'Over $100k', chip: 'Deal: over $100k' },
    ],
  },
  {
    id: 'region',
    label: 'Region',
    options: [
      { value: 'dach', label: 'DACH' },
      { value: 'nordics', label: 'Nordics' },
      { value: 'uki', label: 'UK & Ireland' },
      { value: 'na', label: 'North America' },
      { value: 'apac', label: 'APAC' },
    ],
  },
];

export const DEAL_EMPTY = 'Nothing filtered – every deal is shown.';

/** "Filters on": Qualified, $5k–20k and DACH. */
export const FILTERS_ON = { stage: ['qualified'], deal: ['mid'], region: ['dach'] };
/** "Several in one group": two stages and two regions. */
export const FILTERS_SEVERAL = { stage: ['qualified', 'proposal'], region: ['nordics', 'uki'] };
