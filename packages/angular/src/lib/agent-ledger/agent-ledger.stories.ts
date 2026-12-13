import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { ledgerApplyUndo } from '@helloantek/ds-core';
import { riArrowGoBackLine, riBankCardLine, riDatabase2Line, riGithubFill, riMailLine, riNotionFill, riSlackFill } from '../internal/remix';
import { DsAgentLedger, DsAgentLedgerIcon, type LedgerChange } from './agent-ledger';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6400-6355';

const meta = {
  title: 'Patterns/Agent Ledger',
  decorators: [moduleMetadata({ imports: [DsAgentLedger, DsAgentLedgerIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Ledger** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentLedger>\` with the same markup and \`ds-agent-ledger\` classes as the React AgentLedger. Give it the \`[agent]\` and its \`[changes]\` (tool icons as named \`<ng-template dsAgentLedgerIcon="…">\`s); \`[(confirming)]\` is the change whose undo is being asked about, and a \`[notice]\` says what happened. It emits \`(undo)\`, \`(redo)\` and \`(noticeAction)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The ledger drawn in Figma (Agent Ledger, 6400:6355); the React stories' fixtures, with icons by name.
const ICONS = `<ng-template dsAgentLedgerIcon="mail">${riMailLine}</ng-template><ng-template dsAgentLedgerIcon="slack">${riSlackFill}</ng-template><ng-template dsAgentLedgerIcon="database">${riDatabase2Line}</ng-template><ng-template dsAgentLedgerIcon="notion">${riNotionFill}</ng-template><ng-template dsAgentLedgerIcon="card">${riBankCardLine}</ng-template><ng-template dsAgentLedgerIcon="github">${riGithubFill}</ng-template><ng-template dsAgentLedgerIcon="undo">${riArrowGoBackLine}</ng-template>`;

const AGENT = 'Launch agent';

const CHANGES: LedgerChange[] = [
  { id: 'email', action: 'Sent email', target: '3,812 customers', icon: 'mail', detail: 'New price and the code LAUNCH20', time: 'now', source: 'Mailchimp', final: true },
  { id: 'slack', action: 'Posted in #launch', target: 'New pricing is live', icon: 'slack', detail: 'With a link to the pricing page', time: '1m ago', source: 'Slack' },
  { id: 'deals', action: 'Updated 212 deals', target: 'Renewals in Q4', icon: 'database', before: '$29 per seat', after: '$34 per seat', time: '2m ago', source: 'CRM' },
  { id: 'page', action: 'Updated page', target: 'Pricing FAQ', icon: 'notion', before: '3 answers', after: '3 answers rewritten', time: '2m ago', source: 'Notion' },
  { id: 'coupon', action: 'Created coupon', target: 'LAUNCH20', icon: 'card', detail: '20% off the first year · ends in 7 days', time: '3m ago', source: 'Stripe' },
  {
    id: 'price',
    action: 'Changed price',
    target: 'Pro plan',
    icon: 'card',
    before: '$29 / month',
    after: '$34 / month',
    time: '3m ago',
    source: 'Stripe',
    also: ['deals'],
    alsoText: '212 deals go back to $29 per seat.',
    cannot: ['email'],
    cannotText: 'the email to 3,812 customers already went out with $34.',
  },
  { id: 'pr', action: 'Merged PR #482', target: 'Pricing page v2', icon: 'github', before: 'pricing-v2', after: 'main', time: '4m ago', source: 'GitHub' },
];

const UNDONE: LedgerChange[] = [
  { id: 'undid', action: 'Undid', target: 'Changed price', icon: 'undo', detail: 'Pro plan is $29 / month again; 212 deals back to $29 per seat', time: 'now', source: 'you', final: true },
  ...CHANGES.map((change) => (change.id === 'price' || change.id === 'deals' ? { ...change, undone: true } : change)),
];

const NOTICE = { text: "The price change and the 212 deals are undone. The email can't be taken back: the agent drafts a correction for you.", action: 'See draft' };

const story = (props: Record<string, unknown>, attrs = ''): StoryObj => ({
  render: () => ({
    props: { AGENT, ...props },
    template: `<div style="width: 600px;"><section dsAgentLedger [agent]="AGENT" [changes]="changes" ${attrs}>${ICONS}</section></div>`,
  }),
});

/** Point at a row and Undo: it asks first, then strikes the change through with Redo. */
export const Playground: StoryObj = {
  render: () => ({
    props: {
      AGENT,
      changes: CHANGES,
      notice: undefined as unknown,
      undo(this: { changes: LedgerChange[]; notice: unknown }, id: string) {
        this.changes = ledgerApplyUndo(this.changes, id);
        this.notice = NOTICE;
      },
      redo(this: { changes: LedgerChange[] }, id: string) {
        this.changes = this.changes.map((c) => (c.id === id ? { ...c, undone: false } : c));
      },
    },
    template: `<div style="width: 600px;"><section dsAgentLedger [agent]="AGENT" [changes]="changes" [notice]="notice" (undo)="undo($event)" (redo)="redo($event)">${ICONS}</section></div>`,
  }),
};

/** Figma's Changes. */
export const Changes = story({ changes: CHANGES });

/** Figma's Pointing at Undo. */
export const PointingAtUndo = story({ changes: CHANGES }, 'confirming="price"');

/** Figma's Undone. */
export const Undone = story({ changes: UNDONE, notice: NOTICE }, '[notice]="notice"');

/** Figma's Empty. */
export const Empty = story({ changes: [] });

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { CHANGES, UNDONE, NOTICE, AGENT },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 40px; align-items: start;">
          <section dsAgentLedger [agent]="AGENT + ' (' + scheme + ')'" [changes]="CHANGES" confirming="price">${ICONS}</section>
          <section dsAgentLedger [agent]="AGENT + ' (' + scheme + ', undone)'" [changes]="UNDONE" [notice]="NOTICE">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
