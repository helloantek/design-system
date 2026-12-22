import { matchesFilters } from '@helloantek/ds-core';
import { Badge, type BadgeColor } from '../Badge';
import { Checkbox } from '../Checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../Table';
import type { FilterBarField, FilterBarLabels, FilterBarValue, FilterBarView } from './FilterBar';

// Figma's Filter Bar sample (7889:13183): deals filtered by stage, owner, deal size, region, close date and source.

const option = (label: string) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label });

export const DEAL_FIELDS: FilterBarField[] = [
  { id: 'stage', label: 'Stage', search: 'Search stages', options: ['New lead', 'Qualified', 'Proposal sent', 'Negotiation', 'Won', 'Lost'].map(option) },
  { id: 'owner', label: 'Owner', search: 'Search owners', options: ['Ana Ruiz', 'Jonas Berg', 'Priya Nair'].map(option) },
  { id: 'deal', label: 'Deal size', search: 'Search deal sizes', options: ['Under $5k', '$5k–20k', '$20k–100k', 'Over $100k'].map(option) },
  { id: 'close', label: 'Close date', search: 'Search dates', options: ['This month', 'Next month', 'This quarter'].map(option) },
  { id: 'source', label: 'Source', search: 'Search sources', options: ['Inbound', 'Outbound', 'Partner'].map(option) },
  { id: 'region', label: 'Region', search: 'Search regions', options: ['DACH', 'Nordics', 'UK & Ireland', 'North America', 'APAC'].map(option) },
];

/** The same fields with Stage, Owner and Region pinned (the optional setting). */
export const PINNED_FIELDS: FilterBarField[] = DEAL_FIELDS.map((f) => (['stage', 'owner', 'region'].includes(f.id) ? { ...f, pinned: true } : f));

export const DEAL_LABELS: Partial<FilterBarLabels> = {
  search: 'Search deals',
  emptyTitle: 'No deals match these filters',
  emptyText: (count) => `${count} ${count === 1 ? 'filter hides' : 'filters hide'} all 148 deals. Remove one, or clear them all.`,
};

export const DEAL_VIEWS: FilterBarView[] = [
  { id: 'all', label: 'All deals' },
  { id: 'mine', label: 'My deals', value: { owner: ['ana-ruiz'] } },
  { id: 'closing', label: 'Closing this month', value: { close: ['this-month'], stage: ['won', 'lost'] }, exclude: ['stage'] },
];

/** Figma's "Filters on": two stages in DACH. */
export const FILTERS_ON: FilterBarValue = { stage: ['qualified', 'proposal-sent'], region: ['dach'] };
/** Figma's "Search": one stage in DACH, with the search "helvetia". */
export const FILTERS_SEARCH: FilterBarValue = { stage: ['qualified'], region: ['dach'] };
/** Figma's "No results": won deals in APAC for Ana Ruiz. */
export const FILTERS_NONE: FilterBarValue = { stage: ['won'], region: ['apac'], owner: ['ana-ruiz'] };

export interface Deal {
  name: string;
  stage: string;
  owner: string;
  region: string;
  close: string;
  date: string;
}

export const DEALS: Deal[] = [
  { name: 'Helvetia Logistics', stage: 'qualified', owner: 'ana-ruiz', region: 'dach', close: 'this-month', date: 'Jan 14, 2027' },
  { name: 'Nordlys Energi', stage: 'negotiation', owner: 'ana-ruiz', region: 'nordics', close: 'this-month', date: 'Jan 18, 2027' },
  { name: 'Brandt & Söhne GmbH', stage: 'proposal-sent', owner: 'ana-ruiz', region: 'dach', close: 'this-month', date: 'Jan 22, 2027' },
  { name: 'Thames Freight Ltd', stage: 'new-lead', owner: 'priya-nair', region: 'uk-ireland', close: 'next-month', date: 'Feb 2, 2027' },
  { name: 'Alpenwerk AG', stage: 'qualified', owner: 'jonas-berg', region: 'dach', close: 'next-month', date: 'Feb 3, 2027' },
];

const STAGE_COLOR: Record<string, BadgeColor> = { qualified: 'blue', 'proposal-sent': 'violet', negotiation: 'amber', won: 'green', 'new-lead': 'neutral' };
const label = (field: string, value: string) => DEAL_FIELDS.find((f) => f.id === field)?.options.find((o) => o.value === value)?.label ?? value;

/** The deals a set of filters keeps, and a search on their names. */
export const filterDeals = (value: FilterBarValue, exclude: string[] = [], query = '') =>
  DEALS.filter((d) => matchesFilters({ ...d }, value, exclude) && d.name.toLowerCase().includes(query.trim().toLowerCase()));

/** The list under the bar: the library Table with a checkbox, the deal, its stage, region and close date. */
export function DealsTable({ deals }: { deals: Deal[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead fit>
            <Checkbox aria-label="Select all deals" />
          </TableHead>
          <TableHead style={{ width: 250 }}>Deal</TableHead>
          <TableHead style={{ width: 132 }}>Stage</TableHead>
          <TableHead style={{ width: 132 }}>Region</TableHead>
          <TableHead>Close date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deals.map((d) => (
          <TableRow key={d.name}>
            <TableCell fit>
              <Checkbox aria-label={`Select ${d.name}`} />
            </TableCell>
            <TableCell>{d.name}</TableCell>
            <TableCell>
              <Badge variant="tint" color={STAGE_COLOR[d.stage] ?? 'neutral'}>
                {label('stage', d.stage)}
              </Badge>
            </TableCell>
            <TableCell>{label('region', d.region)}</TableCell>
            <TableCell>{d.date}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
