import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import {
  DsDropdownIcon,
  DsDropdownMenuCheckboxItem,
  DsDropdownMenuItem,
  DsDropdownMenuRadioGroup,
  DsDropdownMenuRadioItem,
  DsDropdownMenuSeparator,
  DsDropdownMenuSub,
} from '../dropdown-menu/dropdown-menu';
import { remix } from '../fixtures';
import { DsMenubar, DsMenubarMenu } from './menubar';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=161-1175';

const meta = {
  title: 'Components/Menubar',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Menubar** and **Menubar Trigger** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsMenubar>\` and \`<div dsMenubarMenu label="File">\` render the same markup and \`ds-menubar\` classes as the React Menubar: a 32 px bordered bar of 26 px pill triggers (Hover fill-1, Open fill-2), each opening a Dropdown Menu 8 px below it. A menu takes the Dropdown Menu items: Item (with \`shortcut\` and \`dsDropdownIcon\`), Checkbox Item and Radio Item (with \`type="menubar"\`: the check on the left), Radio Group, Sub and Separator. The bar's \`[(value)]\` is the open menu's \`value\`. It follows the WAI-ARIA menubar pattern: one Tab stop, Arrow Left / Right between the triggers, Enter / Space / Arrow Down open a menu on its first item; with a menu open, Arrow Left / Right and the pointer switch menus; Escape closes it.`,
      },
    },
  },
  decorators: [
    moduleMetadata({ imports: [DsMenubar, DsMenubarMenu, DsDropdownIcon, DsDropdownMenuItem, DsDropdownMenuCheckboxItem, DsDropdownMenuRadioGroup, DsDropdownMenuRadioItem, DsDropdownMenuSeparator, DsDropdownMenuSub] }),
    componentWrapperDecorator((story) => `<div style="min-height: 320px;">${story}</div>`),
  ],
} satisfies Meta;

export default meta;

const fileMenu = `<div dsDropdownMenuItem shortcut="⌘N">New Tab</div>
  <div dsDropdownMenuItem shortcut="⌘T">New Window</div>
  <div dsDropdownMenuItem disabled>New Incognito Window</div>
  <div dsDropdownMenuSeparator></div>
  <div dsDropdownMenuSub label="Share">
    <div dsDropdownMenuItem>Email link</div>
    <div dsDropdownMenuItem>Messages</div>
    <div dsDropdownMenuItem>Notes</div>
  </div>
  <div dsDropdownMenuItem shortcut="⌘P">Print…</div>`;
const editMenu = `<div dsDropdownMenuItem shortcut="⌘Z">Undo</div>
  <div dsDropdownMenuItem shortcut="⇧⌘Z">Redo</div>
  <div dsDropdownMenuSeparator></div>
  <div dsDropdownMenuItem shortcut="⌘X">Cut</div>
  <div dsDropdownMenuItem shortcut="⌘C">Copy</div>
  <div dsDropdownMenuItem shortcut="⌘V">Paste</div>`;
// Each menu keeps its own state (React's ViewMenu and ProfilesMenu components); `n` tells the copies apart.
const viewMenu = (n = '') => `<div dsDropdownMenuCheckboxItem type="menubar" [(checked)]="bookmarks${n}">Always Show Bookmarks Bar</div>
  <div dsDropdownMenuCheckboxItem type="menubar" [(checked)]="urls${n}">Always Show Full URLs</div>
  <div dsDropdownMenuSeparator></div>
  <div dsDropdownMenuItem inset shortcut="⌘R">Reload</div>
  <div dsDropdownMenuItem inset shortcut="⇧⌘R" disabled>Force Reload</div>`;
const profilesMenu = `<div dsDropdownMenuRadioGroup label="Profiles" [(value)]="profile">
    <div dsDropdownMenuRadioItem type="menubar" value="andy">Andy</div>
    <div dsDropdownMenuRadioItem type="menubar" value="benoit">Benoit</div>
    <div dsDropdownMenuRadioItem type="menubar" value="luis">Luis</div>
  </div>`;
