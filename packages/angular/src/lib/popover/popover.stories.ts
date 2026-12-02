import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsField, DsFieldGroup } from '../field/field';
import { DsInput, DsInputAction } from '../input/input';
import { DsSelect } from '../select/select';
import { DsSeparator } from '../separator/separator';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsSwitch } from '../switch/switch';
import { DsPopover, DsPopoverActions, DsPopoverClose, DsPopoverTrigger } from './popover';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=151-2';

const meta = {
  title: 'Components/Popover',
  decorators: [moduleMetadata({ imports: [DsPopover, DsPopoverTrigger, DsPopoverClose, DsPopoverActions, DsButton, DsIcon, DsLeadingIcon, DsCheckbox, DsSwitch, DsBadge, DsField, DsFieldGroup, DsInput, DsInputAction, DsSelect, DsSeparator] })],
  parameters: {
    docs: {
      description: {
        component: `Sort UI 2.0 **Popover** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsPopover>\` renders the same markup and \`ds-popover\` classes as the React Popover. Its trigger is marked \`dsPopoverTrigger\` (\`aria-expanded\`, \`aria-controls\`); the rest is the panel's body, under the header (\`title\`, \`description\`). It opens on \`side\` with \`align\`, \`[(open)]\`. The panel is a \`role="dialog"\` named by its title; focus moves into it, Escape closes it and focus goes back to the trigger, a click outside or focus leaving it closes it. \`dsPopoverClose\` makes a button inside close it; \`dsPopoverActions\` lines up the buttons.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 16 px).
const icon = (body: string) => (slot: string) =>
  `<svg ${slot} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  share: icon('<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13" />'),
  copy: icon('<rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />'),
  bell: icon('<path d="M10.268 21a2 2 0 0 0 3.464 0M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />'),
  trendingDown: icon('<path d="M16 17h6v-6M22 17l-8.5-8.5-5 5L2 7" />'),
};

type PlaygroundArgs = { title: string; description: string; side: 'bottom' | 'top' | 'left' | 'right'; align: 'center' | 'start' | 'end'; actions: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { title: 'Title', description: 'Description', side: 'bottom', align: 'center', actions: true },
  argTypes: {
    side: { control: 'inline-radio', options: ['bottom', 'top', 'left', 'right'] },
    align: { control: 'inline-radio', options: ['center', 'start', 'end'] },
    actions: { name: 'Actions' },
  },
  render: (args) => ({
    props: args,
    template: `<div style="min-height: 480px; display: grid; place-items: center;">
      <div dsPopover [title]="title || undefined" [description]="description || undefined" [side]="side" [align]="align" [open]="true">
        <button dsButton variant="outline" dsPopoverTrigger>Open popover</button>
        <p style="margin: 0px;">Popover body — any content goes here: fields, lists, actions.</p>
        @if (actions) {
          <div dsPopoverActions>
            <button dsButton variant="outline" size="sm">Copy variable</button>
            <button dsButton variant="ghost" size="sm">View usages</button>
          </div>
        }
      </div>
    </div>`,
  }),
};

/** Figma demo "Popover": share a playlist by link. */
export const SharePlaylist: StoryObj = {
  render: () => ({
    props: { copied: signal(false) },
    template: `<div style="min-height: 320px;">
      <div dsPopover title="Share this playlist" description="Anyone with the link can listen along." align="start">
        <button dsButton variant="outline" dsPopoverTrigger>${icons.share('dsLeadingIcon')}Share</button>
        <ds-input aria-label="Playlist link" readonly value="https://sort.fm/p/late-night-focus">
          <button dsInputAction aria-label="Copy link" (click)="copied.set(true)">@if (copied()) { Copied } @else { ${icons.copy('')} }</button>
        </ds-input>
        <ds-switch label="Let listeners add songs" />
      </div>
    </div>`,
  }),
};

/** Figma demo "With form": a price alert set up in the panel; Save closes it with \`dsPopoverClose\`. */
export const WithForm: StoryObj = {
  render: () => ({
    props: {
      conditions: [
        { value: 'below', label: 'Drops below' },
        { value: 'above', label: 'Rises above' },
      ],
    },
    template: `<div style="min-height: 320px;">
      <div dsPopover title="Price alert" description="We email you when the fare changes." align="start">
        <button dsButton variant="outline" dsPopoverTrigger>${icons.trendingDown('dsLeadingIcon')}Price alert</button>
        <div dsFieldGroup>
          <div dsField label="When the price"><ds-select [options]="conditions" value="below" /></div>
          <div dsField label="Amount"><ds-input value="240" prefix="€" inputmode="numeric" /></div>
        </div>
        <div dsPopoverActions>
          <button dsButton size="sm" dsPopoverClose>Save alert</button>
          <button dsButton variant="ghost" size="sm" dsPopoverClose>Cancel</button>
        </div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Notifications": a list in the panel, opened from an icon button, aligned to its end. */
export const Notifications: StoryObj = {
  render: () => ({
    props: {
      notifications: [
        { who: 'Maya', what: 'added 3 songs to Late night focus', when: '2 min ago', unread: true },
        { who: 'Theo', what: 'started following you', when: '1 h ago', unread: true },
        { who: 'Sort', what: 'Your weekly mix is ready', when: 'Yesterday', unread: false },
      ],
    },
    template: `<div style="min-height: 320px;">
      <div style="display: flex; justify-content: flex-end; width: 360px;">
        <div dsPopover title="Notifications" align="end" width="320px">
          <button dsButton variant="ghost" aria-label="Notifications" dsPopoverTrigger>${icons.bell('dsIcon')}</button>
          <ul style="display: grid; gap: 12px; margin: 0px; padding: 0px; list-style: none;">
            @for (n of notifications; track n.who) {
              <li style="display: grid; gap: 2px;">
                <span><strong style="font-weight: 500;">{{ n.who }}</strong> {{ n.what }}</span>
                <span style="display: flex; gap: 8px; align-items: center; color: var(--ds-muted-foreground);">{{ n.when }} @if (n.unread) {<span dsBadge variant="soft">New</span>}</span>
              </li>
            }
          </ul>
          <div dsSeparator></div>
          <div dsPopoverActions><button dsButton variant="ghost" size="sm">Mark all as read</button></div>
        </div>
      </div>
    </div>`,
  }),
};

const filter =
  '<svg dsLeadingIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"></path></svg>';

/** Figma demo "Filters": checkboxes and a switch; Reset and the results button. */
export const Filters: StoryObj = {
  render: () => ({
    template: `<div style="min-height: 320px;">
      <div dsPopover title="Filters" align="start">
        <button dsButton variant="outline" dsPopoverTrigger>${filter}Filters</button>
        <div style="display: grid; gap: 12px;">
          <ds-checkbox label="Free cancellation" [checked]="true" />
          <ds-checkbox label="Breakfast included" />
          <ds-checkbox label="Pets allowed" />
        </div>
        <div class="ds-separator" role="none"></div>
        <ds-switch label="Only superhosts" [checked]="true" />
        <div dsPopoverActions style="justify-content: space-between;">
          <button dsButton variant="ghost" size="sm">Reset</button>
          <button dsButton size="sm" dsPopoverClose>Show 128 stays</button>
        </div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Placement": the four \`side\`s, centred on the trigger (\`align\` lines the panel up with its start or end). */
export const Placement: StoryObj = {
  render: () => ({
    props: { sides: ['top', 'bottom', 'left', 'right'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, max-content); gap: 200px 320px; padding: 200px 320px; width: max-content;">
      @for (side of sides; track side) {
        <div dsPopover [title]="'Side ' + side" description="4 px from the trigger." [side]="side" width="200px" [open]="true">
          <button dsButton variant="outline" dsPopoverTrigger>{{ side }}</button>
        </div>
      }
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; min-height: 240px;">
          <div dsPopover title="Share this playlist" description="Anyone with the link can listen along." align="start" [open]="true">
            <button dsButton variant="outline" dsPopoverTrigger>Share</button>
            <div dsPopoverActions>
              <button dsButton variant="outline" size="sm">Copy link</button>
              <button dsButton variant="ghost" size="sm">Invite</button>
            </div>
          </div>
        </div>
      }
    </div>`,
  }),
};
