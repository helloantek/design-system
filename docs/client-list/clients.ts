import type { FilterBarField, FilterBarView } from '@helloantek/ds-react';

export const owners = ['Ada Chen', 'Elias Berg', 'Maya Patel', 'Noah Silva'];
export const statuses = ['Active', 'In review', 'Paused'] as const;

export interface Client {
  id: number;
  name: string;
  owner: string;
  status: typeof statuses[number];
  contact: string;
  region: string;
}

export const options = (values: readonly string[]) => values.map(value => ({ value, label: value }));
export const filters: FilterBarField[] = [
  { id: 'owner', label: 'Owner', search: 'Search owners', options: options(owners) },
  { id: 'status', label: 'Status', search: 'Search statuses', options: options(statuses) },
  { id: 'region', label: 'Region', search: 'Search regions', options: options(['Europe', 'North America', 'Asia Pacific']) },
];

export const savedViews: FilterBarView[] = [
  { id: 'all', label: 'All clients' },
  { id: 'review', label: 'In review', value: { status: ['In review'] } },
  { id: 'europe', label: 'Active in Europe', value: { status: ['Active'], region: ['Europe'] } },
];

const records: [string, string, Client['status'], string, string][] = [
  ['Aster Labs', 'Ada Chen', 'Active', '2026-12-18', 'Europe'],
  ['Birch Studio', 'Maya Patel', 'In review', '2026-12-16', 'North America'],
  ['Cobalt Works', 'Elias Berg', 'Active', '2026-12-17', 'Europe'],
  ['Delta Freight', 'Noah Silva', 'Paused', '2026-11-24', 'Asia Pacific'],
  ['Ember Foods', 'Maya Patel', 'Active', '2026-12-11', 'North America'],
  ['Forma Health', 'Ada Chen', 'In review', '2026-12-14', 'Europe'],
  ['Grove Energy', 'Noah Silva', 'Active', '2026-12-09', 'Asia Pacific'],
  ['Haven Office', 'Elias Berg', 'Active', '2026-12-15', 'Europe'],
  ['Iris Mobility', 'Ada Chen', 'Paused', '2026-11-03', 'Europe'],
  ['Juniper Press', 'Elias Berg', 'In review', '2026-12-02', 'Europe'],
  ['Kite Systems', 'Maya Patel', 'Active', '2026-12-14', 'North America'],
  ['Lumen Cloud', 'Noah Silva', 'In review', '2026-12-18', 'Asia Pacific'],
  ['Meridian Group', 'Elias Berg', 'Active', '2026-12-01', 'North America'],
  ['Northwind', 'Noah Silva', 'Paused', '2026-10-12', 'Europe'],
  ['Orbit Tools', 'Ada Chen', 'Active', '2026-12-02', 'Asia Pacific'],
  ['Paper Trail', 'Maya Patel', 'In review', '2026-12-08', 'North America'],
];
export const seed: Client[] = records.map(([name, owner, status, contact, region], i) =>
  ({ id: i + 1, name, owner, status, contact, region }));

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
export const lastContact = (client: Client) => client.contact ? dateFormat.format(new Date(client.contact)) : 'No contact yet';
