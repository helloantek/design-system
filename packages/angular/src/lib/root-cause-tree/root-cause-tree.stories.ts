import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riBankCardLine, riDatabase2Line, riGithubFill, riTerminalBoxLine } from '../internal/remix';
import { DsRootCauseTree, DsRootCauseTreeIcon, type CauseNeeds, type CauseNode, type CauseStatus } from './root-cause-tree';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6397-6135';

const meta = {
  title: 'Patterns/Root Cause Tree',
  decorators: [moduleMetadata({ imports: [DsRootCauseTree, DsRootCauseTreeIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Root Cause Tree** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsRootCauseTree>\` with the same markup and \`ds-root-cause-tree\` classes as the React RootCauseTree. Give it the \`[failure]\` with its hypotheses as \`children\` (icons as named \`<ng-template dsRootCauseTreeIcon="…">\`s) and, for when every hypothesis is ruled out, what the agent \`[needs]\`. \`[(open)]\` is the node shown below the tree; its buttons emit \`(action)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The investigation drawn in Figma (Root Cause Tree, 6397:6135); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsRootCauseTreeIcon="terminal">${riTerminalBoxLine}</ng-template><ng-template dsRootCauseTreeIcon="card">${riBankCardLine}</ng-template><ng-template dsRootCauseTreeIcon="database">${riDatabase2Line}</ng-template><ng-template dsRootCauseTreeIcon="github">${riGithubFill}</ng-template>`;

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
  icon: 'terminal',
  files: ['checkout.test.ts'],
  status: 'failed',
  note: 'Failed · 4 of 12',
  time: times.failure,
  gate: 'or',
  children: [
    {
      id: 'coupon',
      title: 'Coupon ignored',
      icon: 'card',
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
          icon: 'card',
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
        { id: 'cart', title: 'Cart drops it', icon: 'github', files: ['total.ts', 'cart.ts'], status: cart, time: times.cart },
      ],
    },
    { id: 'stripe', title: 'Stripe errors', icon: 'card', files: ['stripe.log'], status: 'ruled-out', time: '2:57', evidence: STRIPE_EVIDENCE },
    { id: 'fixtures', title: 'Stale fixtures', icon: 'database', files: ['prices.json'], status: 'ruled-out', time: '3:09' },
  ],
});

const INVESTIGATING = tree({ coupon: 'checking', amount: 'checking', cart: 'untested' });
const FOUND = tree({ coupon: 'confirmed', amount: 'cause', cart: 'ruled-out', times: { cart: '5:10', failure: '5:42' } });
const STUCK = tree({ coupon: 'ruled-out', amount: 'ruled-out', cart: 'ruled-out', times: { coupon: '4:20', amount: '4:02', cart: '4:15' } });

const NEEDS: CauseNeeds = {
  title: 'Every hypothesis is ruled out',
  evidence: [
    { text: 'The agent needs the CI logs from the last nightly run to go on.', status: 'need' },
    { text: 'Or add a hypothesis of your own.', status: 'need' },
  ],
  actions: ['Give access to CI logs', 'Add a hypothesis'],
};

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props,
    template: `<div style="width: 640px;"><section dsRootCauseTree [failure]="failure" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Every hypothesis is ruled out: give the agent the CI logs and it goes on; click any node to open it. */
export const Playground: StoryObj = {
  render: () => ({
    props: {
      failure: STUCK,
      needs: NEEDS,
      act(this: { failure: CauseNode }, event: { node: string | null; action: string }) {
        if (event.node === null && event.action === NEEDS.actions![0]) this.failure = INVESTIGATING;
      },
    },
    template: `<div style="width: 640px;"><section dsRootCauseTree [failure]="failure" [needs]="needs" (action)="act($event)">${ICONS}</section></div>`,
  }),
};

/** Figma's Investigating. */
export const Investigating = story({ failure: INVESTIGATING }, 'open="coupon"');

/** Figma's Root cause found. */
export const RootCauseFound = story({ failure: FOUND });

/** Figma's Hypothesis opened: Stripe errors, ruled out. */
export const HypothesisOpened = story({ failure: INVESTIGATING }, 'open="stripe"');

/** Figma's Stuck, needs you. */
export const Stuck = story({ failure: STUCK, needs: NEEDS }, '[needs]="needs"');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: {
      THEMED: Object.fromEntries(
        ['light', 'dark'].map((scheme) => [scheme, [{ ...INVESTIGATING, title: `${INVESTIGATING.title} (${scheme})` }, { ...FOUND, title: `${FOUND.title} (${scheme}, found)` }]]),
      ),
    },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsRootCauseTree [failure]="THEMED[scheme][0]">${ICONS}</section>
          <section dsRootCauseTree [failure]="THEMED[scheme][1]">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
