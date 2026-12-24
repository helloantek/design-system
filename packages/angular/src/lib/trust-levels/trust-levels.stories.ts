import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsTrustLevels, type TrustAction, type TrustLevel } from './trust-levels';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8090-14550';

const meta = {
  title: 'Patterns/Trust Levels',
  decorators: [moduleMetadata({ imports: [DsTrustLevels] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Trust Levels** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsTrustLevels>\` with the same markup and \`ds-trust-levels\` classes as the React TrustLevels. Give it the \`agent\`, the \`[actions]\` (each with an \`id\`, \`label\`, \`tool\`, \`risk\`, optionally \`locked\`, \`riskyWhen\` and \`warning\`) and the \`[saved]\` levels; \`[(value)]\` holds the levels being edited, \`[(open)]\` the action whose rules are open, \`(save)\` and \`(discard)\` the footer. The levels are a Primary Tabs List working as a radio group. \`trustLevelChanges\`, \`trustLevelWarns\` and \`trustLevelKeyTarget\` from \`@helloantek/ds-core\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const ACTIONS: TrustAction[] = [
  { id: 'read', label: 'Read the help center', tool: 'notion' },
  { id: 'tag', label: 'Tag and sort tickets', tool: 'database' },
  { id: 'draft', label: 'Draft replies', tool: 'mail' },
  { id: 'send', label: 'Send replies', tool: 'mail', risk: 'risky', warning: 'Replies go to customers without you seeing them. 212 were sent last week.' },
  {
    id: 'refund',
    label: 'Give refunds',
    tool: 'google',
    risk: 'risky',
    riskyWhen: {
      rules: [
        { text: 'The amount is over', value: '€50' },
        { text: 'The customer joined less than', value: '30 days ago' },
      ],
      otherwise: 'Otherwise it gives the refund and tells you after.',
    },
    warning: 'Refunds go out without you seeing them.',
  },
  { id: 'delete', label: 'Delete customer data', tool: 'delete', risk: 'destructive', locked: true },
];

const SAVED: Record<string, TrustLevel> = { read: 'auto', tag: 'auto', draft: 'auto', send: 'risky', refund: 'risky', delete: 'ask' };

type Start = 'saved' | 'risky' | 'changed';

/** The React stories' SupportTrustLevels: pick a level, open Give refunds' rules, Save or Discard. */
class SupportTrustLevels {
  readonly actions = ACTIONS;
  readonly saved = signal(SAVED);
  readonly levels = signal<Record<string, TrustLevel>>(SAVED);
  readonly open: string | null;
  // Figma leaves the note out while the rules are open, to keep the card short.
  readonly note: string | undefined;
  constructor(start: Start = 'saved') {
    this.note = start === 'risky' ? undefined : 'Delete customer data is locked by your admin: it always asks first.';
    if (start === 'changed') this.levels.set({ ...SAVED, send: 'auto' });
    this.open = start === 'risky' ? 'refund' : null;
  }
}

const card = (s: string) => `
  <section dsTrustLevels agent="Support agent" [actions]="${s}.actions" [saved]="${s}.saved()" [value]="${s}.levels()" (valueChange)="${s}.levels.set($event)"
    [open]="${s}.open" (save)="${s}.saved.set($event)" [note]="${s}.note"></section>`;
const story = (start?: Start): StoryObj => ({
  render: () => ({ props: { s: new SupportTrustLevels(start) }, template: `<div style="width: 560px;">${card('s')}</div>` }),
});

/** Pick levels, open Give refunds' rules, Save or Discard. */
export const Playground = story();

/** Figma's Per action: each asks first, only when risky, or just runs. */
export const PerAction = story('saved');

/** Figma's If risky, explained: what makes this action ask. */
export const IfRiskyExplained = story('risky');

/** Figma's Changed: a risky action set to Just do it warns and waits for Save. */
export const Changed = story('changed');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new SupportTrustLevels('risky'), b: new SupportTrustLevels('changed'), c: new SupportTrustLevels('risky'), d: new SupportTrustLevels('changed') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('c')}${card('d')}</div>
      </div>`,
  }),
};
