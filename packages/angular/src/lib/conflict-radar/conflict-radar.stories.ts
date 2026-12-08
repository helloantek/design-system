import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riClaudeFill, riGeminiFill, riOpenaiFill } from '../internal/remix';
import { DsConflictRadar, DsConflictRadarIcon, type ConflictRadarAgent, type ConflictRadarFile } from './conflict-radar';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6366-5290';

const meta = {
  title: 'Patterns/Conflict Radar',
  decorators: [moduleMetadata({ imports: [DsConflictRadar, DsConflictRadarIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Conflict Radar** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsConflictRadar>\` with the same markup and \`ds-conflict-radar\` classes as the React ConflictRadar. Give it the \`[agents]\` (a column each) and the \`[files]\` (a row each, with the agents that changed it, whether they changed the same lines and each agent's way); logos are named \`<ng-template dsConflictRadarIcon="…">\`s. Picking a way emits \`(pick)\`; the app applies it and sets the file's \`kept\`. Merge emits \`(merge)\` once every conflict is settled.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The parallel work drawn in Figma (Conflict Radar, 6366:5290); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsConflictRadarIcon="claude">${riClaudeFill}</ng-template><ng-template dsConflictRadarIcon="openai">${riOpenaiFill}</ng-template><ng-template dsConflictRadarIcon="gemini">${riGeminiFill}</ng-template>`;

const AGENTS: ConflictRadarAgent[] = [
  { id: 'checkout', name: 'Checkout', icon: 'claude' },
  { id: 'stripe', name: 'Stripe v2', icon: 'openai' },
  { id: 'retries', name: 'Retries', icon: 'gemini' },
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

const TWO = [PAYMENT, RECEIPT, SPEC, STRIPE, RETRY, PACKAGE];
const PICKED = [{ ...PAYMENT, kept: 'stripe' }, RECEIPT, SPEC, STRIPE, RETRY, PACKAGE];
const SETTLED = [{ ...PAYMENT, kept: 'stripe' }, RECEIPT, { ...SPEC, kept: 'checkout' }, STRIPE, RETRY, PACKAGE];
const CLEAN = [STRIPE, RETRY, { ...RECEIPT, changes: ['checkout'] }];

const box = (content: string) => `<div style="width: 640px;">${content}</div>`;

/** Pick a way for each conflict, then Merge. */
export const Playground: StoryObj = {
  render: () => {
    const props = {
      agents: AGENTS,
      files: TWO,
      apply(this: { files: ConflictRadarFile[] }, { file, agent }: { file: string; agent: string }) {
        this.files = this.files.map((f) => (f.id === file ? { ...f, kept: agent } : f));
      },
    };
    return { props, template: box(`<section dsConflictRadar [agents]="agents" [files]="files" (pick)="apply($event)">${ICONS}</section>`) };
  },
};

/** Figma's Two conflicts, one opened. */
export const TwoConflicts: StoryObj = {
  render: () => ({ props: { agents: AGENTS, files: TWO }, template: box(`<section dsConflictRadar [agents]="agents" [files]="files">${ICONS}</section>`) }),
};

/** Figma's A way picked: payment.ts is kept, Checkout's way is picked for the tests. */
export const WayPicked: StoryObj = {
  render: () => ({
    props: { agents: AGENTS, files: PICKED, picked: { spec: 'checkout' } },
    template: box(`<section dsConflictRadar [agents]="agents" [files]="files" [picked]="picked">${ICONS}</section>`),
  }),
};

/** Figma's All settled: Merge is ready. */
export const AllSettled: StoryObj = {
  render: () => ({ props: { agents: AGENTS, files: SETTLED }, template: box(`<section dsConflictRadar [agents]="agents" [files]="files">${ICONS}</section>`) }),
};

/** Figma's No conflicts. */
export const NoConflicts: StoryObj = {
  render: () => ({ props: { agents: AGENTS, files: CLEAN }, template: box(`<section dsConflictRadar [agents]="agents" [files]="files">${ICONS}</section>`) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], agents: AGENTS, picked: PICKED, settled: SETTLED, choice: { spec: 'checkout' } },
    template: `<div style="display: grid;">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
          <section dsConflictRadar [agents]="agents" [files]="picked" [picked]="choice" [labels]="{ title: 'Parallel work (' + scheme + ')', files: 'Files (' + scheme + ')' }">${ICONS}</section>
          <section dsConflictRadar [agents]="agents" [files]="settled" [labels]="{ title: 'Parallel work (' + scheme + ', settled)', files: 'Files (' + scheme + ', settled)' }">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
