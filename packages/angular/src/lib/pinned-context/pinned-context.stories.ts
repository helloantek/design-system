import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsPinnedContext, DsPinnedContextIcon, type ContextPin, type PinFact } from './pinned-context';
import { riClaudeFill } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8480-20677';

const meta = {
  title: 'Patterns/Pinned Context',
  decorators: [moduleMetadata({ imports: [DsButton, DsPinnedContext, DsPinnedContextIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Pinned Context** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsPinnedContext>\` with the same markup and \`ds-pinned-context\` classes as the React PinnedContext. The \`message\` offers its \`facts\` as chips; pressing one pins it (\`[(pins)]\`, newest first), pressing it again, or Unpin, gives it back. A pin is edited in place (Enter saves, Esc cancels) and shows how many replies used it; the \`answer\` lists the pins it \`used\`. The assistant's logo is marked \`dsPinnedContextIcon\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample, as ds-react's PinnedContext.fixtures has it.
const MESSAGE = 'Plan three days in Lisbon for two of us. Budget €900, we love food and walking.';
const FACTS: PinFact[] = [
  { id: 'budget', label: 'Budget €900', text: 'Budget is €900' },
  { id: 'two', label: 'For two' },
  { id: 'food', label: 'Food and walking' },
];
const PLAN = 'Day 1: Alfama on foot, lunch at a tasca, sunset at Senhora do Monte. Day 2: Belém and pastéis, dinner in Cais do Sodré. Day 3: LX Factory and a food market.';
const SWAP = 'Day 3 swap: skip the taxi to LX Factory and walk the river from Cais do Sodré, about 40 minutes, with lunch at Time Out Market. It keeps the trip at €860 for two.';

const FOOD: ContextPin = { id: 'food', text: 'Food and walking', uses: 1 };
const TWO: ContextPin = { id: 'two', text: 'For two', uses: 2 };
const BUDGET: ContextPin = { id: 'budget', text: 'Budget is €900', uses: 2 };

type PinnedMoment = 'empty' | 'pinned' | 'used' | 'editing' | 'unpinned';

const PINS: Record<PinnedMoment, ContextPin[]> = {
  empty: [],
  pinned: [{ ...BUDGET, uses: 0 }],
  used: [FOOD, TWO, BUDGET],
  editing: [FOOD, TWO, BUDGET],
  unpinned: [FOOD, BUDGET],
};


const logo = riClaudeFill.replace('<svg ', '<svg dsPinnedContextIcon ');
const box = (node: string) => `<div style="width: min(500px, -32px + 100vw);">${node}</div>`;
const card = (attrs: string) => `<section dsPinnedContext [message]="message" [facts]="facts" assistant="Claude" ${attrs}>${logo}</section>`;
const pinned = (moment: PinnedMoment) =>
  card(
    [
      `[pins]="pins.${moment}"`,
      moment === 'used' ? '[answer]="swap" [used]="used"' : '[answer]="plan"',
      moment === 'pinned' ? 'lit="budget"' : '',
      moment === 'editing' ? 'editing="budget" draft="Budget is €1,100"' : '',
    ]
      .filter(Boolean)
      .join(' '),
  );
const props = { message: MESSAGE, facts: FACTS, plan: PLAN, swap: SWAP, pins: PINS, used: ['Budget is €900', 'Food and walking'] };
const still = (moment: PinnedMoment): StoryObj => ({ render: () => ({ props, template: box(pinned(moment)) }) });

/** Pin facts from the message, edit or unpin them, then ask again: the reply lists the pins it used. */
export const Playground: StoryObj = {
  render: () => {
    const pins = signal<ContextPin[]>([]);
    const used = signal<string[] | null>(null);
    const ask = () => {
      used.set(pins().map((p) => p.text));
      pins.update((all) => all.map((p) => ({ ...p, uses: p.uses + 1 })));
    };
    return {
      props: { ...props, pins, used, ask, none: [] },
      template: box(`
        <div style="display: grid; gap: 12px; justify-items: start;">
          <div style="width: 100%;">${card('[pins]="pins()" (pinsChange)="pins.set($event)" [answer]="used() ? swap : plan" [used]="used() ?? none"')}</div>
          <button dsButton variant="outline" size="sm" (click)="ask()">Ask for another day 3</button>
        </div>`),
    };
  },
};

/** Figma's Nothing pinned: the message offers its facts as chips. */
export const NothingPinned: StoryObj = still('empty');
/** Figma's Just pinned: the new pin is lit. */
export const JustPinned: StoryObj = still('pinned');
/** Figma's In use: each pin counts the replies that used it, replies list them. */
export const InUse: StoryObj = still('used');
/** Figma's Editing: the pin becomes a field, Enter saves, Esc cancels. */
export const Editing: StoryObj = still('editing');
/** Figma's Unpinned: the fact goes back to its message as a chip. */
export const Unpinned: StoryObj = still('unpinned');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 500px 500px; gap: 40px; align-items: start;">
        ${pinned('used')}
        ${pinned('pinned')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
