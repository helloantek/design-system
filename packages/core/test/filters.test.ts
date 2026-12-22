import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clearFilterField,
  filterChips,
  filterCount,
  filterFieldChips,
  filterFieldCount,
  filterRowKey,
  filterRows,
  matchesFilters,
  matchFilterLabels,
  sameFilters,
  toggleFilter,
  type FilterFieldLike,
  type FilterGroupLike,
} from '../src/filters.ts';

const groups: FilterGroupLike[] = [
  { id: 'stage', label: 'Stage', options: [{ value: 'new', label: 'New lead' }, { value: 'qualified', label: 'Qualified' }] },
  { id: 'deal', label: 'Deal size', options: [{ value: 'mid', label: '$5k–20k', chip: 'Deal: $5k–20k' }] },
  { id: 'region', label: 'Region', options: [{ value: 'dach', label: 'DACH' }, { value: 'nordics', label: 'Nordics' }] },
];

test('filterCount: all groups, or one', () => {
  const value = { stage: ['qualified'], region: ['dach', 'nordics'] };
  assert.equal(filterCount(value), 3);
  assert.equal(filterCount(value, 'region'), 2);
  assert.equal(filterCount(value, 'deal'), 0);
});

test('filterChips: in the groups’ order, with a chip label where the option has one', () => {
  assert.deepEqual(
    filterChips(groups, { region: ['dach'], deal: ['mid'], stage: ['qualified'] }).map((c) => c.label),
    ['Qualified', 'Deal: $5k–20k', 'DACH'],
  );
});

test('toggleFilter: on, off, and an empty group drops out', () => {
  let value = toggleFilter({}, 'region', 'dach');
  assert.deepEqual(value, { region: ['dach'] });
  value = toggleFilter(value, 'region', 'nordics');
  assert.deepEqual(value, { region: ['dach', 'nordics'] });
  value = toggleFilter(toggleFilter(value, 'region', 'dach'), 'region', 'nordics');
  assert.deepEqual(value, {});
});

test('filterRows: the open group’s options follow its header', () => {
  assert.deepEqual(filterRows(groups, null).map(filterRowKey), ['g:stage', 'g:deal', 'g:region']);
  assert.deepEqual(filterRows(groups, 'stage').map(filterRowKey), ['g:stage', 'o:stage:new', 'o:stage:qualified', 'g:deal', 'g:region']);
});

// Filter Bar

const fields: FilterFieldLike[] = [
  { id: 'stage', label: 'Stage', options: [{ value: 'new', label: 'New lead' }, { value: 'qualified', label: 'Qualified' }, { value: 'proposal', label: 'Proposal sent' }] },
  { id: 'owner', label: 'Owner', pinned: true, options: [{ value: 'ana', label: 'Ana Ruiz' }] },
  { id: 'region', label: 'Region', options: [{ value: 'dach', label: 'DACH' }, { value: 'nordics', label: 'Nordics' }] },
];

test('filterFieldChips: a chip per field with a value, pinned and picked fields empty, values in the options’ order', () => {
  const chips = filterFieldChips(fields, { stage: ['proposal', 'qualified'] }, ['stage'], 'region');
  assert.deepEqual(chips, [
    { field: 'stage', label: 'Stage', operator: 'is not', values: ['Qualified', 'Proposal sent'], empty: false },
    { field: 'owner', label: 'Owner', operator: 'is', values: [], empty: true },
    { field: 'region', label: 'Region', operator: 'is', values: [], empty: true },
  ]);
  assert.deepEqual(filterFieldChips(fields.map((f) => ({ ...f, pinned: false })), {}).length, 0);
});

test('filterFieldCount and clearFilterField count and drop whole fields', () => {
  const value = { stage: ['new', 'qualified'], region: ['dach'], owner: [] };
  assert.equal(filterFieldCount(value), 2);
  assert.deepEqual(clearFilterField(value, 'stage'), { region: ['dach'] });
});

test('matchFilterLabels: by label, any case, accents ignored, everything for an empty search', () => {
  assert.deepEqual(matchFilterLabels(fields[0].options, 'PROP').map((o) => o.value), ['proposal']);
  assert.deepEqual(matchFilterLabels([{ label: 'Söhne' }], 'sohne').length, 1);
  assert.equal(matchFilterLabels(fields, '  ').length, 3);
});

test('sameFilters: order does not matter, values and operators do', () => {
  assert.equal(sameFilters({ stage: ['new', 'qualified'], region: [] }, { stage: ['qualified', 'new'] }), true);
  assert.equal(sameFilters({ stage: ['new'] }, { stage: ['new', 'qualified'] }), false);
  assert.equal(sameFilters({ stage: ['new'] }, { stage: ['new'] }, ['stage'], []), false);
  assert.equal(sameFilters({}, { region: ['dach'] }), false);
});

test('matchesFilters: is keeps, is not drops, a field without a value keeps all', () => {
  const row = { stage: 'qualified', region: 'dach' };
  assert.equal(matchesFilters(row, { stage: ['qualified', 'new'] }), true);
  assert.equal(matchesFilters(row, { stage: ['qualified'] }, ['stage']), false);
  assert.equal(matchesFilters(row, { stage: ['new'], region: [] }), false);
  assert.equal(matchesFilters(row, { region: ['nordics'] }, ['region']), true);
});
