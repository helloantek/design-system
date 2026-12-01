import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsButtonGroup } from '../button-group/button-group';
import { DsDialogClose, DsDialogFooter, DsDialogTrigger } from '../dialog/modal-panel';
import { DsField, DsFieldGroup } from '../field/field';
import { DsInput } from '../input/input';
import { DsRadio, DsRadioGroup } from '../radio/radio';
import { DsSeparator } from '../separator/separator';
import { DsIcon } from '../slots/slots';
import { DsSwitch } from '../switch/switch';
import { DsTextarea } from '../textarea/textarea';
import { DsDrawer, type DrawerDirection } from './drawer';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=195-109';

const meta = {
  title: 'Components/Drawer',
  decorators: [
    moduleMetadata({
      imports: [DsDrawer, DsDialogTrigger, DsDialogClose, DsDialogFooter, DsButton, DsIcon, DsAvatar, DsBadge, DsButtonGroup, DsField, DsFieldGroup, DsInput, DsRadio, DsRadioGroup, DsSeparator, DsSwitch, DsTextarea],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Drawer** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-drawer>\`, a rounded modal panel, Figma Direction → \`direction\` (\`down\` at the bottom · \`up\` at the top · \`side\` on the end edge), with the Figma "Swipe handle" (\`swipeHandle\`; drag it towards the edge to close), the header (\`title\`, \`description\`, centred when down or up), any content and the footer in \`<ng-container dsDrawerFooter>\`, whose buttons stack full-width with the main action first. It floats 8 px from the edge: 664 px wide when down or up, 384 px wide and full-height on the side (\`width\` changes it). It behaves like Dialog and Sheet: a native modal \`<dialog>\`, focus inside, Escape or a click on the backdrop closes it and focus goes back to the trigger (\`dsDrawerTrigger\`, or \`[(open)]\`); \`dsDrawerClose\` makes a button close it. Figma's Drawer has no Close button; \`closeButton\` adds one.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const muted = 'margin: 0px; color: var(--ds-muted-foreground);';
const strong = 'margin: 0px; font-weight: 500;';
const row = 'display: flex; justify-content: space-between; align-items: center; gap: 12px;';
const status = 'margin: 0px; min-height: 20px; font-family: var(--ds-font-sans); font-size: 14px; color: var(--ds-muted-foreground);';
const lorem = "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text.";

type PlaygroundArgs = { direction: DrawerDirection; swipeHandle: boolean; title: string; description: string; footer: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { direction: 'down', swipeHandle: true, title: 'Drawer title', description: 'Drawer description — what this panel is for.', footer: true },
  argTypes: {
    direction: { name: 'Direction', control: 'inline-radio', options: ['down', 'up', 'side'] },
    swipeHandle: { name: 'Swipe handle' },
    footer: { name: 'Footer' },
  },
  render: (args) => ({
    props: { ...args, lorem },
    template: `<ds-drawer [direction]="direction" [swipeHandle]="swipeHandle" [title]="title || undefined" [description]="description || undefined" [aria-label]="title ? undefined : 'Drawer'">
      <button dsButton dsDrawerTrigger variant="outline">Open drawer</button>
      <p [style]="direction === 'side' ? 'margin: 0px;' : 'margin: 0px; text-align: center;'">{{ lorem }}</p>
      @if (footer) {
        <ng-container dsDrawerFooter>
          <button dsButton dsDrawerClose>Continue</button>
          <button dsButton dsDrawerClose variant="outline">Cancel</button>
        </ng-container>
      }
    </ds-drawer>`,
  }),
};

const week = [62, 70, 48, 81, 55, 74, 40, 66, 79, 52, 72, 58, 90];
const record: [string, string][] = [
  ['Name', 'Northwind Labs'],
  ['Owner', 'Mira Okafor'],
  ['Industry', 'Logistics software'],
  ['Headcount', '101–250'],
  ['Revenue', '$50M–$100M'],
  ['Website', 'northwind.example.com'],
  ['Last interaction', '17h ago'],
];
const updates = [
  { title: 'Mira Okafor mentioned you', text: '“Can you check the Lisbon itinerary before Friday?”', when: 'Just now', kind: 'mention' },
  { title: 'Receipt saved', text: 'cafe-receipt.jpg was added to Lisbon trip.', when: '2 hours ago', kind: 'action' },
  { title: 'Check-in is open', text: 'SFO → ATH departs Thu, Oct 15 at 16:05.', when: 'Yesterday', kind: 'action' },
  { title: 'Jonas Lindqvist shared a note', text: 'Packing list for the trailhead and the cabin.', when: 'Oct 1', kind: 'mention' },
];

/** The Figma demos: each button opens one. What a drawer did shows below. */
export const Demos: StoryObj = {
  render: () => {
    const result = signal('');
    const steps = signal(8000);
    const filter = signal<'all' | 'mention' | 'action'>('all');
    return {
      props: {
        result,
        steps,
        filter,
        shown: computed(() => updates.filter((u) => filter() === 'all' || u.kind === filter())),
        stepsText: computed(() => steps().toLocaleString('en-US')),
        bars: week.map((h, i) => `flex: 1 1 0%; height: ${h}%; border-radius: 4px; background: ${i === week.length - 1 ? 'var(--ds-primary)' : 'var(--ds-fill-2)'};`),
        record,
        filters: [
          ['all', 'All'],
          ['mention', 'Mentions'],
          ['action', 'Actions'],
        ],
        payItems: ['Payment methods', 'Autopay', 'Payment preferences', 'Subscriptions'],
      },
      template: `<div style="display: grid; gap: 16px; justify-items: start;">
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <ds-drawer width="384px" title="Daily step goal" description="Set how many steps you want to walk each day.">
            <button dsButton dsDrawerTrigger variant="outline">Step goal</button>
            <div style="display: flex; align-items: center; justify-content: center; gap: 32px;">
              <button dsButton variant="outline" aria-label="Fewer steps" [disabled]="steps() <= 1000" (click)="steps.set(steps() - 500)"><span dsIcon aria-hidden="true">−</span></button>
              <div style="display: grid; text-align: center;">
                <span aria-live="polite" style="font-size: 40px; line-height: 44px; font-weight: 600;">{{ stepsText() }}</span>
                <span style="${muted}">steps a day</span>
              </div>
              <button dsButton variant="outline" aria-label="More steps" (click)="steps.set(steps() + 500)"><span dsIcon aria-hidden="true">+</span></button>
            </div>
            <div aria-hidden="true" style="display: flex; align-items: flex-end; gap: 6px; height: 96px;">
              @for (bar of bars; track $index) {
                <span [attr.style]="bar"></span>
              }
            </div>
            <ng-container dsDrawerFooter>
              <button dsButton dsDrawerClose (click)="result.set('Goal set to ' + stepsText() + ' steps')">Save goal</button>
              <button dsButton dsDrawerClose variant="outline">Cancel</button>
            </ng-container>
          </ds-drawer>

          <ds-drawer direction="side" closeButton title="Northwind Labs">
            <button dsButton dsDrawerTrigger variant="outline">Company record</button>
            <dl style="display: grid; gap: 10px; margin: 0px;">
              @for (r of record; track r[0]) {
                <div style="display: grid; grid-template-columns: 128px 1fr; gap: 12px;">
                  <dt style="${muted}">{{ r[0] }}</dt>
                  <dd style="margin: 0px;">
                    @if (r[0] === 'Industry') { <span dsBadge variant="soft">{{ r[1] }}</span> } @else { {{ r[1] }} }
                  </dd>
                </div>
              }
            </dl>
            <div dsSeparator></div>
            <p style="${muted}">Account summary</p>
            <p style="margin: 0px;">Priya from Northwind Labs asked about route planning for their fleet and requested a demo. No opportunity yet — reply with a short overview and propose times for an intro call.</p>
            <p style="${muted}">About the company</p>
            <p style="margin: 0px;">Northwind Labs builds dispatch software for regional delivery fleets, sold per vehicle to logistics teams.</p>
            <div style="${row}">
              <p style="${muted}">Open tasks</p>
              <button dsButton variant="ghost" size="sm">See all</button>
            </div>
            <p style="margin: 0px;">Reply to Priya with times for an intro call</p>
          </ds-drawer>

          <ds-drawer direction="side" closeButton title="Updates" description="3 new since yesterday">
            <button dsButton dsDrawerTrigger variant="outline">Notifications</button>
            <div dsButtonGroup aria-label="Show">
              @for (f of filters; track f[0]) {
                <button dsButton size="sm" [variant]="filter() === f[0] ? 'secondary' : 'outline'" [attr.aria-pressed]="filter() === f[0]" (click)="filter.set($any(f[0]))">{{ f[1] }}</button>
              }
            </div>
            <ul aria-label="Recent" style="display: grid; gap: 16px; margin: 0px; padding: 0px; list-style: none;">
              @for (u of shown(); track u.title) {
                <li style="display: grid; gap: 2px;">
                  <span style="${strong}">{{ u.title }}</span>
                  <span>{{ u.text }}</span>
                  <span style="${muted}">{{ u.when }}</span>
                </li>
              }
            </ul>
          </ds-drawer>

          <ds-drawer direction="side" closeButton aria-label="Account">
            <button dsButton dsDrawerTrigger variant="outline">Account</button>
            <div style="display: flex; align-items: center; gap: 12px;">
              <span dsAvatar initials="MC" name="Maya Chen"></span>
              <span style="${strong} font-size: 16px;">Maya Chen</span>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <div style="padding: 12px; border-radius: 12px; background: var(--ds-muted);">
                <p style="${muted}">Wallet balance</p>
                <p style="${strong} font-size: 20px; line-height: 28px;">$12.40</p>
              </div>
              <div style="padding: 12px; border-radius: 12px; background: var(--ds-muted);">
                <p style="${muted}">Spending limit</p>
                <p style="${strong} font-size: 20px; line-height: 28px;">$3,500</p>
              </div>
            </div>
            <div dsSeparator></div>
            <p style="${muted}">How you pay</p>
            @for (item of payItems; track item) {
              <button dsButton variant="ghost" style="justify-content: flex-start;" (click)="result.set(item + ' opened')">{{ item }}</button>
            }
            <div dsSeparator></div>
            <ds-switch label="Cashback on every ride" [checked]="true" />
          </ds-drawer>

          <ds-drawer direction="side" closeButton title="New automation">
            <button dsButton dsDrawerTrigger variant="outline">New automation</button>
            <div dsFieldGroup>
              <div dsField label="Name"><ds-input value="Weekly docs clarity review" /></div>
              <fieldset dsRadioGroup label="When should it run?" value="publish">
                <ds-radio value="publish" label="Content update" caption="When a page is published" />
                <ds-radio value="schedule" label="Custom schedule" caption="On a recurring schedule" />
                <ds-radio value="merge" label="Code change" caption="When a pull request merges" />
              </fieldset>
              <div dsField label="Context repository" description="Cloned so the agent can read the code."><ds-input value="northwind/docs-site" /></div>
              <div dsField label="Additional prompt" description="Appended to our prompt on every run."><ds-textarea value="You are a copy editor polishing product docs for clarity and tone." /></div>
            </div>
            <ng-container dsDrawerFooter>
              <button dsButton dsDrawerClose (click)="result.set('Automation created')">Create automation</button>
              <button dsButton dsDrawerClose variant="outline">Cancel</button>
            </ng-container>
          </ds-drawer>

          <ds-drawer direction="up" title="You're offline" description="Changes are saved on this device and sync when you reconnect.">
            <button dsButton dsDrawerTrigger variant="outline">From the top</button>
            <ng-container dsDrawerFooter><button dsButton dsDrawerClose>Got it</button></ng-container>
          </ds-drawer>
        </div>
        <p role="status" style="${status}">{{ result() }}</p>
      </div>`,
    };
  },
};

// The drawer's markup drawn in the page, not fixed to an edge, for comparing the Directions.
const still = (direction: DrawerDirection, bindings: string) => {
  const handle = direction === 'side' ? '' : '<div class="ds-drawer__handle" aria-hidden="true"><span class="ds-drawer__bar"></span></div>';
  return `<div class="ds-drawer ds-drawer--${direction}" role="dialog" aria-label="Direction ${direction}" style="display: flex; position: static;" [style.animation]="'none'" ${bindings}>
  ${direction === 'down' ? handle : ''}
  <div class="ds-drawer__header">
    <div class="ds-drawer__heading">
      <h2 class="ds-drawer__title">Direction ${direction}</h2>
      <p class="ds-drawer__description">Drawer description — what this panel is for.</p>
    </div>
  </div>
  <div class="ds-drawer__body">
    <p style="${direction === 'side' ? 'margin: 0px;' : 'margin: 0px; text-align: center;'}">${lorem}</p>
  </div>
  <div class="ds-drawer__footer">
    <button dsButton>Continue</button>
    <button dsButton variant="outline">Cancel</button>
  </div>
  ${direction === 'up' ? handle : ''}
</div>`;
};

/** Figma Direction, drawn in the page: down (handle on top), up (handle below) and side (here 480 px tall). */
export const Directions: StoryObj = {
  render: () => ({
    template: `<div style="display: flex; gap: 24px; flex-wrap: wrap; align-items: flex-start;">
      <div style="display: grid; gap: 24px;">
        ${still('down', `[style.width]="'min(664px, 100%)'"`)}
        ${still('up', `[style.width]="'min(664px, 100%)'"`)}
      </div>
      ${still('side', `[style.height]="'480px'"`)}
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px;">${still('down', `[style.width]="'100%'" [style.max-width]="'100%'"`)}</div>
      <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px;">${still('down', `[style.width]="'100%'" [style.max-width]="'100%'"`)}</div>
    </div>`,
  }),
};
