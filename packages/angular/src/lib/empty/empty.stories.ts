import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsAvatar, DsAvatarGroup } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { DsCard } from '../card/card';
import { avatarImage, remix } from '../fixtures';
import { DsInput } from '../input/input';
import { DsLeadingIcon } from '../slots/slots';
import { DsEmpty, DsEmptyAction, DsEmptyIcon, DsEmptyMedia, DsEmptySlot } from './empty';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=227-46';

const meta = {
  title: 'Components/Empty',
  decorators: [moduleMetadata({ imports: [DsEmpty, DsEmptyIcon, DsEmptyMedia, DsEmptyAction, DsEmptySlot, DsAvatar, DsAvatarGroup, DsButton, DsCard, DsInput, DsLeadingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Empty** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsEmpty>\` with \`title\` (\`titleAs\` picks the heading level) and \`description\`; the media is an icon marked \`dsEmptyIcon\` (a 32 px tile) or anything marked \`dsEmptyMedia\` (e.g. an Avatar Group); actions marked \`dsEmptyAction\` sit side by side, and content marked \`dsEmptySlot\` goes under them (a search field, a link). What a view shows when it has nothing yet, with a way forward.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Lucide icons, 16 px with a 1.25 px stroke, as React's stories draw them.
const icon = (body: string) =>
  `<svg dsEmptyIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  clipboardCheck: icon('<rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4" />'),
  search: icon('<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />'),
};
const avatars = `<span dsAvatarGroup dsEmptyMedia size="sm">
  <span dsAvatar [src]="avatarImage" name="Mira Okafor"></span>
  <span dsAvatar initials="JL" name="Jonas Lindqvist"></span>
  <span dsAvatar initials="PR" name="Priya Raman"></span>
</span>`;

type PlaygroundArgs = { media: 'icon' | 'avatars' | 'none'; title: string; description: string; actions: number };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { media: 'icon', title: 'No deployments yet', description: 'Connect a repository and every push to main will ship a preview automatically.', actions: 1 },
  argTypes: {
    media: { name: 'Media', control: 'inline-radio', options: ['icon', 'avatars', 'none'] },
    title: { name: 'Title' },
    description: { name: 'Description' },
    actions: { name: 'Buttons', control: { type: 'range', min: 0, max: 2 } },
  },
  render: (args) => ({
    props: { ...args, avatarImage },
    template: `<div style="width: 384px;">
      <div dsEmpty [title]="title" [description]="description || undefined">
        @if (media === 'icon') { ${icons.clipboardCheck} }
        @if (media === 'avatars') { ${avatars} }
        @if (actions > 0) { <button dsButton dsEmptyAction>Connect repository</button> }
        @if (actions > 1) { <button dsButton dsEmptyAction variant="outline">Read the docs</button> }
      </div>
    </div>`,
  }),
};

/** Figma demo "Empty": two actions. */
export const Trips: StoryObj = {
  render: () => ({
    template: `<div style="width: 384px;">
      <div dsEmpty title="No trips yet" description="Your upcoming stays and flights will show up here once you book them.">
        ${icons.search}
        <button dsButton dsEmptyAction>Explore stays</button>
        <button dsButton dsEmptyAction variant="outline">Import booking</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "With avatars": an Avatar Group as the media. */
export const WithAvatars: StoryObj = {
  render: () => ({
    props: { avatarImage },
    template: `<div style="width: 384px;">
      <div dsEmpty title="Listen together" description="Invite friends to add songs to Late night focus and see what they are playing.">
        ${avatars}
        <button dsButton dsEmptyAction>${remix('userAdd', 'dsLeadingIcon')}Invite friends</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "No results": a search field and a way to clear the filters. */
export const NoResults: StoryObj = {
  render: () => ({
    props: { query: signal('sushi') },
    template: `<div style="width: 384px;">
      <div dsEmpty title="No restaurants found" [description]="'Nothing matches “' + query() + '” near you. Try another search or clear your filters.'">
        ${icons.search}
        <ds-input dsEmptySlot aria-label="Search restaurants" [(value)]="query">${remix('search', 'dsLeadingIcon')}</ds-input>
        <button dsButton dsEmptySlot variant="ghost" size="sm" (click)="query.set('')">Clear filters</button>
      </div>
    </div>`,
  }),
};

/** In a Card: Empty fills the card's content area. */
export const InACard: StoryObj = {
  render: () => ({
    template: `<div dsCard style="width: 420px;">
      <div dsEmpty title="No deployments yet" titleAs="h2" description="Connect a repository and every push to main will ship a preview automatically.">
        ${icons.clipboardCheck}
        <button dsButton dsEmptyAction>Connect repository</button>
      </div>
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background);">
          <div dsEmpty title="No trips yet" description="Your upcoming stays will show up here.">
            ${icons.search}
            <button dsButton dsEmptyAction variant="outline">Explore stays</button>
          </div>
        </div>
      }
    </div>`,
  }),
};
