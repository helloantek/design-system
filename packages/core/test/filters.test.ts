import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterChips, filterCount, filterRowKey, filterRows, toggleFilter, type FilterGroupLike } from '../src/filters.ts';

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