const state = () => ({ bookmarks: signal(false), urls: signal(true), bookmarksLight: signal(false), urlsLight: signal(true), bookmarksDark: signal(false), urlsDark: signal(true), profile: signal<string | null>('benoit') });

const browser = (attrs: string) => `<div dsMenubar aria-label="Browser" ${attrs}>
  <div dsMenubarMenu value="file" label="File">${fileMenu}</div>
  <div dsMenubarMenu label="Edit">${editMenu}</div>
  <div dsMenubarMenu label="View">${viewMenu()}</div>
  <div dsMenubarMenu label="Profiles">${profilesMenu}</div>
</div>`;

export const Playground: StoryObj<{ open: boolean }> = {
  args: { open: false },
  render: (args) => ({
    props: { ...args, ...state() },
    template: browser(`[value]="open ? 'file' : null"`),
  }),
};

/** Figma demo "Menubar": File is open, with shortcuts, a disabled item and a Share submenu. */
export const Default: StoryObj = {
  render: () => ({ props: state(), template: browser('value="file" style="width: 320px;"') }),
};

/** Figma demo "Checkbox": checkbox items, then inset items with shortcuts. */
export const Checkbox: StoryObj = {
  render: () => ({
    props: state(),
    template: `<div dsMenubar aria-label="Browser view" value="view" style="width: 320px;">
      <div dsMenubarMenu value="view" label="View">${viewMenu()}</div>
      <div dsMenubarMenu label="Format">
        <div dsDropdownMenuItem>Bold</div>
        <div dsDropdownMenuItem>Italic</div>
        <div dsDropdownMenuItem>Underline</div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Radio": a radio group picks one option. */
export const Radio: StoryObj = {
  render: () => ({
    props: { theme: signal<string | null>('system') },
    template: `<div dsMenubar aria-label="Editor" value="theme" style="width: 320px;">
      <div dsMenubarMenu label="File">${fileMenu}</div>
      <div dsMenubarMenu label="Edit">${editMenu}</div>
      <div dsMenubarMenu value="theme" label="Theme">
        <div dsDropdownMenuRadioGroup label="Theme" [(value)]="theme">
          <div dsDropdownMenuRadioItem type="menubar" value="light">Light</div>
          <div dsDropdownMenuRadioItem type="menubar" value="dark">Dark</div>
          <div dsDropdownMenuRadioItem type="menubar" value="system">System</div>
        </div>
      </div>
    </div>`,
  }),
};

const withIcons = `<div dsDropdownMenuItem shortcut="⌘N">${remix('file', 'dsDropdownIcon')}New File</div>
  <div dsDropdownMenuItem>${remix('folder', 'dsDropdownIcon')}Open Folder</div>`;

/** Figma demo "With icons": items with a 16 px icon. */
export const WithIcons: StoryObj = {
  render: () => ({
    props: state(),
    template: `<div dsMenubar aria-label="Editor" value="file" style="width: 320px;">
      <div dsMenubarMenu value="file" label="File">
        ${withIcons}
        <div dsDropdownMenuSeparator></div>
        <div dsDropdownMenuItem shortcut="⌘S">${remix('download', 'dsDropdownIcon')}Save local copy</div>
      </div>
      <div dsMenubarMenu label="Edit">${editMenu}</div>
      <div dsMenubarMenu label="View">${viewMenu()}</div>
      <div dsMenubarMenu label="Profiles">${profilesMenu}</div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: state(),
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; min-height: 280px;">
        <div dsMenubar aria-label="Editor (${scheme})" value="file">
          <div dsMenubarMenu value="file" label="File">${withIcons}</div>
          <div dsMenubarMenu label="Edit">${editMenu}</div>
          <div dsMenubarMenu label="View">${viewMenu(scheme === 'light' ? 'Light' : 'Dark')}</div>
        </div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
