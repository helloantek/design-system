import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsButtonGroup } from '../button-group/button-group';
import { DsCheckbox } from '../checkbox/checkbox';
import { DsDialogClose, DsDialogFooter, DsDialogTrigger } from '../dialog/modal-panel';
import { DsField, DsFieldGroup } from '../field/field';
import { DsInput } from '../input/input';
import { DsKbd, DsKbdGroup } from '../kbd/kbd';
import { DsSeparator } from '../separator/separator';
import { DsIcon } from '../slots/slots';
import { DsTextarea } from '../textarea/textarea';
import { DsSheet, type SheetSide } from './sheet';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=188-115';

const meta = {
  title: 'Components/Sheet',
  decorators: [
    moduleMetadata({
      imports: [DsSheet, DsDialogTrigger, DsDialogClose, DsDialogFooter, DsButton, DsIcon, DsAvatar, DsBadge, DsButtonGroup, DsCheckbox, DsField, DsFieldGroup, DsInput, DsKbd, DsKbdGroup, DsSeparator, DsTextarea],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Sheet** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-sheet>\`, a modal panel along an edge of the screen, Figma Side → \`side\` (\`right\` · \`left\` · \`top\` · \`bottom\`), with the header (\`title\`, \`description\`, Figma "Close button" → \`closeButton\`), any content and the footer in \`<ng-container dsSheetFooter>\`, whose buttons stack full-width with the main action first. Left and right sheets are full-height and 384 px wide (\`width\`); top and bottom are full-width and as tall as their content. It behaves like Dialog: a native modal \`<dialog>\`, focus inside, Escape, Close or a click on the backdrop closes it and focus goes back to the trigger (\`dsSheetTrigger\`, or \`[(open)]\`); \`dsSheetClose\` makes a button close it.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const muted = 'margin: 0px; color: var(--ds-muted-foreground);';
const strong = 'margin: 0px; font-weight: 500;';
const row = 'display: flex; justify-content: space-between; align-items: center; gap: 12px;';
// A footer row of two buttons sharing the width (the 80 px footers of the demos).
const pair = 'display: grid; grid-template-columns: 1fr 1fr; gap: 8px;';
const status = 'margin: 0px; min-height: 20px; font-family: var(--ds-font-sans); font-size: 14px; color: var(--ds-muted-foreground);';

type PlaygroundArgs = { side: SheetSide; title: string; description: string; closeButton: boolean; footer: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { side: 'right', title: 'Sheet title', description: 'Sheet description — what this panel is for.', closeButton: true, footer: true },
  argTypes: {
    side: { name: 'Side', control: 'inline-radio', options: ['right', 'left', 'top', 'bottom'] },
    closeButton: { name: 'Close button' },
    footer: { name: 'Footer' },
  },
  render: (args) => ({
    props: args,
    template: `<ds-sheet [side]="side" [title]="title || undefined" [description]="description || undefined" [aria-label]="title ? undefined : 'Sheet'" [closeButton]="closeButton">
      <button dsButton dsSheetTrigger variant="outline">Open sheet</button>
      <p style="margin: 0px;">Sheet content — a form, settings, a list; it scrolls when taller than the panel.</p>
      @if (footer) {
        <ng-container dsSheetFooter>
          <button dsButton dsSheetClose>Save changes</button>
          <button dsButton dsSheetClose variant="outline">Cancel</button>
        </ng-container>
      }
    </ds-sheet>`,
  }),
};

const slots = ['12–1 PM', '1–2 PM', '5–6 PM', '6–7 PM', '7–8 PM'];

type Keys = { keys: string[]; then?: boolean; label?: string };
const shortcuts: [string, [string, Keys][]][] = [
  ['General', [['Open command menu', { keys: ['⌘', 'K'], label: 'Command' }], ['Search mail', { keys: ['/'] }], ['Show shortcuts', { keys: ['?'] }]]],
  ['Navigation', [['Go to inbox', { keys: ['G', 'I'], then: true }], ['Go to sent', { keys: ['G', 'S'], then: true }], ['Next conversation', { keys: ['J'] }], ['Previous conversation', { keys: ['K'] }]]],
  ['Actions', [['Compose', { keys: ['C'] }], ['Reply', { keys: ['R'] }], ['Archive', { keys: ['E'] }], ['Snooze', { keys: ['H'] }]]],
];

const comments = [
  { who: 'Maya Chen', when: '2h', where: 'Day 3 · Cooking class', text: 'Can we move the cooking class to Thursday? Friday is the only free evening for the fado show.', replies: 2 },
  { who: 'Leo Park', when: '5h', where: 'Day 2 · Belém', text: 'Booked the 10:00 slot for the tower. Tickets are in the shared folder.', replies: 0 },
  { who: 'Ana Ruiz', when: 'Yesterday', where: 'Hotel', text: 'Is breakfast included, or should we plan a café each morning?', replies: 1 },
];
const initials = (name: string) =>
  name
    .split(' ')
    .map((p) => p[0])
    .join('');

/** The Figma demos: each button opens one. What a sheet did shows below. */
export const Demos: StoryObj = {
  render: () => {
    const result = signal('');
    const slot = signal('5–6 PM');
    const query = signal('');
    const tab = signal<'open' | 'resolved'>('open');
    const groups = computed(() =>
      shortcuts.map(([group, items]) => [group, items.filter(([label]) => label.toLowerCase().includes(query().toLowerCase()))] as const).filter(([, items]) => items.length),
    );
    return {
      props: {
        result,
        slot,
        query,
        tab,
        groups,
        slots,
        comments,
        initials,
        guests: [
          ['Maya Chen', 'Organizer'],
          ['Leo Park', 'Going'],
          ['Ana Ruiz', 'Going'],
        ],
        details: [
          ['Payment method', 'Visa 4242'],
          ['Customer', 'Maya Chen'],
          ['Email', 'maya.chen@example.com'],
          ['Statement descriptor', 'SOUNDWAVE PREMIUM'],
          ['Risk evaluation', 'Normal'],
        ],
      },
      template: `<div style="display: grid; gap: 16px; justify-items: start;">
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
          <ds-sheet title="Edit profile" description="Make changes to your profile here. Click save when you're done.">
            <button dsButton dsSheetTrigger variant="outline">Edit profile</button>
            <div dsFieldGroup>
              <div dsField label="Name"><ds-input value="Maya Chen" /></div>
              <div dsField label="Username"><ds-input value="@maya.travels" /></div>
              <div dsField label="Email" description="We never share your email with anyone."><ds-input type="email" value="maya@example.com" /></div>
            </div>
            <ng-container dsSheetFooter>
              <button dsButton dsSheetClose (click)="result.set('Profile saved')">Save changes</button>
              <button dsButton dsSheetClose variant="outline">Cancel</button>
            </ng-container>
          </ds-sheet>

          <ds-sheet title="Payment" description="Oct 2, 2026 at 2:32 PM">
            <button dsButton dsSheetTrigger variant="outline">Payment details</button>
            <div style="display: grid; gap: 4px;">
              <div style="display: flex; align-items: baseline; gap: 8px;">
                <span style="font-size: 30px; line-height: 36px; font-weight: 600;">$249.00</span>
                <span style="${muted}">USD</span>
                <span dsBadge color="green">Succeeded</span>
              </div>
              <p style="${muted}">Soundwave Premium · Yearly plan</p>
            </div>
            <div dsSeparator></div>
            <p style="${strong}">Timeline</p>
            <ol style="display: grid; gap: 8px; margin: 0px; padding-left: 20px;">
              <li>Payment started</li>
              <li>Payment succeeded</li>
              <li>Receipt sent to maya.chen@example.com</li>
            </ol>
            <div dsSeparator></div>
            <p style="${strong}">Details</p>
            <dl style="display: grid; gap: 8px; margin: 0px;">
              @for (d of details; track d[0]) {
                <div style="${row}">
                  <dt style="${muted}">{{ d[0] }}</dt>
                  <dd style="margin: 0px;">{{ d[1] }}</dd>
                </div>
              }
            </dl>
            <ng-container dsSheetFooter>
              <div style="${pair}">
                <button dsButton variant="outline" (click)="result.set('Refund started')">Refund</button>
                <button dsButton (click)="result.set('Receipt downloaded')">Download receipt</button>
              </div>
            </ng-container>
          </ds-sheet>

          <ds-sheet side="bottom" title="Delivery time" description="Today, Friday, October 2">
            <button dsButton dsSheetTrigger variant="outline">Delivery time</button>
            <div dsButtonGroup aria-label="Delivery slot">
              @for (s of slots; track s) {
                <button dsButton [variant]="s === slot() ? 'secondary' : 'outline'" [attr.aria-pressed]="s === slot()" (click)="slot.set(s)">{{ s }}</button>
              }
            </div>
            <ng-container dsSheetFooter>
              <button dsButton dsSheetClose (click)="result.set('Delivery at ' + slot())">Confirm {{ slot() }}</button>
              <button dsButton dsSheetClose variant="outline">Cancel</button>
            </ng-container>
          </ds-sheet>

          <ds-sheet title="Keyboard shortcuts" description="Work through your inbox without the mouse.">
            <button dsButton dsSheetTrigger variant="outline">Keyboard shortcuts</button>
            <ds-input aria-label="Search shortcuts" placeholder="Search shortcuts" [(value)]="query" />
            @for (g of groups(); track g[0]) {
              <section style="display: grid; gap: 8px;">
                <p style="${muted} font-weight: 500;">{{ g[0] }}</p>
                @for (item of g[1]; track item[0]) {
                  <div style="${row}">
                    <span>{{ item[0] }}</span>
                    @if (item[1].keys.length === 1) {
                      <kbd dsKbd>{{ item[1].keys[0] }}</kbd>
                    } @else if (item[1].then) {
                      <kbd dsKbdGroup><kbd dsKbd>{{ item[1].keys[0] }}</kbd><span style="${muted}">then</span><kbd dsKbd>{{ item[1].keys[1] }}</kbd></kbd>
                    } @else {
                      <kbd dsKbdGroup><kbd dsKbd [label]="item[1].label">{{ item[1].keys[0] }}</kbd><kbd dsKbd>{{ item[1].keys[1] }}</kbd></kbd>
                    }
                  </div>
                }
              </section>
            }
            @if (!groups().length) {
              <p style="${muted}">No shortcuts match “{{ query() }}”.</p>
            }
          </ds-sheet>

          <ds-sheet title="Edit event" description="Guests get an update when you save.">
            <button dsButton dsSheetTrigger variant="outline">Edit event</button>
            <div dsFieldGroup>
              <div dsField label="Title"><ds-input value="Morning run with Leo" /></div>
              <div style="${pair}">
                <div dsField label="Date"><ds-input value="Sat, Oct 10" /></div>
                <div dsField label="Time"><ds-input value="7:00 AM" /></div>
              </div>
              <ds-checkbox label="All day" />
              <div dsField label="Location"><ds-input value="Riverside Park, north gate" /></div>
            </div>
            <div dsSeparator></div>
            <div style="${row}">
              <p style="${strong}">Guests</p>
              <span style="${muted}">3 going</span>
            </div>
            @for (g of guests; track g[0]) {
              <div style="display: flex; justify-content: flex-start; align-items: center; gap: 12px;">
                <span dsAvatar size="sm" [initials]="initials(g[0])" [name]="g[0]"></span>
                <span style="flex: 1 1 0%;">{{ g[0] }}</span>
                <span style="${muted}">{{ g[1] }}</span>
              </div>
            }
            <ng-container dsSheetFooter>
              <div style="${pair}">
                <button dsButton dsSheetClose variant="outline">Cancel</button>
                <button dsButton dsSheetClose (click)="result.set('Event saved')">Save</button>
              </div>
            </ng-container>
          </ds-sheet>

          <ds-sheet side="left" title="Comments" description="Lisbon trip itinerary">
            <button dsButton dsSheetTrigger variant="outline">Comments</button>
            <div dsButtonGroup aria-label="Show">
              <button dsButton size="sm" [variant]="tab() === 'open' ? 'secondary' : 'outline'" [attr.aria-pressed]="tab() === 'open'" (click)="tab.set('open')">Open</button>
              <button dsButton size="sm" [variant]="tab() === 'resolved' ? 'secondary' : 'outline'" [attr.aria-pressed]="tab() === 'resolved'" (click)="tab.set('resolved')">Resolved</button>
            </div>
            @if (tab() === 'open') {
              @for (c of comments; track c.who) {
                <article style="display: grid; grid-template-columns: auto 1fr; gap: 4px 12px;">
                  <span dsAvatar size="sm" [initials]="initials(c.who)" [name]="c.who"></span>
                  <div style="display: flex; gap: 8px; align-items: baseline;">
                    <span style="${strong}">{{ c.who }}</span>
                    <span style="${muted}">{{ c.when }}</span>
                  </div>
                  <div style="grid-column: 2; display: grid; gap: 4px;">
                    <span style="${muted}">{{ c.where }}</span>
                    <p style="margin: 0px;">{{ c.text }}</p>
                    @if (c.replies > 0) {
                      <span style="${muted}">{{ c.replies === 1 ? '1 reply' : c.replies + ' replies' }}</span>
                    }
                  </div>
                </article>
              }
            } @else {
              <p style="${muted}">No resolved comments yet.</p>
            }
            <ng-container dsSheetFooter>
              <ds-textarea aria-label="Add a comment" placeholder="Add a comment…" />
              <button dsButton (click)="result.set('Comment posted')">Comment</button>
            </ng-container>
          </ds-sheet>
        </div>
        <p role="status" style="${status}">{{ result() }}</p>
      </div>`,
    };
  },
};

// The sheet's markup drawn in the page, not fixed to an edge, for comparing the Sides.
const still = (side: SheetSide, bindings: string) => `<div class="ds-sheet ds-sheet--${side}" role="dialog" aria-label="Side ${side}" style="display: flex; position: static;" [style.animation]="'none'" ${bindings}>
  <div class="ds-sheet__header">
    <div class="ds-sheet__heading">
      <h2 class="ds-sheet__title">Side ${side}</h2>
      <p class="ds-sheet__description">Sheet description — what this panel is for.</p>
    </div>
    <button dsButton variant="ghost" size="sm" aria-label="Close" class="ds-sheet__close"><svg dsIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg></button>
  </div>
  <div class="ds-sheet__body">
    <p style="margin: 0px;">Sheet content — a form, settings, a list; it scrolls when taller than the panel.</p>
  </div>
  <div class="ds-sheet__footer">
    <button dsButton>Save changes</button>
    <button dsButton variant="outline">Cancel</button>
  </div>
</div>`;

/** Figma Side, drawn in the page: left and right 384 px wide (here 480 px tall), top and bottom full-width. */
export const Sides: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px;">
      <div style="display: flex; gap: 24px; flex-wrap: wrap;">
        ${still('right', `[style.height]="'480px'"`)}
        ${still('left', `[style.height]="'480px'"`)}
      </div>
      ${still('top', `[style.width]="'auto'"`)}
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px;">${still('right', `[style.height]="'420px'" [style.max-width]="'100%'"`)}</div>
      <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px;">${still('right', `[style.height]="'420px'" [style.max-width]="'100%'"`)}</div>
    </div>`,
  }),
};
