import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { DsDialog, DsDialogTrigger } from '../dialog/dialog';
import { DsDropdownIcon, DsDropdownMenu, DsDropdownMenuItem, DsDropdownMenuSeparator, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { remix } from '../fixtures';
import { DsIcon } from '../slots/slots';
import {
  DsSidebar,
  DsSidebarAction,
  DsSidebarContent,
  DsSidebarEndIcon,
  DsSidebarFooter,
  DsSidebarGroup,
  DsSidebarHeader,
  DsSidebarIcon,
  DsSidebarInset,
  DsSidebarLayout,
  DsSidebarMenuItem,
  DsSidebarTrigger,
} from './sidebar';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=265-3';

const meta = {
  title: 'Components/Sidebar',
  decorators: [
    moduleMetadata({
      imports: [
        DsSidebarLayout,
        DsSidebar,
        DsSidebarHeader,
        DsSidebarContent,
        DsSidebarFooter,
        DsSidebarGroup,
        DsSidebarMenuItem,
        DsSidebarIcon,
        DsSidebarEndIcon,
        DsSidebarAction,
        DsSidebarTrigger,
        DsSidebarInset,
        DsAvatar,
        DsButton,
        DsIcon,
        DsDialog,
        DsDialogTrigger,
        DsDropdownMenu,
        DsDropdownMenuTrigger,
        DsDropdownMenuItem,
        DsDropdownMenuSeparator,
        DsDropdownIcon,
      ],
    }),
  ],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Sidebar** (Type=Default / Floating), **Sidebar Group**, **Sidebar Group Label**, **Sidebar Menu Item**, **Sidebar Menu Button** (Size=Default / sm / lg; State=hover / active / focus; Collapsed) and **Sidebar Menu Sub Item** ([open in Figma](${FIGMA_URL})) for Angular. \`<div dsSidebarLayout>\` holds an \`<aside dsSidebar>\` and a \`dsSidebarInset\` (\`[(collapsed)]\`); \`<button dsSidebarTrigger>\` collapses the sidebar to a 48 px icon rail (labels stay for assistive technology and show as tooltips). \`<div dsSidebarGroup>\` takes a \`label\` (\`collapsible\` makes it a button that opens and closes the group) and an action marked \`dsSidebarAction\`; \`<li dsSidebarMenuItem>\` takes \`label\`, \`href\`, \`active\` (\`aria-current="page"\`), \`size\`, \`badge\`, icons marked \`dsSidebarIcon\` / \`dsSidebarEndIcon\`, an action, and sub items as children (a button with \`aria-expanded\` that opens them). Narrow screens start with the rail; the open sidebar lies over the dimmed content there. (The Breadcrumb in these stories is its markup, until the Angular Breadcrumb.)`,
      },
    },
  },
} satisfies Meta;

export default meta;

// React's stories' style objects, as the browser writes them.
const frame = (height = 480) => `height: ${height}px; max-width: 720px; border: 1px solid var(--ds-border); border-radius: 16px; overflow: hidden; background: var(--ds-background);`;
const header = 'display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-bottom: 1px solid var(--ds-border);';
const tiles = `<div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; padding: 12px;">${[140, 140, 200, 140, 140]
  .map((h, i) => `<div style="height: ${h}px; border-radius: 12px; background: var(--ds-fill-1);${i === 2 ? ' grid-column: 1 / -1;' : ''}"></div>`)
  .join('')}</div>`;
const icon = (name: Parameters<typeof remix>[0], slot = 'dsSidebarIcon') => remix(name, slot);
const logo = (slot = 'dsSidebarIcon') =>
  `<span ${slot} style="display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; background: var(--ds-sidebar-primary); color: var(--ds-sidebar-primary-foreground);">${remix('stack').replace('width="24" height="24"', 'width="16" height="16"')}</span>`;

