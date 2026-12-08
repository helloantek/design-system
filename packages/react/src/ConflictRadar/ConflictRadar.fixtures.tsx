import { RiClaudeFill, RiGeminiFill, RiOpenaiFill } from '@remixicon/react';
import type { ConflictRadarAgent, ConflictRadarFile } from './ConflictRadar';

// The parallel work drawn in Figma (Conflict Radar, 6366:5290): three agents on their own branches of a checkout.
// Each state is one moment of it. The Angular stories use the same, with icons by name.

export const AGENTS: ConflictRadarAgent[] = [
  { id: 'checkout', name: 'Checkout', icon: <RiClaudeFill /> },
  { id: 'stripe', name: 'Stripe v2', icon: <RiOpenaiFill /> },
  { id: 'retries', name: 'Retries', icon: <RiGeminiFill /> },
];

const PAYMENT: ConflictRadarFile = {
  id: 'payment',
  path: 'src/checkout/payment.ts',
  changes: ['checkout', 'stripe', 'retries'],
  conflict: true,
  lines: '40–80',
  ways: {
    checkout: 'Waits for the charge to settle before the receipt renders.',
    stripe: 'Moves to PaymentIntents.confirm with an idempotency key.',
    retries: 'Wraps the charge in three retries with backoff.',
  },
};
const RECEIPT: ConflictRadarFile = { id: 'receipt', path: 'src/checkout/receipt.tsx', changes: ['checkout', 'retries'] };
const SPEC: ConflictRadarFile = {
  id: 'spec',
  path: 'tests/checkout.spec.ts',
  changes: ['checkout', 'retries'],
  conflict: true,
  lines: '12–30',
  ways: { checkout: 'Waits for the charge event in every checkout test.', retries: 'Adds a test that fails the first two charges.' },
};
const STRIPE: ConflictRadarFile = { id: 'stripe-lib', path: 'src/lib/stripe.ts', changes: ['stripe'] };
const RETRY: ConflictRadarFile = { id: 'retry-lib', path: 'src/lib/retry.ts', changes: ['retries'] };
const PACKAGE: ConflictRadarFile = { id: 'package', path: 'package.json', changes: ['stripe'] };

/** Two conflicts, the first one opened. */
export const TWO = [PAYMENT, RECEIPT, SPEC, STRIPE, RETRY, PACKAGE];

/** payment.ts kept Stripe v2's way; checkout.spec.ts is open with Checkout's way picked, not applied yet. */
export const PICKED = [{ ...PAYMENT, kept: 'stripe' }, RECEIPT, SPEC, STRIPE, RETRY, PACKAGE];

/** Both conflicts settled. */
export const SETTLED = [{ ...PAYMENT, kept: 'stripe' }, RECEIPT, { ...SPEC, kept: 'checkout' }, STRIPE, RETRY, PACKAGE];

/** The agents changed different files. */
export const CLEAN = [STRIPE, RETRY, { ...RECEIPT, changes: ['checkout'] }];
