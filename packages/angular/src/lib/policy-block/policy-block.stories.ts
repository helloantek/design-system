import { signal } from '@angular/core';
import { policyBlockNext } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riMailLineHidden } from '../internal/remix';
import { DsPolicyBlock, type PolicyBlockStatus } from './policy-block';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8092-15038';

const meta = {
  title: 'Patterns/Policy Block',
  decorators: [moduleMetadata({ imports: [DsPolicyBlock] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Policy Block** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsPolicyBlock>\` with the same markup and \`ds-policy-block\` classes as the React PolicyBlock. Give it the \`action\` (its tool icon, an \`<svg>\`, goes in the content), the \`rule\` and its \`source\`; \`[status]\` moves from blocked to asked (\`(ask)\`, \`(cancel)\`) and on to approved or declined, with the \`approver\`, the \`time\`, the decline's \`reason\` and \`proceedLabel\` (\`(proceed)\`). \`policyBlockNext\` from \`@helloantek/ds-core\` gives the next status.`,
      },
    },
  },
} satisfies Meta;

export default meta;

/** The React stories' OutboundEmailBlock: Ask for an exception asks, Cancel request takes the ask back. */
class OutboundEmailBlock {
  readonly status = signal<PolicyBlockStatus>('blocked');
  constructor(start: PolicyBlockStatus = 'blocked') {
    this.status.set(start);
  }
  approver() {
    return this.status() === 'asked' ? 'Dana Kim (Marketing)' : 'Dana Kim';
  }
  time() {
    const s = this.status();
    return s === 'asked' ? '4 min' : s === 'declined' ? '12 min' : undefined;
  }
  proceedLabel() {
    return this.status() === 'declined' ? 'Send to 180 beta users' : 'Send now';
  }
  ask() {
    this.status.set(policyBlockNext(this.status(), 'ask'));
  }
  cancel() {
    this.status.set(policyBlockNext(this.status(), 'cancel'));
  }
}

const card = (s: string) => `
  <section dsPolicyBlock
    action="Send “New pricing” to 2,400 trial users"
    rule="Emails to more than 500 people need approval from Marketing."
    source="Outbound email, rule 3 · set by Dana Kim"
    reason="“Send it to the 180 beta users first, then we decide.” The agent will send to the beta list instead."
    [status]="${s}.status()" [approver]="${s}.approver()" [time]="${s}.time()" [proceedLabel]="${s}.proceedLabel()"
    (ask)="${s}.ask()" (cancel)="${s}.cancel()">${riMailLineHidden}</section>`;
const story = (start?: PolicyBlockStatus): StoryObj => ({
  render: () => ({ props: { s: new OutboundEmailBlock(start) }, template: `<div style="width: 460px;">${card('s')}</div>` }),
});

/** Ask for an exception, then cancel the request. */
export const Playground = story();

/** Figma's In chat: the agent's next step was stopped by a rule. */
export const Blocked = story('blocked');

/** Figma's Asked: who has the request, and since when. */
export const Asked = story('asked');

/** Figma's Approved: for this run only. */
export const Approved = story('approved');

/** Figma's Declined: the reason, and what the agent does instead. */
export const Declined = story('declined');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new OutboundEmailBlock('blocked'), b: new OutboundEmailBlock('declined'), c: new OutboundEmailBlock('blocked'), d: new OutboundEmailBlock('declined') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 460px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 460px); gap: 40px; align-items: start;">${card('c')}${card('d')}</div>
      </div>`,
  }),
};
