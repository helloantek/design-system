import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { avatarImage } from '../fixtures';
import { DsIcon, DsTrailingIcon } from '../slots/slots';
import {
  DsDropdownIcon,
  DsDropdownMenu,
  DsDropdownMenuCheckboxItem,
  DsDropdownMenuContent,
  DsDropdownMenuGroup,
  DsDropdownMenuItem,
  DsDropdownMenuLabel,
  DsDropdownMenuRadioGroup,
  DsDropdownMenuRadioItem,
  DsDropdownMenuSeparator,
  DsDropdownMenuSub,
  DsDropdownMenuTrigger,
  DsDropdownMenuUserProfile,
  type DropdownMenuItemType,
  type DropdownMenuLabelSize,
} from './dropdown-menu';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=148-2';

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 24 px grid drawn at 16 px with a 1.25 px stroke), as React's fixtures.
const icon = (body: string, slot = 'dsDropdownIcon') => `<svg ${slot} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const squareDashed = `<svg dsDropdownIcon viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.333 2A1.333 1.333 0 0 0 2 3.333M12.667 2A1.333 1.333 0 0 1 14 3.333M14 12.667A1.333 1.333 0 0 1 12.667 14M3.333 14A1.333 1.333 0 0 1 2 12.667M6 2h.667M6 14h.667M9.333 2H10M9.333 14H10M2 6v.667M14 6v.667M2 9.333V10M14 9.333V10" /></svg>`;
const paths = {
  user: '<circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />',
  card: '<rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20" />',
  settings: '<path d="M20 7h-9M14 17H5" /><circle cx="17" cy="17" r="3" /><circle cx="7" cy="7" r="3" />',
  help: '<circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />',
  logOut: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M19 8v6M22 11h-6" /><circle cx="9" cy="7" r="4" />',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /><circle cx="9" cy="7" r="4" />',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />',
  panelTop: '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" />',
  panelBottom: '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 15h18" />',
  panelLeft: '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" />',
  panelRight: '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" />',
};
const icons = Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, icon(v)])) as Record<keyof typeof paths, string>;
const chevronDown = icon('<path d="m6 9 6 6 6-6" />', 'dsTrailingIcon');

// Open menus pop out of the story's box; leave room for them.
const room = (height: number) => componentWrapperDecorator((story) => `<div style="min-height: ${height}px;">${story}</div>`);
const trigger = (label = 'Open') => `<button dsButton variant="outline" dsDropdownMenuTrigger>${label}${chevronDown}</button>`;
const caption = 'font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground);';

