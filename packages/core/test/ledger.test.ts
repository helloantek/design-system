import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ledgerApplyUndo, ledgerTotals, ledgerUndo, ledgerUndoable, type LedgerChangeLike } from '../src/ledger.ts';

// Figma's ledger: the price change carries the 212 deals with it and can't take back the email.
const CHANGES: LedgerChangeLike[] = [
  { id: 'email', final: true },
  { id: 'slack' },
  { id: 'deals' },
  { id: 'page' },
  { id: 'coupon' },
  { id: 'price', also: ['deals'], cannot: ['email'] },
  { id: 'pr' },
];

test('ledgerTotals counts the changes and the undone ones', () => {
  assert.deepEqual(ledgerTotals(CHANGES), { changes: 7, undone: 0 });
  assert.deepEqual(ledgerTotals(ledgerApplyUndo(CHANGES, 'price')), { changes: 7, undone: 2 });
});

test('ledgerUndo names what an undo takes with it and what it cannot take back', () => {
  assert.deepEqual(ledgerUndo(CHANGES, 'price'), { also: ['deals'], cannot: ['email'] });
  assert.deepEqual(ledgerUndo(CHANGES, 'slack'), { also: [], cannot: [] });
  // An already undone dependant is not undone again.
  assert.deepEqual(ledgerUndo(ledgerApplyUndo(CHANGES, 'deals'), 'price').also, []);
});

test('ledgerApplyUndo marks the change and its dependants undone; ledgerUndoable leaves final and undone ones', () => {
  const after = ledgerApplyUndo(CHANGES, 'price');
  assert.deepEqual(after.filter((c) => c.undone).map((c) => c.id), ['deals', 'price']);
  assert.deepEqual(CHANGES.filter(ledgerUndoable).map((c) => c.id), ['slack', 'deals', 'page', 'coupon', 'price', 'pr']);
  assert.equal(ledgerUndoable(after[5]), false);
});