// The Breadcrumb's markup (ds-react's Breadcrumb renders the same).
const CHEVRON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.154" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 12 4-4-4-4" /></svg>';
const breadcrumb = (link: string, current: string, label = "'Breadcrumb'") =>
  `<nav [attr.aria-label]="${label}" class="ds-breadcrumb"><ol class="ds-breadcrumb__list"><li class="ds-breadcrumb__item"><a href="#" class="ds-breadcrumb__link">${link}</a></li><li role="presentation" aria-hidden="true" class="ds-breadcrumb__separator">${CHEVRON}</li><li class="ds-breadcrumb__item"><span class="ds-breadcrumb__page" aria-current="page">${current}</span></li></ol></nav>`;
const inset = (link: string, current: string, label = "'Breadcrumb'") =>
  `<div dsSidebarInset><div style="${header}"><button dsSidebarTrigger></button>${breadcrumb(link, current, label)}</div>${tiles}</div>`;

const userItem = `<div dsSidebarGroup><li dsSidebarMenuItem label="Shiryoku"><span dsAvatar dsSidebarIcon size="xs" shape="square" initials="S"></span>${icon('arrowDownS', 'dsSidebarEndIcon')}</li></div>`;
const mainItems = `<div dsSidebarGroup>
  <li dsSidebarMenuItem label="Search" href="#search">${icon('search')}</li>
  <li dsSidebarMenuItem label="Home" href="#home" active>${icon('home5')}</li>
  <li dsSidebarMenuItem label="Inbox" href="#inbox" badge="16">${icon('inbox')}</li>
  <li dsSidebarMenuItem label="Calendar" href="#calendar">${icon('calendar')}</li>
</div>`;
const workspace = `<div dsSidebarGroup label="Workspace" labelSize="sm">
  <li dsSidebarMenuItem label="Projects" href="#projects">${icon('folderChart')}</li>
  <li dsSidebarMenuItem label="Documents" href="#documents">${icon('fileText')}</li>
  <li dsSidebarMenuItem label="Reports" href="#reports">${icon('barChart')}</li>
  <li dsSidebarMenuItem label="Team" href="#team">${icon('team')}</li>
</div>`;
const favorites = `<div dsSidebarGroup label="Favorites" labelSize="sm">${['Website redesign', 'Mobile app', 'Q3 campaign'].map((p) => `<li dsSidebarMenuItem label="${p}" href="#${p}">${icon('folder')}</li>`).join('')}</div>`;
const company = `<div dsSidebarGroup><li dsSidebarMenuItem size="lg" label="ACME Inc." description="&#64;acmeinc">${logo()}${icon('expandUpDown', 'dsSidebarEndIcon')}</li></div>`;

export const Playground: StoryObj<{ variant: 'default' | 'floating'; collapsed: boolean }> = {
  args: { variant: 'default', collapsed: false },
  render: (args) => ({
    props: args,
    template: `<div dsSidebarLayout [collapsed]="collapsed" style="${frame()}">
      <aside dsSidebar [variant]="variant" aria-label="Workspace">
        <div dsSidebarHeader plain>${userItem}</div>
        <div dsSidebarContent>${mainItems}${workspace}${favorites}</div>
        <div dsSidebarFooter>${company}</div>
      </aside>
      ${inset('Workspace', 'Projects')}
    </div>`,
  }),
};

