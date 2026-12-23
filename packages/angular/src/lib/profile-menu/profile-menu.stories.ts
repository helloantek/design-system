import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsBadge } from '../badge/badge';
import { DsDropdownIcon, DsDropdownMenuItem } from '../dropdown-menu/dropdown-menu';
import { riFileTextLine, riLayoutColumnLine, riSettings3Line, riUserLine } from '../internal/remix';
import { DsProfileMenu, type ProfileSetup } from './profile-menu';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6760-12964';

const meta = {
  title: 'Patterns/Profile Menu',
  decorators: [moduleMetadata({ imports: [DsProfileMenu, DsDropdownMenuItem, DsDropdownIcon, DsBadge] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Profile Menu** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-profile-menu>\` with the same markup and \`ds-profile-menu\` classes as the React ProfileMenu, on Dropdown Menu. The trigger shows the person's Avatar and \`name\`; the menu starts with the account (\`email\`, \`(account)\`), then your \`dsDropdownMenuItem\`s (a Badge with class \`ds-profile-menu__badge\` marks a new one), Log out (\`(logOut)\`) and, until it is done or dismissed, \`[setup]\`: step, total and what is next.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type Start = 'setup' | 'complete' | 'dismissed' | 'closed';

const icon = (svg: string) => svg.replace('<svg ', '<svg dsDropdownIcon ');
const SETUP: Record<Start, ProfileSetup | undefined> = {
  setup: { step: 3, total: 5, next: 'Next: add a profile photo' },
  complete: { step: 5, total: 5 },
  dismissed: undefined,
  closed: undefined,
};

/** The React stories' TomekMenu: Figma's sample (6760:12964) in every state. */
const menu = (start: Start) => `
  <ds-profile-menu name="Tomek Ortiz" email="tomek@studio.dev" initials="ON" [open]="${start !== 'closed'}" [setup]="setup.${start}">
    <div dsDropdownMenuItem shortcut="⇧⌘P">${icon(riUserLine)}Profile</div>
    <div dsDropdownMenuItem shortcut="⌘,">${icon(riSettings3Line)}Settings</div>
    <div dsDropdownMenuItem>${icon(riFileTextLine)}Docs</div>
    <div dsDropdownMenuItem>${icon(riLayoutColumnLine)}Apps <span dsBadge variant="tint" color="blue" class="ds-profile-menu__badge">New</span></div>
  </ds-profile-menu>`;
const story = (start: Start, height = 360): StoryObj => ({
  render: () => ({ props: { setup: SETUP }, template: `<div style="width: 216px; height: ${height}px;">${menu(start)}</div>` }),
});

/** Open the menu with the trigger (or ↓); arrows and letters move through it, Escape closes it. */
export const Playground = story('closed');

/** Figma's Open: profile setup 3 of 5. */
export const Setup = story('setup');

/** Figma's Open: setup complete. */
export const Complete = story('complete');

/** Figma's Open: the setup was dismissed. */
export const Dismissed = story('dismissed', 280);

/** Figma's Closed: the trigger in the top bar. */
export const Closed = story('closed', 40);

const themes = (scheme: string) =>
  `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 240px); gap: 40px; align-items: start; height: 360px;">${menu('setup')}${menu('closed')}</div>`;

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({ props: { setup: SETUP }, template: `<div style="display: grid;">${themes('light')}${themes('dark')}</div>` }),
};
