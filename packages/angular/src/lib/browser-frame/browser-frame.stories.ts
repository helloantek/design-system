import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsInput } from '../input/input';
import { DsBrowserFrame, type BrowserFrameStatus } from './browser-frame';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8375-18524';

// Figma's Browser Frame sample (8375:18524): an agent reviews Northwind order 2291 and stops at payment.
const REVIEW_URL = 'trade.northwind.com/order/2291/review';
const PAYMENT_URL = 'trade.northwind.com/checkout/payment';
const ORDER = [
  { id: 'shelf', label: 'Shelf unit, oak × 4', amount: '£356.00' },
  { id: 'lamp', label: 'Desk lamp, black × 6', amount: '£174.00' },
  { id: 'delivery', label: 'Delivery', amount: '£25.00' },
];
const items = ORDER.map((i) => `<li class="ds-browser-frame__item" data-step="${i.id}"><span>${i.label}</span><span>${i.amount}</span></li>`).join('');
const REVIEW = `
  <h4 class="ds-browser-frame__title">Review order</h4>
  <p class="ds-browser-frame__text">Order 2291 · ships to Acme Books, Leeds</p>
  <ul class="ds-browser-frame__items">${items}</ul>
  <div class="ds-browser-frame__item ds-browser-frame__item--total" data-step="total"><span>Total</span><span>£555.00</span></div>
  <div class="ds-browser-frame__actions">
    <button dsButton variant="ghost" size="sm" data-step="edit">Edit cart</button>
    <button dsButton size="sm" data-step="place">Place order</button>
  </div>`;
const payment = (card: string) => `
  <h4 class="ds-browser-frame__title">Payment</h4>
  <label class="ds-browser-frame__field"><span class="ds-browser-frame__label">Card number</span>${card}</label>
  <label class="ds-browser-frame__field"><span class="ds-browser-frame__label">Name on card</span><ds-input value="Riley Park" /></label>
  <div class="ds-browser-frame__actions"><button dsButton size="sm">Pay £555.00</button></div>`;
const PAYMENT = payment('<ds-input value="4242 4242 4242 4242" />');

type Moment = 'live' | 'loading' | 'paused' | 'failed';
const order = (m: Moment) =>
  ({
    live: `<section dsBrowserFrame url="${REVIEW_URL}" status="live" statusText="Agent is placing the order" pointerTarget="[data-step=place]">${REVIEW}</section>`,
    loading: `<section dsBrowserFrame url="${PAYMENT_URL}" status="loading" [progress]="0.4" statusText="Loading the payment page"></section>`,
    paused: `<section dsBrowserFrame url="${PAYMENT_URL}" status="paused" [tab]="{ title: 'Payment · Northwind Trade' }" control="The agent stopped at payment. Enter the card, then hand it back.">${PAYMENT}</section>`,
    failed: `<section dsBrowserFrame url="${REVIEW_URL}" status="failed" statusText="Agent stopped at step 4 of 6" error="trade.northwind.com took too long to answer (30 s)."></section>`,
  })[m];

interface Step {
  status: BrowserFrameStatus;
  url: string;
  text: string;
  target?: string;
  ms: number;
}