const meta = {
  title: 'Components/Dropdown Menu',
  decorators: [
    moduleMetadata({
      imports: [
        DsDropdownMenu,
        DsDropdownMenuTrigger,
        DsDropdownMenuContent,
        DsDropdownMenuItem,
        DsDropdownMenuCheckboxItem,
        DsDropdownMenuRadioGroup,
        DsDropdownMenuRadioItem,
        DsDropdownMenuSub,
        DsDropdownMenuLabel,
        DsDropdownMenuGroup,
        DsDropdownMenuSeparator,
        DsDropdownMenuUserProfile,
        DsDropdownIcon,
        DsButton,
        DsTrailingIcon,
        DsIcon,
        DsAvatar,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 page **Dropdown Menu** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsDropdownMenu>\` with a trigger marked \`dsDropdownMenuTrigger\` (or \`<div dsDropdownMenuContent>\` on its own), items \`<div dsDropdownMenuItem>\` (type \`item\` · \`destructive\`), \`dsDropdownMenuCheckboxItem\` and \`dsDropdownMenuRadioItem\` in a \`dsDropdownMenuRadioGroup\` (type \`checkbox\` · \`menubar\`), \`dsDropdownMenuSub\` for Type=Sub trigger, Label (\`dsDropdownMenuLabel\`, or a \`dsDropdownMenuGroup\` \`label\`; size \`xs\` · \`sm\`), Separator and User Profile (size \`lg\` · \`default\`). An item's icon is marked \`dsDropdownIcon\`; every item takes \`inset\` and \`disabled\`. Keyboard: Enter, Space or the arrows open the menu; arrows, Home/End and letters move; Enter or Space picks; → and ← open and close submenus; Escape closes.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { type: DropdownMenuItemType; icon: boolean; shortcut: boolean; inset: boolean; disabled: boolean; align: 'start' | 'end'; labelSize: DropdownMenuLabelSize };

/** The first item follows the controls. */
export const Playground: StoryObj<PlaygroundArgs> = {
  args: { type: 'item', icon: true, shortcut: true, inset: false, disabled: false, align: 'start', labelSize: 'xs' },
  argTypes: {
    type: { name: 'Type', control: 'inline-radio', options: ['item', 'destructive'] },
    icon: { name: 'Leading slot' },
    shortcut: { name: 'Shortcut' },
    inset: { name: 'Inset' },
    disabled: { name: 'State=Disabled' },
    align: { control: 'inline-radio', options: ['start', 'end'] },
    labelSize: { name: 'Label size', control: 'inline-radio', options: ['xs', 'sm'] },
  },
  decorators: [room(280)],
  render: (args) => ({
    props: { ...args, open: true },
    template: `<div dsDropdownMenu [align]="align" [(open)]="open">
      ${trigger()}
      <div dsDropdownMenuGroup label="My Account" [labelSize]="labelSize" [labelInset]="inset">
        <div dsDropdownMenuItem [type]="type" [shortcut]="shortcut ? '⌘K' : undefined" [inset]="inset" [disabled]="disabled">@if (icon) {${squareDashed}}Item</div>
        <div dsDropdownMenuItem>${icons.card}Billing</div>
        <div dsDropdownMenuItem>${icons.settings}Settings</div>
      </div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuItem type="destructive">${icons.logOut}Sign out</div>
    </div>`,
  }),
};

const types = ['Item', 'Destructive', 'Checkbox', 'Menubar checkbox', 'Sub trigger'] as const;
const states = ['Default', 'Focus', 'Disabled'] as const;

const matrixItem = (type: (typeof types)[number], state: (typeof states)[number], inset: boolean) => {
  const common = `${inset ? ' inset' : ''}${state === 'Disabled' ? ' disabled' : ''}${state === 'Focus' ? ' data-highlighted="true"' : ''}`;
  if (type === 'Checkbox' || type === 'Menubar checkbox') return `<div dsDropdownMenuCheckboxItem${common} type="${type === 'Checkbox' ? 'checkbox' : 'menubar'}" shortcut="⌘K" [checked]="true">${squareDashed}Item</div>`;
  if (type === 'Sub trigger') return `<div dsDropdownMenuSub${common} label="Item">${squareDashed}<div dsDropdownMenuItem>Sub item</div></div>`;
  return `<div dsDropdownMenuItem${common} type="${type === 'Destructive' ? 'destructive' : 'item'}" shortcut="⌘K">${squareDashed}Item</div>`;
};

/** Figma "Dropdown Menu Item": every Type × State × Inset (Focus drawn with `data-highlighted`). */
export const Items: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 232px); gap: 24px; align-items: start;">
      ${[false, true]
        .map(
          (inset) => `<div style="display: grid; gap: 8px;">
        <span style="${caption}">Inset=${inset ? 'True' : 'False'}</span>
        <div dsDropdownMenuContent aria-label="Items, inset ${inset}" style="width: 224px;">
          ${types.map((type, i) => `<div dsDropdownMenuGroup label="${type}">${states.map((state) => matrixItem(type, state, inset)).join('')}${i < types.length - 1 ? '<div dsDropdownMenuSeparator></div>' : ''}</div>`).join('')}
        </div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};

/** Figma "Dropdown Menu Label" (Size × Inset), "Dropdown Menu Separator" and "Dropdown Menu User Profile" (Size × State). */
export const LabelsAndProfile: StoryObj = {
  name: 'Labels, Separator and User Profile',
  render: () => ({
    props: { avatarImage },
    template: `<div dsDropdownMenuContent aria-label="Parts" style="width: 224px;">
      <div dsDropdownMenuLabel>Group (xs)</div>
      <div dsDropdownMenuLabel inset>Group (xs, inset)</div>
      <div dsDropdownMenuLabel size="sm">Group (sm)</div>
      <div dsDropdownMenuLabel size="sm" inset>Group (sm, inset)</div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuUserProfile name="Shiryoku" handle="@mx.shiryoku" [src]="avatarImage"></div>
      <div dsDropdownMenuUserProfile name="Shiryoku" handle="@mx.shiryoku" [src]="avatarImage" data-highlighted="true"></div>
      <div dsDropdownMenuUserProfile size="default" name="Shiryoku" [src]="avatarImage"></div>
      <div dsDropdownMenuUserProfile size="default" name="Shiryoku" [src]="avatarImage" data-highlighted="true"></div>
    </div>`,
  }),
};

/** Figma demo "Dropdown Menu": a workspace switcher. */
export const Workspace: StoryObj = {
  decorators: [room(300)],
  render: () => ({
    props: { avatarImage, open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger('Shiryoku')}
      <div dsDropdownMenuRadioGroup label="Workspace" value="shiryoku">
        <div dsDropdownMenuRadioItem value="shiryoku"><span dsAvatar dsDropdownIcon size="xs" shape="square" [src]="avatarImage"></span>Shiryoku</div>
        <div dsDropdownMenuRadioItem value="orbit"><span dsAvatar dsDropdownIcon size="xs" shape="square" initials="O"></span>Orbit Labs</div>
      </div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuGroup label="Manage">
        <div dsDropdownMenuItem>${icons.userPlus}Invite members</div>
        <div dsDropdownMenuItem>${icons.settings}Workspace settings</div>
        <div dsDropdownMenuSub label="Switch account">${icons.users}<div dsDropdownMenuItem>sam&#64;shiryoku.dev</div><div dsDropdownMenuItem>sam&#64;orbit.dev</div></div>
        <div dsDropdownMenuItem>${icons.logOut}Sign out</div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Default", with a disabled item. */
export const Default: StoryObj = {
  decorators: [room(280)],
  render: () => ({
    props: { open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger()}
      <div dsDropdownMenuGroup label="My Account">
        <div dsDropdownMenuItem>Profile</div>
        <div dsDropdownMenuItem>Billing</div>
        <div dsDropdownMenuItem>Settings</div>
      </div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuItem>Changelog</div>
      <div dsDropdownMenuItem>Support</div>
      <div dsDropdownMenuItem disabled>API</div>
    </div>`,
  }),
};

/** Figma demo "With shortcuts". */
export const WithShortcuts: StoryObj = {
  decorators: [room(200)],
  render: () => ({
    props: { open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger()}
      <div dsDropdownMenuGroup label="My Account">
        <div dsDropdownMenuItem shortcut="⌘P">Profile</div>
        <div dsDropdownMenuItem shortcut="⌘B">Billing</div>
        <div dsDropdownMenuItem shortcut="⌘S">Settings</div>
      </div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuItem shortcut="⌘Q">Logout</div>
    </div>`,
  }),
};

/** Figma demo "Submenus": hover or → opens a submenu (4 px right of its menu), ← or Escape closes it. */
export const Submenus: StoryObj = {
  parameters: { layout: 'padded' },
  decorators: [room(300)],
  render: () => ({
    props: { open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger('Menu')}
      <div dsDropdownMenuItem>Paste here</div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuItem shortcut="⌘/">Show/Hide UI</div>
      <div dsDropdownMenuItem shortcut="⇧C">Show/Hide comments</div>
      <div dsDropdownMenuSub label="Widgets">
        <div dsDropdownMenuSub label="Development">
          <div dsDropdownMenuItem>New widget</div>
          <div dsDropdownMenuItem>Import widget from manifest</div>
          <div dsDropdownMenuSeparator></div>
          <div dsDropdownMenuItem>Show/Hide console</div>
          <div dsDropdownMenuItem>Use developer VM</div>
        </div>
        <div dsDropdownMenuSeparator></div>
        <div dsDropdownMenuItem>Manage widgets</div>
        <div dsDropdownMenuItem>Select all widgets</div>
      </div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuItem shortcut="/">Cursor chat</div>
      <div dsDropdownMenuItem shortcut="⌘K">Actions…</div>
      <div dsDropdownMenuSub label="Plugins"><div dsDropdownMenuItem>Manage plugins</div></div>
    </div>`,
  }),
};

const accountItems = `<div dsDropdownMenuItem>${icons.user}Profile</div>
  <div dsDropdownMenuItem>${icons.card}Billing</div>
  <div dsDropdownMenuItem>${icons.settings}Settings</div>
  <div dsDropdownMenuSeparator></div>
  <div dsDropdownMenuItem>${icons.help}Support</div>`;

/** Figma demo "With icons", plus a destructive item. */
export const WithIcons: StoryObj = {
  decorators: [room(220)],
  render: () => ({
    props: { open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger()}
      ${accountItems}
      <div dsDropdownMenuItem type="destructive">${icons.trash}Delete account</div>
    </div>`,
  }),
};

/** Figma demo "User profile". */
export const UserProfile: StoryObj = {
  decorators: [room(240)],
  render: () => ({
    props: { avatarImage, open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger('Account')}
      <div dsDropdownMenuUserProfile name="Shiryoku" handle="@mx.shiryoku" [src]="avatarImage"></div>
      <div dsDropdownMenuSeparator></div>
      ${accountItems}
    </div>`,
  }),
};

/** Figma demo "Checkboxes": checking keeps the menu open. */
export const Checkboxes: StoryObj = {
  decorators: [room(160)],
  render: () => ({
    props: { sms: signal(true), open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger('Notifications')}
      <div dsDropdownMenuGroup label="Notification Preferences">
        <div dsDropdownMenuCheckboxItem>${icons.mail}Email</div>
        <div dsDropdownMenuCheckboxItem [(checked)]="sms">${icons.message}SMS</div>
        <div dsDropdownMenuCheckboxItem>${icons.bell}Push</div>
      </div>
      <div dsDropdownMenuSeparator></div>
      <div dsDropdownMenuCheckboxItem type="menubar" [checked]="true">Menubar checkbox</div>
    </div>`,
  }),
};

/** Figma demo "Radio": one choice, drawn with the check mark. */
export const Radio: StoryObj = {
  decorators: [room(200)],
  render: () => ({
    props: { open: true },
    template: `<div dsDropdownMenu [(open)]="open">
      ${trigger('Panel')}
      <div dsDropdownMenuRadioGroup label="Panel Position" value="bottom">
        <div dsDropdownMenuRadioItem value="top">${icons.panelTop}Top</div>
        <div dsDropdownMenuRadioItem value="bottom">${icons.panelBottom}Bottom</div>
        <div dsDropdownMenuRadioItem value="left">${icons.panelLeft}Left</div>
        <div dsDropdownMenuRadioItem value="right">${icons.panelRight}Right</div>
      </div>
    </div>`,
  }),
};

/** `align="end"` lines the menu up with the trigger's right edge, e.g. for an icon button at the end of a toolbar. */
export const AlignEnd: StoryObj = {
  decorators: [room(200)],
  render: () => ({
    props: { open: true },
    template: `<div style="display: flex; justify-content: flex-end; width: 320px;">
      <div dsDropdownMenu align="end" [(open)]="open">
        <button dsButton variant="outline" aria-label="Settings" dsDropdownMenuTrigger>${icon(paths.settings, 'dsIcon')}</button>
        ${accountItems}
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { avatarImage },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; align-content: start;">
        <div style="${caption}">${scheme === 'light' ? 'Light' : 'Dark'}</div>
        <div dsDropdownMenuContent aria-label="Account (${scheme})" style="width: 224px;">
          <div dsDropdownMenuUserProfile name="Shiryoku" handle="@mx.shiryoku" [src]="avatarImage"></div>
          <div dsDropdownMenuSeparator></div>
          <div dsDropdownMenuLabel>My Account</div>
          <div dsDropdownMenuItem shortcut="⌘P" data-highlighted="true">${icons.user}Profile</div>
          <div dsDropdownMenuItem shortcut="⌘B">${icons.card}Billing</div>
          <div dsDropdownMenuCheckboxItem [checked]="true">${icons.bell}Notifications</div>
          <div dsDropdownMenuSub label="Settings">${icons.settings}<div dsDropdownMenuItem>General</div></div>
          <div dsDropdownMenuItem disabled>${icons.help}Support</div>
          <div dsDropdownMenuSeparator></div>
          <div dsDropdownMenuItem type="destructive" data-highlighted="true">${icons.logOut}Sign out</div>
        </div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
