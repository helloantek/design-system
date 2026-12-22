import { ChangeDetectionStrategy, Component, computed, input, linkedSignal } from '@angular/core';
import { matchesFilters } from '@helloantek/ds-core';
import type { BadgeColor } from '../badge/badge';
import { DsBadge } from '../badge/badge';
import { DsCheckbox } from '../checkbox/checkbox';
import { DsTable, DsTableCell, DsTableHead, DsTableRow } from '../table/table';
import { DsFilterBar, type FilterBarField, type FilterBarLabels, type FilterBarValue, type FilterBarView } from './filter-bar';

// Figma's Filter Bar sample (7889:13183), as in the React stories' fixtures: deals filtered by stage, owner, deal
// size, region, close date and source.

const option = (label: string) => ({ value: label.toLowerCase().replace(/[^a-z0-9]+/g, '-'), label });

export const DEAL_FIELDS: FilterBarField[] = [
  { id: 'stage', label: 'Stage', search: 'Search stages', options: ['New lead', 'Qualified', 'Proposal sent', 'Negotiation', 'Won', 'Lost'].map(option) },
  { id: 'owner', label: 'Owner', search: 'Search owners', options: ['Ana Ruiz', 'Jonas Berg', 'Priya Nair'].map(option) },
  { id: 'deal', label: 'Deal size', search: 'Search deal sizes', options: ['Under $5k', '$5k–20k', '$20k–100k', 'Over $100k'].map(option) },
  { id: 'close', label: 'Close date', search: 'Search dates', options: ['This month', 'Next month', 'This quarter'].map(option) },
  { id: 'source', label: 'Source', search: 'Search sources', options: ['Inbound', 'Outbound', 'Partner'].map(option) },
  { id: 'region', label: 'Region', search: 'Search regions', options: ['DACH', 'Nordics', 'UK & Ireland', 'North America', 'APAC'].map(option) },
];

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

export const FILTERS_ON: FilterBarValue = { stage: ['qualified', 'proposal-sent'], region: ['dach'] };
export const FILTERS_SEARCH: FilterBarValue = { stage: ['qualified'], region: ['dach'] };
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

export const filterDeals = (value: FilterBarValue, exclude: string[] = [], query = '') =>
  DEALS.filter((d) => matchesFilters({ ...d }, value, exclude) && d.name.toLowerCase().includes(query.trim().toLowerCase()));

/** The list under the bar: the library Table with a checkbox, the deal, its stage, region and close date. */
@Component({
  selector: 'ds-demo-deals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBadge, DsCheckbox, DsTable, DsTableCell, DsTableHead, DsTableRow],
  host: { style: 'display: contents' },
  template: `
    <ds-table>
      <thead>
        <tr dsTableRow>
          <th dsTableHead fit><ds-checkbox aria-label="Select all deals" /></th>
          <th dsTableHead style="width: 250px;">Deal</th>
          <th dsTableHead style="width: 132px;">Stage</th>
          <th dsTableHead style="width: 132px;">Region</th>
          <th dsTableHead>Close date</th>
        </tr>
      </thead>
      <tbody>
        @for (d of deals(); track d.name) {
          <tr dsTableRow>
            <td dsTableCell fit><ds-checkbox [aria-label]="'Select ' + d.name" /></td>
            <td dsTableCell>{{ d.name }}</td>
            <td dsTableCell><span dsBadge variant="tint" [color]="color(d.stage)">{{ label('stage', d.stage) }}</span></td>
            <td dsTableCell>{{ label('region', d.region) }}</td>
            <td dsTableCell>{{ d.date }}</td>
          </tr>
        }
      </tbody>
    </ds-table>
  `,
})
export class DemoDeals {
  readonly deals = input.required<Deal[]>();
  protected readonly label = label;
  protected color(stage: string) {
    return STAGE_COLOR[stage] ?? 'neutral';
  }
}

/**
 * The bar over the deals its filters keep. `live`: the result follows the filters and the search (Playground) and
 * Save view writes the view; otherwise it is the still state's "N of 148 deals", as in Figma.
 */
@Component({
  selector: 'ds-demo-filter-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsFilterBar, DemoDeals],
  host: { style: 'display: contents' },
  template: `
    <section
      dsFilterBar
      aria-label="Deals"
      saveViews
      [fields]="fields()"
      [(views)]="views"
      [naming]="naming()"
      [viewName]="viewName()"
      [labels]="labels"
      [(value)]="value"
      [(exclude)]="exclude"
      [(query)]="query"
      [view]="view()"
      [openField]="openField()"
      [adding]="adding()"
      [active]="active()"
      [result]="result()"
      [empty]="shown().length === 0"
    >
      <ds-demo-deals [deals]="shown()" />
    </section>
  `,
})
export class DemoFilterBar {
  readonly fields = input<FilterBarField[]>(DEAL_FIELDS);
  readonly initialValue = input<FilterBarValue>({});
  readonly initialExclude = input<string[]>([]);
  readonly initialQuery = input('');
  readonly view = input('');
  readonly openField = input<string | null>(null);
  readonly adding = input(false);
  readonly active = input<string | null>(null);
  readonly live = input(false);
  readonly naming = input<'add' | 'save' | null>(null);
  readonly viewName = input('');
  protected readonly labels = DEAL_LABELS;
  protected readonly views = linkedSignal(() => DEAL_VIEWS);
  protected readonly value = linkedSignal(() => this.initialValue());
  protected readonly exclude = linkedSignal(() => this.initialExclude());
  protected readonly query = linkedSignal(() => this.initialQuery());
  private readonly still = computed(() => filterDeals(this.initialValue(), this.initialExclude(), this.initialQuery()));
  protected readonly shown = computed(() => (this.live() ? filterDeals(this.value(), this.exclude(), this.query()) : this.still()));
  protected readonly result = computed(() => {
    if (this.live()) return `${this.shown().length} of ${DEALS.length}`;
    return Object.values(this.initialValue()).length || this.initialQuery() ? `${this.still().length} of 148 deals` : '148 deals';
  });
}
