import assert from 'node:assert/strict';
import { test } from 'node:test';
import { billingDiscount, billingMissing, billingTotals, formatBillingAmount, type BillingLineLike } from '../src/billing.ts';

const setUp: BillingLineLike = { id: 'setup', kind: 'product', price: 4999, repeat: 'once', timing: 'advance' };
const platform: BillingLineLike = { id: 'platform', kind: 'product', price: 1250, repeat: 'month', timing: 'advance' };

test('billingTotals: a one-off fee is the first invoice and the total', () => {
  assert.deepEqual(billingTotals([setUp], null), { firstInvoice: 4999, phaseTotal: 4999, atLeast: false });
});

test('billingTotals: a monthly product for 12 months with 10 % off its first 6 (the Figma numbers)', () => {
  const discount: BillingLineLike = { id: 'd', kind: 'discount', percent: 10, target: 'platform', months: 6 };
  const lines = [setUp, platform, discount];
  assert.equal(billingDiscount(discount, lines, 12), 750);
  assert.deepEqual(billingTotals(lines, 12), { firstInvoice: 6124, phaseTotal: 19249, atLeast: false });
});

test('billingTotals: a metered line in arrears and a minimum make the total "at least" the minimum', () => {
  const api: BillingLineLike = { id: 'api', kind: 'product', price: null, metered: true, repeat: 'month', timing: 'arrears' };
  const minimum: BillingLineLike = { id: 'min', kind: 'minimum', price: 20000, repeat: 'phase' };
  assert.deepEqual(billingTotals([platform, api, minimum], 12), { firstInvoice: 1250, phaseTotal: 20000, atLeast: true });
});

test('billingTotals: one payment has one amount: the first invoice and the total round the discount alike', () => {
  const kit: BillingLineLike = { id: 'kit', kind: 'product', price: 9.95, repeat: 'once', timing: 'advance' };
  const off: BillingLineLike = { id: 'off', kind: 'discount', percent: 10, target: 'kit' };
  assert.deepEqual(billingTotals([kit, off], 1), { firstInvoice: 8.95, phaseTotal: 8.95, atLeast: false });
  // Half a cent off: 12.25 × 10 % = 1.225.
  const half: BillingLineLike = { ...kit, price: 12.25 };
  const totals = billingTotals([half, off], 1);
  assert.equal(totals.firstInvoice, totals.phaseTotal);
  // Monthly: each invoice rounds its discount, and the total counts those invoices.
  const monthly: BillingLineLike = { id: 'm', kind: 'product', price: 9.95, repeat: 'month', timing: 'advance' };
  const monthlyOff: BillingLineLike = { id: 'o', kind: 'discount', percent: 10, target: 'm', months: 3 };
  assert.deepEqual(billingTotals([monthly, monthlyOff], 3), { firstInvoice: 8.95, phaseTotal: 26.85, atLeast: false });
});

test('billingTotals: a discount on a metered product leaves both totals alone until its price is known', () => {
  const fee: BillingLineLike = { id: 'fee', kind: 'product', price: 100, repeat: 'once', timing: 'advance' };
  const api: BillingLineLike = { id: 'api', kind: 'product', price: 50, metered: true, repeat: 'month', timing: 'arrears' };
  const off: BillingLineLike = { id: 'off', kind: 'discount', percent: 10, target: 'api', months: 12 };
  assert.equal(billingDiscount(off, [fee, api, off], 12), 0);
  assert.deepEqual(billingTotals([fee, api, off], 12), { firstInvoice: 100, phaseTotal: 100, atLeast: true });
});

test('billingTotals: a product without a price keeps both totals empty', () => {
  const unpriced = { ...platform, price: 0 };
  assert.ok(billingMissing(unpriced));
  assert.ok(!billingMissing(platform));
  assert.deepEqual(billingTotals([setUp, unpriced], 12), { firstInvoice: null, phaseTotal: null, atLeast: false });
});

test('formatBillingAmount: dollars and cents, a true minus sign', () => {
  assert.equal(formatBillingAmount(19249), '$19,249.00');
  assert.equal(formatBillingAmount(-750), '−$750.00');
});
