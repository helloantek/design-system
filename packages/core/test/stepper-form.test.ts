import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filledInvites, freeSlug, inviteNames, nameFromEmail, seatPrice, slugify, slugProblem } from '../src/stepper-form.ts';

test('slugify: lowercase letters, digits and single dashes', () => {
  assert.equal(slugify('Northwind Studio'), 'northwind-studio');
  assert.equal(slugify('  Café — Zürich 2  '), 'cafe-zurich-2');
  assert.equal(slugify('***'), '');
});

test('slugProblem: empty, wrong characters, taken, or fine', () => {
  assert.equal(slugProblem(''), 'empty');
  assert.equal(slugProblem('North wind'), 'format');
  assert.equal(slugProblem('northwind--studio'), 'format');
  assert.equal(slugProblem('northwind', ['northwind']), 'taken');
  assert.equal(slugProblem('northwind-studio', ['northwind']), null);
});

test('freeSlug: the wanted address, or the next free one', () => {
  assert.equal(freeSlug('northwind-studio', ['northwind']), 'northwind-studio');
  assert.equal(freeSlug('northwind', ['northwind', 'northwind-2']), 'northwind-3');
});

const INVITES = [
  { email: 'ana@northwind.co', role: 'Admin' },
  { email: 'jonas@northwind.co', role: 'Member' },
  { email: '  ', role: 'Member' },
];

test('filledInvites: the empty row is a place to type, not an invite', () => {
  assert.equal(filledInvites(INVITES).length, 2);
});

test('nameFromEmail and inviteNames: first names, the role when it is not the default', () => {
  assert.equal(nameFromEmail('jonas.berg@northwind.co'), 'Jonas');
  assert.deepEqual(inviteNames(INVITES, 'Member'), ['Ana (Admin)', 'Jonas']);
});

test('seatPrice: every seat, the person who sets it up included', () => {
  assert.equal(seatPrice(12, INVITES), 36);
  assert.equal(seatPrice(12, []), 12);
});
