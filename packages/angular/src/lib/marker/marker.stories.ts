import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAvatar } from '../avatar/avatar';
import { DsCard, DsCardContent, DsCardHeader } from '../card/card';
import { DsMarker, DsMarkerIcon, DsMarkerTrailingIcon, type MarkerVariant } from './marker';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=357-2';

const meta = {
  title: 'Components/Marker',
  decorators: [moduleMetadata({ imports: [DsMarker, DsMarkerIcon, DsMarkerTrailingIcon, DsAvatar, DsCard, DsCardHeader, DsCardContent] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Marker** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsMarker>\` with \`variant\` (\`default\` · \`separator\` · \`border\`) and \`loading\`; an icon marked \`dsMarkerIcon\` goes before the text, one marked \`dsMarkerTrailingIcon\` after it. A quiet line in a feed or a chat: an event, a date between messages, a step.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 16 px with a 1.25 px stroke), as in ds-react's stories.
const icon = (body: string, slot = 'dsMarkerIcon') =>
  `<svg ${slot} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const paths = {
  arrows: '<path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16" />',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M19 8v6M22 11h-6" /><circle cx="9" cy="7" r="4" />',
  truck:
    '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" />',
  check: '<path d="M20 6 9 17l-5-5" />',
  pin: '<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />',
  plane:
    '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />',
  circleDashed:
    '<path d="M10.1 2.18a9.93 9.93 0 0 1 3.8 0M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7M21.82 10.1a9.93 9.93 0 0 1 0 3.8M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69M13.9 21.82a9.94 9.94 0 0 1-3.8 0M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7M2.18 13.9a9.93 9.93 0 0 1 0-3.8M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69" />',
  chevronDown: '<path d="m6 9 6 6 6-6" />',
};

type PlaygroundArgs = { variant: MarkerVariant; text: string; icon: boolean; trailingIcon: boolean; loading: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', text: 'Sofia Bianchi moved Combobox to Ready for review', icon: true, trailingIcon: false, loading: false },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'separator', 'border'] },
    text: { name: 'Text' },
    icon: { name: 'Icon' },
    trailingIcon: { name: 'Trailing icon' },
    loading: { name: 'Loading' },
  },
  render: (args) => ({
    props: args,
    template: `<div style="width: 448px;">
      <div dsMarker [variant]="variant" [loading]="loading">
        @if (icon) {${icon(paths.arrows)}}{{ text }}@if (trailingIcon) {${icon(paths.chevronDown, 'dsMarkerTrailingIcon')}}
      </div>
    </div>`,
  }),
};

/** Figma demo "Variants": Default, Separator (a date) and Border. */
export const Variants: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; width: 384px;">
      <div dsMarker>${icon(paths.pin)}Maya pinned a message</div>
      <div dsMarker variant="separator">Yesterday</div>
      <div dsMarker variant="border">${icon(paths.plane)}Weekend in Porto</div>
    </div>`,
  }),
};

// A chat bubble of the demo, styled inline as in ds-react's story.
const bubble = (text: string, mine = false) =>
  mine
    ? `<div style="justify-self: end; max-width: 320px; padding: 8px 12px; border-radius: 12px; background: var(--ds-card); box-shadow: 0 0 0 1px var(--ds-border), var(--ds-shadow-xs); font-size: 14px; line-height: 20px;">${text}</div>`
    : `<div style="justify-self: start; max-width: 320px; padding: 8px 12px; border-radius: 12px; background: var(--ds-fill-2); font-size: 14px; line-height: 20px;">${text}</div>`;

/** Figma demo "Marker": events, a date and a receipt link in a support chat. */
export const Chat: StoryObj = {
  render: () => ({
    template: `<div dsCard style="width: 448px;">
      <div dsCardHeader title="Order #4821" description="Chat with support · Late delivery"></div>
      <div dsCardContent style="display: grid; gap: 16px; padding-bottom: 20px;">
        <div dsMarker>${icon(paths.userPlus)}Alex from Support joined the chat</div>
        <div dsMarker variant="separator">Today</div>
        <div style="display: grid; gap: 4px 8px; grid-template-columns: auto 1fr; align-items: end;">
          <span></span>
          <span style="font-size: 12px; line-height: 16px; color: var(--ds-muted-foreground);">Alex</span>
          <span dsAvatar size="sm" initials="AL"></span>
          ${bubble('Hi Maya, sorry your order is running late. I’m checking with the courier right now.')}
        </div>
        ${bubble('Thanks! It was due at 7 PM.', true)}
        <div dsMarker>${icon(paths.truck)}Your courier is 5 minutes away</div>
        <div dsMarker>${icon(paths.check)}Refund of $4.99 issued for the delay · <a href="#receipt">View receipt</a></div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Loading": done steps, the step in progress (a spinner) and the next one. */
export const Loading: StoryObj = {
  render: () => ({
    template: `<div role="list" style="display: grid; gap: 12px; width: 384px;">
      <div dsMarker role="listitem">${icon(paths.check)}Searched 48 hotels in Lisbon</div>
      <div dsMarker role="listitem">${icon(paths.check)}Filtered by your dates and budget</div>
      <div dsMarker role="listitem" loading aria-current="step">Comparing guest reviews…</div>
      <div dsMarker role="listitem">${icon(paths.circleDashed)}Pick the best three for you</div>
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px;">
          <div dsMarker>${icon(paths.userPlus)}Alex from Support joined the chat</div>
          <div dsMarker variant="separator">{{ scheme === 'light' ? 'Light' : 'Dark' }}</div>
          <div dsMarker variant="border">${icon(paths.plane)}Weekend in Porto${icon(paths.chevronDown, 'dsMarkerTrailingIcon')}</div>
          <div dsMarker loading>Comparing guest reviews…</div>
        </div>
      }
    </div>`,
  }),
};
