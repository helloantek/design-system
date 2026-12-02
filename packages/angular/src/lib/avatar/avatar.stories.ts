import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsAvatar, DsAvatarBadge, DsAvatarBottomBadge, DsAvatarGroup, DsAvatarTopBadge, DsStatusBadge } from './avatar';
import { DsIcon } from '../slots/slots';
import { avatarImage, remix } from '../fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=174-6534';

const meta = {
  title: 'Components/Avatar',
  decorators: [moduleMetadata({ imports: [DsAvatar, DsAvatarGroup, DsAvatarBadge, DsStatusBadge, DsAvatarTopBadge, DsAvatarBottomBadge, DsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Avatar** and **Avatar Group** ([open in Figma](${FIGMA_URL})) for Angular: \`<span dsAvatar>\` and \`<span dsAvatarGroup>\` with the same markup and \`ds-avatar\` classes as the React Avatar. The variant follows the content: \`src\` → image, \`initials\` → fallback, neither → icon (a person, or an icon marked \`dsIcon\`); a picture that fails to load falls back. \`size\`, \`shape\`, \`ring\`; \`name\` is the accessible name. The group gives its avatars its size and the ring, and shows "+N" when \`total\` is more than the avatars given.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const plus = `<svg dsIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"></path></svg>`;
const plusBold = plus.replace('stroke-width="1.875"', 'stroke-width="3"');
const sizes = ['xs', 'sm', 'default', 'lg', 'xl'];
const shapes = ['round', 'square'];
const badgeVariants = ['checkmark', 'online', 'offline', 'notification', 'icon'];
// Every badge variant; Icon carries the moon, as React's stories draw it.
const statusBadge = (variant: string, slot: string) =>
  variant === 'icon' ? `<span dsStatusBadge ${slot} variant="icon">${remix('moonFill', 'dsIcon')}</span>` : `<span dsStatusBadge ${slot} variant="${variant}"></span>`;
const grid = (columns: number) =>
  `display: grid; grid-template-columns: 140px repeat(${columns}, auto); gap: 16px; place-items: center; font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground);`;

type PlaygroundArgs = {
  variant: 'image' | 'fallback' | 'icon';
  size: string;
  shape: string;
  ring: boolean;
  badge: 'none' | 'avatar' | 'avatar-icon' | 'status';
  bottomBadgeVariant: string;
  topBadge: boolean;
  topBadgeVariant: string;
  initials: string;
  name: string;
};

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'image', size: 'xl', shape: 'round', ring: false, badge: 'none', bottomBadgeVariant: 'online', topBadge: false, topBadgeVariant: 'checkmark', initials: 'SH', name: 'Sam Rivera' },
  argTypes: {
    variant: { name: 'variant', control: 'inline-radio', options: ['image', 'fallback', 'icon'], description: 'Set by the content: `src`, `initials` or neither' },
    size: { name: 'size', control: 'select', options: sizes },
    shape: { name: 'shape', control: 'inline-radio', options: shapes },
    ring: { description: '2 px ring in the page colour (Avatar Group)' },
    badge: { name: 'badge', control: { type: 'inline-radio', labels: { none: 'none', avatar: 'Avatar Badge', 'avatar-icon': 'Avatar Badge (icon)', status: 'Status Badge' } }, options: ['none', 'avatar', 'avatar-icon', 'status'], description: 'Bottom badge: Figma "badge" (Avatar Badge) or a Status Badge' },
    bottomBadgeVariant: { name: 'Status Badge (bottom)', control: 'select', options: badgeVariants, if: { arg: 'badge', eq: 'status' } },
    topBadge: { name: 'Top badge', description: 'A Status Badge on the top right' },
    topBadgeVariant: { name: 'Status Badge (top)', control: 'select', options: badgeVariants, if: { arg: 'topBadge' } },
    initials: { if: { arg: 'variant', eq: 'fallback' } },
    name: { description: 'Accessible name' },
  },
  render: (args) => ({
    props: { ...args, avatarImage },
    template: `<span dsAvatar [size]="size" [shape]="shape" [ring]="ring" [name]="name" [src]="variant === 'image' ? avatarImage : undefined" [initials]="variant === 'fallback' ? initials : undefined">
      @if (topBadge) {
        @switch (topBadgeVariant) {
          ${badgeVariants.map((v) => `@case ('${v}') { ${statusBadge(v, 'dsAvatarTopBadge')} }`).join('\n          ')}
        }
      }
      @if (badge === 'avatar') { <span dsAvatarBadge dsAvatarBottomBadge label="Online"></span> }
      @if (badge === 'avatar-icon') { <span dsAvatarBadge dsAvatarBottomBadge label="Add">${plusBold}</span> }
      @if (badge === 'status') {
        @switch (bottomBadgeVariant) {
          ${badgeVariants.map((v) => `@case ('${v}') { ${statusBadge(v, 'dsAvatarBottomBadge')} }`).join('\n          ')}
        }
      }
    </span>`,
  }),
};

/** Every Figma variant, size and shape. */
export const Variants: StoryObj = {
  render: () => ({
    props: { avatarImage, sizes, shapes, variants: ['image', 'fallback', 'icon'] },
    template: `<div style="display: grid; grid-template-columns: 140px repeat(5, auto); gap: 16px; place-items: center; font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground);">
      <span></span>
      @for (s of sizes; track s) { <span>{{ s }}</span> }
      @for (shape of shapes; track shape) {
        @for (variant of variants; track variant) {
          <div style="display: contents;">
            <span style="justify-self: start;">{{ variant }} · {{ shape }}</span>
            @for (size of sizes; track size) {
              @if (variant === 'image') { <span dsAvatar [size]="size" [shape]="shape" [src]="avatarImage"></span> }
              @else if (variant === 'fallback') { <span dsAvatar [size]="size" [shape]="shape" initials="SH"></span> }
              @else { <span dsAvatar [size]="size" [shape]="shape">${plus}</span> }
            }
          </div>
        }
      }
    </div>`,
  }),
};

/** Figma "badge" (Avatar Badge, plain and with an icon) at every size, and the Status Badges in both slots. */
export const Badges: StoryObj = {
  render: () => ({
    props: { avatarImage, sizes, shapes },
    template: `<div style="${grid(5)}">
      <span></span>
      @for (s of sizes; track s) { <span>{{ s }}</span> }
      <span style="justify-self: start;">Avatar Badge</span>
      @for (size of sizes; track size) { <span dsAvatar [size]="size" [src]="avatarImage" name="Sam Rivera"><span dsAvatarBadge dsAvatarBottomBadge label="Online"></span></span> }
      <span style="justify-self: start;">Avatar Badge · icon</span>
      @for (size of sizes; track size) { <span dsAvatar [size]="size" initials="SH" name="Sam Rivera"><span dsAvatarBadge dsAvatarBottomBadge label="Add">${plusBold}</span></span> }
      @for (shape of shapes; track shape) {
        <div style="display: contents;">
          <span style="justify-self: start;">Status Badges · {{ shape }}</span>
          @for (size of sizes; track size) {
            <span dsAvatar [size]="size" [shape]="shape" [src]="avatarImage" name="Sam Rivera"><span dsStatusBadge dsAvatarTopBadge variant="checkmark"></span><span dsStatusBadge dsAvatarBottomBadge variant="online"></span></span>
          }
        </div>
      }
    </div>`,
  }),
};

/** The Sort UI 1.3 Status Badge: every variant, alone (24 px) and on an xl avatar. */
export const StatusBadges: StoryObj = {
  render: () => ({
    props: { avatarImage, badgeVariants },
    template: `<div style="${grid(5)}">
      <span></span>
      @for (v of badgeVariants; track v) { <span>{{ v }}</span> }
      <span style="justify-self: start;">Status Badge</span>
      ${badgeVariants.map((v) => `<span>${statusBadge(v, '')}</span>`).join('')}
      <span style="justify-self: start;">On an xl avatar</span>
      ${badgeVariants.map((v) => `<span dsAvatar size="xl" [src]="avatarImage" name="Sam Rivera">${statusBadge(v, 'dsAvatarBottomBadge')}</span>`).join('')}
    </div>`,
  }),
};

const people = [
  { src: avatarImage, initials: undefined, name: 'Sam Rivera' },
  { src: undefined, initials: 'AJ', name: 'Alex Jhonson' },
  { src: undefined, initials: undefined, name: 'Unknown user' },
  { src: undefined, initials: 'EC', name: 'Emma Chen' },
  { src: undefined, initials: 'RP', name: 'Ryan Parker' },
  { src: undefined, initials: 'LC', name: 'Lily Chen' },
];

// React's max={3}: the first three avatars, and the total for the "+N" count.
const group = (size: string, label = 'Reviewers') => `<span dsAvatarGroup [size]="${size}" [total]="people.length" aria-label="${label}">
  @for (p of people.slice(0, 3); track p.name) { <span dsAvatar [src]="p.src" [initials]="p.initials" [name]="p.name"></span> }
</span>`;

/** Figma "Avatar Group": avatars overlap by 8 px with the ring; the people past the third become the "+N" count. */
export const Group: StoryObj = {
  render: () => ({
    props: { people, sizes },
    template: `<div style="display: grid; gap: 16px; justify-items: start;">
      @for (size of sizes; track size) { ${group('size')} }
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { avatarImage, people, shapes, schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px;">
          <div style="font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground);">{{ scheme === 'light' ? 'Light' : 'Dark' }}</div>
          @for (shape of shapes; track shape) {
            <div style="display: flex; gap: 12px; align-items: center;">
              <span dsAvatar size="xl" [shape]="shape" [src]="avatarImage" name="Sam Rivera"><span dsAvatarBadge dsAvatarBottomBadge label="Online"></span></span>
              <span dsAvatar size="xl" [shape]="shape" initials="SR" name="Sam Rivera"><span dsStatusBadge dsAvatarTopBadge variant="checkmark"></span></span>
              <span dsAvatar size="xl" [shape]="shape" name="Unknown user"></span>
              <span dsAvatar size="xl" [shape]="shape" name="Add a person">${plus}</span>
            </div>
          }
          ${group("'lg'")}
        </div>
      }
    </div>`,
  }),
};