/** Figma demo "Sidebar": expanded, and collapsed to the icon rail (press the panel button to switch). */
export const Default: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px;">
      ${[false, true]
        .map(
          (collapsed) => `<div dsSidebarLayout [collapsed]="${collapsed}" style="${frame()}">
        <aside dsSidebar aria-label="${collapsed ? 'Workspace (collapsed)' : 'Workspace'}">
          <div dsSidebarHeader plain>${userItem}</div>
          <div dsSidebarContent>${mainItems}${workspace}${favorites}</div>
          <div dsSidebarFooter>${company}</div>
        </aside>
        ${inset('Workspace', 'Projects', collapsed ? "'Breadcrumb (collapsed)'" : "'Breadcrumb'")}
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};

/** Figma demo "Floating": Type=Floating, a rounded card 8 px in. */
export const Floating: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px;">
      ${[false, true]
        .map(
          (collapsed) => `<div dsSidebarLayout [collapsed]="${collapsed}" style="${frame()}">
        <aside dsSidebar variant="floating" aria-label="${collapsed ? 'Workspace (collapsed)' : 'Workspace'}">
          <div dsSidebarHeader plain>${company}</div>
          <div dsSidebarContent>${mainItems}${workspace}${favorites}</div>
        </aside>
        ${inset('Workspace', 'Projects', collapsed ? "'Breadcrumb (collapsed)'" : "'Breadcrumb'")}
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};

const projectActions = (name: string) => `<div dsDropdownMenu dsSidebarAction align="end">
  <button dsButton variant="ghost" size="xs" aria-label="Actions for ${name}" dsDropdownMenuTrigger>${remix('more', 'dsIcon')}</button>
  <div dsDropdownMenuItem>${remix('pencil', 'dsDropdownIcon')}Rename</div>
  <div dsDropdownMenuItem>${remix('share', 'dsDropdownIcon')}Share</div>
  <div dsDropdownMenuSeparator></div>
  <div dsDropdownMenuItem type="destructive">${remix('deleteBin', 'dsDropdownIcon')}Delete</div>
</div>`;

/** Figma demo "Menu actions": each project has a menu of actions; the footer holds plain items. */
export const MenuActions: StoryObj = {
  render: () => ({
    template: `<div dsSidebarLayout style="${frame()}">
      <aside dsSidebar aria-label="Projects">
        <div dsSidebarHeader plain>${userItem}</div>
        <div dsSidebarContent>
          <div dsSidebarGroup>
            <li dsSidebarMenuItem label="Search" href="#search">${icon('search')}</li>
            <li dsSidebarMenuItem label="Home" href="#home">${icon('home5')}</li>
            <li dsSidebarMenuItem label="Inbox" href="#inbox">${icon('inbox')}</li>
          </div>
          <div dsSidebarGroup label="Projects" labelSize="sm">
            <button dsButton dsSidebarAction variant="ghost" size="xs" aria-label="New project">${remix('add', 'dsIcon')}</button>
            ${['Website redesign', 'Mobile app', 'Q3 campaign', 'Onboarding flow'].map((p, i) => `<li dsSidebarMenuItem label="${p}" href="#${i}"${i === 0 ? ' active' : ''}>${icon('folder')}${projectActions(p)}</li>`).join('')}
          </div>
        </div>
        <div dsSidebarFooter plain>
          <div dsSidebarGroup>
            <li dsSidebarMenuItem label="New project">${icon('add')}</li>
            <li dsSidebarMenuItem label="Settings" href="#settings">${icon('equalizer')}</li>
          </div>
        </div>
      </aside>
      ${inset('Projects', 'Website redesign')}
    </div>`,
  }),
};

/** Figma Sidebar component: groups with nested sub menus (two levels) and a collapsible group. */
export const SubMenus: StoryObj = {
  render: () => ({
    template: `<div dsSidebarLayout style="${frame(640)}">
      <aside dsSidebar aria-label="Library">
        <div dsSidebarHeader><div dsSidebarGroup><li dsSidebarMenuItem size="lg" label="Shiryoku" description="Personal workspace">${logo()}${icon('expandUpDown', 'dsSidebarEndIcon')}</li></div></div>
        <div dsSidebarContent>
          <div dsSidebarGroup label="Library">
            <li dsSidebarMenuItem label="Getting started" href="#start">${icon('folder')}</li>
            <li dsSidebarMenuItem label="Components" [open]="true">${icon('folder')}<ng-container>
              <li dsSidebarMenuItem label="Forms" [open]="true">${icon('folder')}<ng-container>
                <li dsSidebarMenuItem label="Input" href="#input" active></li>
                <li dsSidebarMenuItem label="Select" href="#select"></li>
              </ng-container></li>
              <li dsSidebarMenuItem label="Overlays" href="#overlays">${icon('folder')}</li>
              <li dsSidebarMenuItem label="Navigation" href="#navigation">${icon('folder')}</li>
            </ng-container></li>
            <li dsSidebarMenuItem label="Tokens" href="#tokens">${icon('folder')}</li>
          </div>
          <div dsSidebarGroup label="Archive" collapsible [open]="false">
            <li dsSidebarMenuItem label="2025" href="#2025">${icon('folder')}</li>
            <li dsSidebarMenuItem label="2024" href="#2024">${icon('folder')}</li>
          </div>
        </div>
        <div dsSidebarFooter>
          <div dsSidebarGroup><li dsSidebarMenuItem size="lg" label="Shiryoku" description="shiryoku&#64;acme.dev"><span dsAvatar dsSidebarIcon size="sm" initials="S"></span>${icon('expandUpDown', 'dsSidebarEndIcon')}</li></div>
        </div>
      </aside>
      ${inset('Library', 'Input')}
    </div>`,
  }),
};

/** Figma Sidebar Menu Button: Size=Default / sm / lg, State=active, with a badge, and disabled. */
export const Items: StoryObj = {
  render: () => ({
    template: `<div style="width: 260px; background: var(--ds-sidebar); padding: 8px; border-radius: 12px;">
      <div dsSidebarGroup label="Group label">
        <button dsButton dsSidebarAction variant="ghost" size="xs" aria-label="Add">${remix('add', 'dsIcon')}</button>
        <li dsSidebarMenuItem label="Default" href="#a" badge="16">${icon('folder')}</li>
        <li dsSidebarMenuItem label="Active (current page)" href="#b" active badge="16">${icon('folder')}</li>
        <li dsSidebarMenuItem label="Small" size="sm" href="#c">${icon('folder')}</li>
        <li dsSidebarMenuItem label="Large" size="lg" description="Item description">${logo()}${icon('expandUpDown', 'dsSidebarEndIcon')}</li>
        <li dsSidebarMenuItem label="Disabled" disabled>${icon('folder')}</li>
      </div>
    </div>`,
  }),
};

const settings: [string, Parameters<typeof remix>[0]][] = [
  ['Notifications', 'notification3'],
  ['Navigation', 'menu'],
  ['Appearance', 'brush'],
  ['Messages & media', 'chat1'],
  ['Language & region', 'global'],
  ['Accessibility', 'keyboard'],
  ['Audio & video', 'video'],
  ['Connected accounts', 'linkM'],
  ['Privacy & visibility', 'lock'],
  ['Advanced', 'settings3'],
];

/** Figma demo "In a dialog": a settings window with its sections in a sidebar. */
export const InADialog: StoryObj = {
  render: () => ({
    props: { section: signal('Notifications') },
    template: `<ds-dialog title="Settings" width="720px">
      <button dsButton variant="outline" dsDialogTrigger>Settings</button>
      <div dsSidebarLayout [collapsed]="false" style="height: 420px; margin: 0px -16px -16px; border-top: 1px solid var(--ds-border);">
        <aside dsSidebar aria-label="Settings sections">
          <div dsSidebarContent>
            <div dsSidebarGroup>
              ${settings.map(([name, ic]) => `<li dsSidebarMenuItem label="${name}" [active]="section() === '${name}'" (itemClick)="section.set('${name}')">${icon(ic)}</li>`).join('')}
            </div>
          </div>
        </aside>
        <div dsSidebarInset>
          <div style="display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-bottom: 0px;">
            <nav aria-label="Breadcrumb" class="ds-breadcrumb"><ol class="ds-breadcrumb__list"><li class="ds-breadcrumb__item"><a href="#" class="ds-breadcrumb__link">Settings</a></li><li role="presentation" aria-hidden="true" class="ds-breadcrumb__separator">${CHEVRON}</li><li class="ds-breadcrumb__item"><span class="ds-breadcrumb__page" aria-current="page">{{ section() }}</span></li></ol></nav>
          </div>
          <div style="display: grid; gap: 8px; padding: 0px 12px 12px;">
            <div style="height: 140px; border-radius: 12px; background: var(--ds-fill-1);"></div>
            <div style="height: 140px; border-radius: 12px; background: var(--ds-fill-1);"></div>
          </div>
        </div>
      </div>
    </ds-dialog>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px;">
        <div dsSidebarLayout [collapsed]="false" style="${frame(420)}">
          <aside dsSidebar aria-label="Workspace (${scheme})">
            <div dsSidebarHeader plain>${userItem}</div>
            <div dsSidebarContent>${mainItems}${workspace}</div>
            <div dsSidebarFooter>${company}</div>
          </aside>
          <div dsSidebarInset>${tiles}</div>
        </div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