const STEPS: Step[] = [
  { status: 'loading', url: REVIEW_URL, text: 'Opening the order', ms: 1200 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking the items', target: '[data-step=shelf]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking the items', target: '[data-step=lamp]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking delivery', target: '[data-step=delivery]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is checking the total', target: '[data-step=total]', ms: 1100 },
  { status: 'live', url: REVIEW_URL, text: 'Agent is placing the order', target: '[data-step=place]', ms: 1600 },
  { status: 'loading', url: PAYMENT_URL, text: 'Loading the payment page', ms: 1400 },
  { status: 'paused', url: PAYMENT_URL, text: 'The agent stopped at payment. Enter the card, then hand it back.', ms: 0 },
];

/** The agent works through the order; Take over and Hand back pass the page between you. */
@Component({
  selector: 'ds-live-browser-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsBrowserFrame, DsButton, DsInput],
  styles: ':host { display: contents; }',
  template: `
    @if (done()) {
      <section dsBrowserFrame url="${PAYMENT_URL}" status="live" statusText="Order placed · the agent is saving the receipt" [labels]="{ takeOver: 'Start again' }" (takeOver)="restart()">
        <h4 class="ds-browser-frame__title">Thank you</h4>
        <p class="ds-browser-frame__text">Order 2291 is placed. A receipt is on its way to Acme Books.</p>
      </section>
    } @else {
      <section dsBrowserFrame [url]="step().url" [status]="status()" [statusText]="step().text" [progress]="progress()" [pointerTarget]="step().target"
        [tab]="{ title: onPayment() ? 'Payment · Northwind Trade' : 'Review order · Northwind Trade' }" [control]="taken() ?? last"
        (takeOver)="takeOver()" (handBack)="handBack()" (reload)="restart()">
        @if (onPayment()) {
          ${payment('<ds-input placeholder="1234 1234 1234 1234" [(value)]="card" />')}
        } @else {
          ${REVIEW}
        }
      </section>
    }
  `,
})
class LiveBrowserFrame {
  protected readonly last = STEPS[STEPS.length - 1].text;
  private readonly at = signal(0);
  protected readonly progress = signal(0);
  protected readonly taken = signal<string | null>(null);
  protected readonly done = signal(false);
  protected readonly card = signal('');
  protected readonly step = computed(() => STEPS[this.at()]);
  protected readonly status = computed<BrowserFrameStatus>(() => (this.taken() !== null || this.step().status === 'paused' ? 'paused' : this.step().status));
  protected readonly onPayment = computed(() => this.step().url === PAYMENT_URL && this.step().status !== 'loading');
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
    this.play();
  }

  private clear() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }

  // Each step waits its time, then the next; a loading step grows its progress line first.
  private play() {
    this.clear();
    const s = this.step();
    if (this.taken() !== null || this.done() || s.ms === 0) return;
    if (s.status === 'loading') {
      this.progress.set(0.1);
      this.timers.push(setTimeout(() => this.progress.set(0.7), 50));
    }
    this.timers.push(setTimeout(() => (this.at.update((n) => n + 1), this.play()), s.ms));
  }

  protected takeOver() {
    this.taken.set('The agent paused. Hand it back when you’re done.');
    this.clear();
  }

  protected handBack() {
    if (this.taken() !== null && this.step().status !== 'paused') {
      this.taken.set(null);
      this.play();
    } else this.done.set(true);
  }

  protected restart() {
    this.at.set(0);
    this.taken.set(null);
    this.done.set(false);
    this.card.set('');
    this.play();
  }
}

const meta: Meta = {
  title: 'Patterns/Browser Frame',
  decorators: [moduleMetadata({ imports: [DsBrowserFrame, DsButton, DsInput, LiveBrowserFrame] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Browser Frame** ([open in Figma](${FIGMA_URL})): a small browser window showing a page an agent works in, so people can watch and step in, on a native \`<section dsBrowserFrame>\`.

Give it the page's \`url\` and the page as content. Its \`status\` says who has the page: \`live\` (the agent drives: blue rings pulse round the frame, Live sits in the address bar, the page takes no input and the agent pointer moves to \`pointerTarget\`, a selector inside the page, or to \`pointer\` in px), \`loading\` (a \`progress\` line over a skeleton), \`paused\` (you have it: a tab, Back, Forward and Reload, an amber bar with the agent's \`control\` note and Hand back, \`(handBack)\`) or \`failed\` (the page says why, \`error\`, with Take over and Retry, \`(retry)\`). The footer says what the agent does (\`statusText\`) and offers Take over (\`(takeOver)\`). Driving the page is yours; \`pointerAt\` and \`browserFrameBadge\` (ds-core) work out the pointer and the badge.

**When to use:** showing an agent that uses a website for the user (filling a form, placing an order, checking a dashboard), live or as a replay, with a way to take control.
**When not to use:** a website the user browses themselves, or a static screenshot with no agent (use an image in a card).`,
      },
    },
  },
};

export default meta;

const box = (html: string) => `<div style="width: 560px; padding: 6px;">${html}</div>`;
const story = (m: Moment): StoryObj => ({ render: () => ({ template: box(order(m)) }) });

/** The agent opens the order, checks each line and places it, then stops at payment for you; Take over stops it anywhere. */
export const Playground: StoryObj = {
  render: () => ({ template: box('<ds-live-browser-frame />') }),
};

/** Figma's Live: the agent drives, the page is inert, the pointer is on Place order. */
export const Live = story('live');

/** Figma's Loading: the address and a progress line over a skeleton. */
export const Loading = story('loading');

/** Figma's Paused: you're in control, Hand back returns the page to the agent. */
export const Paused = story('paused');

/** Figma's Failed: the page didn't load, Retry or take over. */
export const Failed = story('failed');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 560px); gap: 40px; align-items: start;">
        ${order('live')}
        ${order('paused')}
      </div>`;
    return { template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
