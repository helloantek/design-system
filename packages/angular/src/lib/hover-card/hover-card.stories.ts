import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAspectRatio } from '../aspect-ratio/aspect-ratio';
import { DsAvatar, DsAvatarGroup } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { aspectRatioPhoto } from '../fixtures';
import { DsSeparator } from '../separator/separator';
import { DsHoverCard, DsHoverCardTrigger, type HoverCardAlign, type HoverCardSide } from './hover-card';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=167-2';

const meta = {
  title: 'Components/Hover Card',
  decorators: [moduleMetadata({ imports: [DsHoverCard, DsHoverCardTrigger, DsAvatar, DsAvatarGroup, DsButton, DsSeparator, DsAspectRatio] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Hover Card** ([open in Figma](${FIGMA_URL})) for Angular: \`<span dsHoverCard>\` renders the same markup and \`ds-hover-card\` classes as the React HoverCard. Its trigger, usually a link, is marked \`dsHoverCardTrigger\`; the rest is the 288 px card. It opens while the pointer rests on the trigger (after \`openDelay\`, 700 ms) or the trigger has keyboard focus, stays while the pointer or focus is on the trigger or the card, closes \`closeDelay\` (300 ms) after the pointer leaves, and Escape closes it. \`side\` and \`align\` place it 4 px from the trigger; \`width\` changes it; \`[(open)]\`. The link must make sense on its own: the card is a convenience for sighted users and is not announced.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-foreground);';
const muted = 'margin: 0px; color: var(--ds-muted-foreground);';
const link = 'color: var(--ds-foreground); font-weight: 500; text-decoration: underline; text-underline-offset: 3px;';
const stage = (body: string) => `<div style="${text} min-height: 300px; padding: 16px 0px;">${body}</div>`;

const person = (initials: string, name: string, role: string) => `<div style="display: flex; gap: 12px; align-items: center;">
  <span dsAvatar size="lg" initials="${initials}"></span>
  <div style="display: flex; flex-direction: column; min-width: 0px;">
    <span style="font-weight: 500;">${name}</span>
    <span style="${muted}">${role}</span>
  </div>
</div>`;

const icon = (body: string) =>
  `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  calendar: icon('<rect width="18" height="18" x="3" y="4" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />'),
  pin: icon('<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" />'),
};

type PlaygroundArgs = { side: HoverCardSide; align: HoverCardAlign; openDelay: number; closeDelay: number };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { side: 'bottom', align: 'center', openDelay: 700, closeDelay: 300 },
  argTypes: {
    side: { control: 'inline-radio', options: ['bottom', 'top', 'left', 'right'] },
    align: { control: 'inline-radio', options: ['center', 'start', 'end'] },
  },
  render: (args) => ({
    props: args,
    template: `<div style="${text} display: grid; place-items: center; min-height: 520px;">
      <p style="margin: 0px;">
        Tokens are owned by
        <span dsHoverCard [side]="side" [align]="align" [openDelay]="openDelay" [closeDelay]="closeDelay"><a href="#priya" style="${link}" dsHoverCardTrigger>Priya Raman</a>
          ${person('PR', 'Priya Raman', 'Staff designer · Foundations')}
          <p style="${muted}">Owns the token pipeline: spacing, radius and type scales across web and iOS.</p>
          <div dsSeparator></div>
          <p style="${muted} font-size: 12px; line-height: 16px;">9 components · 34 reviews this quarter · replies within a day</p>
        </span>.
      </p>
    </div>`,
  }),
};

/** Figma demo "Hover Card": a handle in a sentence previews the profile. */
export const Profile: StoryObj = {
  render: () => ({
    template: stage(`<p style="margin: 0px;">
      Photos by
      <span dsHoverCard align="start"><a href="#maya" style="${link}" dsHoverCardTrigger>&#64;maya.travels</a>
        ${person('MC', 'Maya Chen', '&#64;maya.travels')}
        <p style="margin: 0px;">Travel photographer chasing golden hour.</p>
        <p style="${muted}">Joined March 2021</p>
      </span>, edited in Lisbon.
    </p>`),
  }),
};

/** Figma demo "Avatar trigger": an avatar link opens a card with counts and actions. */
export const AvatarTrigger: StoryObj = {
  render: () => ({
    template: stage(`<span dsHoverCard align="start">
      <a href="#leo" style="display: inline-flex; border-radius: 9999px;" dsHoverCardTrigger><span dsAvatar initials="LP" name="Leo Park"></span></a>
      ${person('LP', 'Leo Park', 'Street photographer · Seoul')}
      <div style="display: flex; gap: 16px;">
        <span><strong style="font-weight: 500;">12.4k</strong> <span style="${muted}">followers</span></span>
        <span><strong style="font-weight: 500;">186</strong> <span style="${muted}">following</span></span>
      </div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
        <button dsButton size="sm">Follow</button>
        <button dsButton size="sm" variant="outline">Message</button>
      </div>
    </span>`),
  }),
};

/** Figma demo "Link preview": a link previews the page with a picture. */
export const LinkPreview: StoryObj = {
  render: () => ({
    props: { photo: aspectRatioPhoto },
    template: stage(`<p style="margin: 0px;">
      Read our
      <span dsHoverCard width="320px"><a href="#guide" style="${link}" dsHoverCardTrigger>guide to Lisbon's best cafés</a>
        <div dsAspectRatio ratio="16:9" rounded><img [src]="photo" alt="" /></div>
        <div style="display: grid; gap: 4px;">
          <span style="font-weight: 500;">12 cafés worth the trip in Lisbon</span>
          <span style="${muted}">From tiny espresso bars to garden terraces, where to sit down for a bica.</span>
        </div>
        <span style="${muted} font-size: 12px; line-height: 16px;">citylife.com · 6 min read</span>
      </span>.
    </p>`),
  }),
};

/** Figma demo "Event": an event name previews the time, place and who is going. */
export const Event: StoryObj = {
  render: () => ({
    template: stage(`<p style="margin: 0px;">
      Join us for
      <span dsHoverCard><a href="#yoga" style="${link}" dsHoverCardTrigger>Sunset yoga</a>
        <span style="font-weight: 500; font-size: 16px; line-height: 24px;">Sunset yoga in the park</span>
        <div style="display: grid; gap: 6px;">
          <span style="${muted} display: flex; gap: 8px; align-items: center;">${icons.calendar} Saturday · 7:00 PM</span>
          <span style="${muted} display: flex; gap: 8px; align-items: center;">${icons.pin} Parque Eduardo VII, Lisbon</span>
        </div>
        <div style="display: flex; gap: 8px; align-items: center;">
          <span dsAvatarGroup size="sm" max="3" total="18">
            <span dsAvatar initials="MC"></span><span dsAvatar initials="LP"></span><span dsAvatar initials="AR"></span>
          </span>
          <span style="${muted}">Maya, Leo and 16 others</span>
        </div>
        <button dsButton size="sm" variant="outline">Add to calendar</button>
      </span> on Saturday.
    </p>`),
  }),
};

/** Light and Dark, driven only by tokens (cards drawn open). */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="${text} background: var(--ds-background); padding: 24px; min-height: 280px;">
        <span dsHoverCard [open]="true" align="start"><a href="#priya-${scheme}" style="${link}" dsHoverCardTrigger>Priya Raman</a>
          ${person('PR', 'Priya Raman', 'Staff designer · Foundations')}
          <p style="${muted}">Owns the token pipeline: spacing, radius and type scales across web and iOS.</p>
        </span>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
