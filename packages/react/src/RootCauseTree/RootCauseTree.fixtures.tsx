import { RiBankCardLine, RiDatabase2Line, RiGithubFill, RiTerminalBoxLine } from '@remixicon/react';
import type { CauseNeeds, CauseNode, CauseStatus } from './RootCauseTree';

// The investigation drawn in Figma (Root Cause Tree, 6397:6135): why four checkout tests fail. Each state is one
// moment of it. The Angular stories use the same, with icons by name.

interface Moment {
  coupon: CauseStatus;
  amount: CauseStatus;
  cart: CauseStatus;
  times?: { coupon?: string; amount?: string; cart?: string; failure?: string };
}

const STRIPE_EVIDENCE = [
  { text: 'stripe.log has no errors in the failing runs.', status: 'done' as const },
  { text: 'All 4 test charges return 200 from Stripe test mode.', status: 'done' as const },
  { text: 'Not the cause: Stripe charges what it is sent.', status: 'skip' as const },
];

const tree = ({ coupon, amount, cart, times = {} }: Moment): CauseNode => ({
  id: 'failure',
  title: 'Checkout tests failing',
  icon: <RiTerminalBoxLine />,
  files: ['checkout.test.ts'],
  status: 'failed',
  note: 'Failed · 4 of 12',
  time: times.failure,
  gate: 'or',
  children: [
    {
      id: 'coupon',
      title: 'Coupon ignored',
      icon: <RiBankCardLine />,
      files: ['coupon.ts', 'cart.ts'],
      status: coupon,
      time: times.coupon,
      gate: 'and',
      evidence: [
        { text: 'The 4 failing tests all use a coupon.', status: 'done' },
        { text: 'Totals are right without a coupon.', status: 'done' },
        { text: 'Checking how coupon.ts passes the discount to Stripe…', status: 'checking' },
      ],
      children: [
        {
          id: 'amount',
          title: 'Sent as amount',
          icon: <RiBankCardLine />,
          files: ['coupon.ts'],
          status: amount,
          time: times.amount,
          evidence:
            amount === 'cause'
              ? [
                  { text: 'coupon.ts sends the discount as amount_off in cents, but seat prices are per seat.', status: 'done' },
                  { text: 'With 5 seats a 20% coupon takes off $2.40 instead of $12.', status: 'done' },
                  { text: 'Changing it to percent_off makes all 12 tests pass on a branch.', status: 'done' },
                ]
              : undefined,
          actions: amount === 'cause' ? ['Open the fix', 'Show the run'] : undefined,
        },
        { id: 'cart', title: 'Cart drops it', icon: <RiGithubFill />, files: ['total.ts', 'cart.ts'], status: cart, time: times.cart },
      ],
    },
    { id: 'stripe', title: 'Stripe errors', icon: <RiBankCardLine />, files: ['stripe.log'], status: 'ruled-out', time: '2:57', evidence: STRIPE_EVIDENCE },
    { id: 'fixtures', title: 'Stale fixtures', icon: <RiDatabase2Line />, files: ['prices.json'], status: 'ruled-out', time: '3:09' },
  ],
});

/** Investigating: the coupon hypothesis and the first of its causes are being checked. */
export const INVESTIGATING = tree({ coupon: 'checking', amount: 'checking', cart: 'untested' });

/** Found: the coupon is sent as an amount. */
export const FOUND = tree({ coupon: 'confirmed', amount: 'cause', cart: 'ruled-out', times: { cart: '5:10', failure: '5:42' } });

/** Stuck: every hypothesis is ruled out. */
export const STUCK = tree({ coupon: 'ruled-out', amount: 'ruled-out', cart: 'ruled-out', times: { coupon: '4:20', amount: '4:02', cart: '4:15' } });

export const NEEDS: CauseNeeds = {
  title: 'Every hypothesis is ruled out',
  evidence: [
    { text: 'The agent needs the CI logs from the last nightly run to go on.', status: 'need' },
    { text: 'Or add a hypothesis of your own.', status: 'need' },
  ],
  actions: ['Give access to CI logs', 'Add a hypothesis'],
};
