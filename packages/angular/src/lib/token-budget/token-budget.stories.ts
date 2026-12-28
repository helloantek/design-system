import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsTokenBudget, type TokenBudgetItem, type TokenBudgetView } from './token-budget';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8136-16462';

const agents = (research: number, support: number, invoice: number, nightly: number): TokenBudgetItem[] => [
  { id: 'research-agent', name: 'research-agent', team: 'Research', used: research, share: 2_000_000 },
  { id: 'support-bot', name: 'support-bot', team: 'Support', used: support, share: 2_000_000 },
  { id: 'invoice-agent', name: 'invoice-agent', team: 'Finance', used: invoice, share: 1_000_000 },
  { id: 'nightly-sync', name: 'nightly-sync', team: 'Finance', used: nightly, share: 500_000 },
];
const DAY_25 = agents(1_840_000, 1_200_000, 460_000, 210_000);
const DAY_24_OVER = agents(1_970_000, 1_330_000, 510_000, 620_000);
/** What each agent uses on a day like the last ones. */
const A_DAY = [40_000, 190_000, 90_000, 70_000];

type DecemberState = 'agents' | 'alert-55' | 'over' | 'teams';

/** Figma's states of the month. */
const december = (state: DecemberState) => ({
  items: state === 'over' ? DAY_24_OVER : DAY_25,
  day: state === 'over' ? 24 : 25,
  alert: state === 'alert-55' ? 55 : 80,
  view: (state === 'teams' ? 'teams' : 'agents') as TokenBudgetView,
});

/** The month live: each day adds tokens; the pace, the bars and the order follow. */
@Component({
  selector: 'ds-live-month',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsButton, DsTokenBudget],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 16px;">
      <section dsTokenBudget [budget]="5500000" [items]="items()" month="December" [day]="day()" [daysInMonth]="31" end="Dec 31" resets="Jan 1" editSharesButton (editShares)="share()"></section>
      <div style="display: flex; gap: 8px;">
        <button dsButton variant="outline" size="sm" [disabled]="day() === 31" (click)="next()">Next day</button>
        <button dsButton variant="ghost" size="sm" (click)="reset()">Start over</button>
      </div>
    </div>
  `,
})
class LiveMonth {
  protected readonly day = signal(25);
  protected readonly items = signal(DAY_25);

  protected next() {
    this.day.update((day) => day + 1);
    this.items.update((items) => items.map((item, i) => ({ ...item, used: item.used + A_DAY[i] })));
  }

  protected share() {
    this.items.update((items) => items.map((item) => (item.used > item.share ? { ...item, share: Math.ceil(item.used / 250_000) * 250_000 } : item)));
  }

  protected reset() {
    this.day.set(25);
    this.items.set(DAY_25);
  }
}

const meta = {
  title: 'Patterns/Token Budget',
  decorators: [moduleMetadata({ imports: [DsTokenBudget, LiveMonth] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Token Budget** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsTokenBudget>\` with the same markup and \`ds-token-budget\` classes as the React TokenBudget. \`[budget]\` is the month's allowance, \`[items]\` the agents with what they used and their share; \`[day]\` of \`[daysInMonth]\` gives the pace. \`[(view)]\` switches to the sums per team, \`[(alert)]\` is the slider, which starts at \`defaultAlert\`. \`editSharesButton\` shows Edit shares (\`(editShares)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsTokenBudget [budget]="5500000" [items]="${s}.items" month="December" [day]="${s}.day" [daysInMonth]="31" end="Dec 31" resets="Jan 1" [view]="${s}.view" [alert]="${s}.alert" editSharesButton></section>`;
const story = (state: DecemberState): StoryObj => ({
  render: () => ({ props: { a: december(state) }, template: `<div style="width: 560px;">${card('a')}</div>` }),
});

/** Move the alert, switch to Teams, or let the days pass: the bars, the pace and the order follow. Edit shares raises the share of an agent that is over. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 560px;"><ds-live-month /></div>` }),
};

/** Figma's Agents: one is past the alert. */
export const Agents = story('agents');

/** Figma's Alert moved to 55%: another agent passes it. */
export const AlertAt55 = story('alert-55');

/** Figma's Over: a share is used up and the month overruns. */
export const Over = story('over');

/** Figma's Teams: the same agents summed per team. */
export const Teams = story('teams');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: december('agents'), b: december('over') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
