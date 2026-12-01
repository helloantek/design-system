import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { Directive, output, signal } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { DsButton } from '../button/button';
import { DsEmpty, DsEmptyIcon } from '../empty/empty';
import { remix } from '../fixtures';
import { DsKbd } from '../kbd/kbd';
import { DsPopover, DsPopoverTrigger } from '../popover/popover';
import { DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsTabs, DsTabsContent, DsTabsList, DsTabsTrigger } from '../tabs/tabs';
import { DsCommand, DsCommandDialog, DsCommandEmpty, DsCommandGroup, DsCommandIcon, DsCommandInput, DsCommandItem, DsCommandList, DsCommandSeparator } from './command';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=208-2';

/** The "Dialog" demo's shortcuts: / (outside a field) and ⌘K / Ctrl+K open the palette. */
@Directive({ selector: '[storyPaletteKeys]', host: { '(document:keydown)': 'key($event)' } })
class StoryPaletteKeys {
  readonly storyPaletteKeys = output<void>();
  protected key(event: KeyboardEvent) {
    const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable]');
    if ((event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !typing)) {
      event.preventDefault();
      this.storyPaletteKeys.emit();
    }
  }
}

const meta = {
  title: 'Components/Command',
  decorators: [
    moduleMetadata({
      imports: [
        DsCommand,
        DsCommandInput,
        DsCommandList,
        DsCommandGroup,
        DsCommandItem,
        DsCommandIcon,
        DsCommandSeparator,
        DsCommandEmpty,
        DsCommandDialog,
        DsAvatar,
        DsButton,
        DsEmpty,
        DsEmptyIcon,
        DsKbd,
        DsPopover,
        DsPopoverTrigger,
        DsLeadingIcon,
        DsTrailingIcon,
        DsTabs,
        DsTabsList,
        DsTabsTrigger,
        DsTabsContent,
        StoryPaletteKeys,
      ],
    }),
  ],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Command**, **Command Item**, **Command Group Heading** and **Command Separator** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsCommand>\` with \`<div dsCommandInput>\` (the search field) and \`<div dsCommandList>\` of \`<div dsCommandGroup heading>\`, \`<div dsCommandItem>\` and \`<div dsCommandSeparator>\`, and a \`<div dsCommandEmpty>\`. The field keeps focus while Arrow Up / Down (Home / End) move the selected item and Enter runs it (\`(select)\`); typing filters the items by their text, \`value\` and \`keywords\`, hiding empty groups and separators, and the empty state shows when nothing matches. Items take an icon marked \`dsCommandIcon\`, a \`description\`, a \`shortcut\` (or any trailing note), \`checked\` and \`disabled\`. \`<ds-command-dialog>\` opens it as a modal palette; \`plain\` puts it inside a Popover.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const icon = (name: Parameters<typeof remix>[0]) => remix(name, 'dsCommandIcon');

const suggestions = `
  <div dsCommandGroup heading="Suggestions">
    <div dsCommandItem>${icon('calendar')}Calendar</div>
    <div dsCommandItem>${icon('emotion')}Search Emoji</div>
    <div dsCommandItem disabled>${icon('calculator')}Calculator</div>
  </div>
  <div dsCommandSeparator></div>
  <div dsCommandGroup heading="Settings">
    <div dsCommandItem shortcut="P">${icon('user')}Profile</div>
    <div dsCommandItem shortcut="B" [keywords]="['invoices', 'plan']">${icon('bankCard')}Billing</div>
    <div dsCommandItem shortcut="/" [keywords]="['preferences']">${icon('equalizer')}Settings</div>
  </div>`;

const emptyState = (description = 'Try another word, or check the spelling.') =>
  `<div dsCommandEmpty><div dsEmpty titleAs="p" title="No results found." description="${description}">${remix('search', 'dsEmptyIcon')}</div></div>`;

export const Playground: StoryObj<{ placeholder: string; search: string; width: string }> = {
  args: { placeholder: 'Placeholder', search: '', width: '450px' },
  render: (args) => ({
    props: args,
    template: `<div dsCommand label="Commands" [search]="search" [width]="width">
      <div dsCommandInput [placeholder]="placeholder"></div>
      <div dsCommandList>${suggestions}${emptyState()}</div>
    </div>`,
  }),
};

/** Figma demo "Command": suggestions (one disabled) and settings with shortcuts. */
export const Default: StoryObj = {
  render: () => ({
    template: `<div dsCommand label="Commands" width="450px">
      <div dsCommandInput placeholder="Placeholder"></div>
      <div dsCommandList>${suggestions}${emptyState()}</div>
    </div>`,
  }),
};

/** Figma Command Item State=Default / Selected / Disabled, with the leading slot, a shortcut and Checked. */
export const ItemStates: StoryObj = {
  render: () => ({
    template: `<div dsCommand label="Item states">
      <div dsCommandInput placeholder="Filter"></div>
      <div dsCommandList>
        <div dsCommandItem>${icon('file')}Selected (the first item)</div>
        <div dsCommandItem>${icon('file')}Default</div>
        <div dsCommandItem disabled>${icon('file')}Disabled</div>
        <div dsCommandItem shortcut="⌘K">${icon('file')}With a shortcut</div>
        <div dsCommandItem checked>${icon('file')}Checked</div>
        <div dsCommandItem>Without a leading icon</div>
      </div>
    </div>`,
  }),
};

const people = [
  { name: 'Shiryoku', role: 'Owner' },
  { name: 'Alex Derek', role: 'Designer' },
  { name: 'Mira Bloom', role: 'Designer' },
];

// The "With tabs" list: the groups the chosen tab shows.
const tabList = `<div dsCommandList maxHeight="480px">
  @if (show('actions')) {
    <div dsCommandGroup heading="Actions">
      <div dsCommandItem>${icon('add')}Create new task</div>
      <div dsCommandItem>${icon('fileCopy')}Duplicate page</div>
      <div dsCommandItem>${icon('download')}Export as CSV</div>
    </div>
  }
  @if (tab() === 'all') { <div dsCommandSeparator></div> }
  @if (show('files')) {
    <div dsCommandGroup heading="Files">
      <div dsCommandItem>${icon('file')}src/app/page.tsx</div>
      <div dsCommandItem>${icon('file')}package.json</div>
      <div dsCommandItem>${icon('file')}next.config.js</div>
    </div>
  }
  @if (tab() === 'all') { <div dsCommandSeparator></div> }
  @if (show('people')) {
    <div dsCommandGroup heading="People">
      @for (p of people; track p.name) {
        <div dsCommandItem [shortcut]="p.role" [keywords]="[p.role]"><span dsAvatar dsCommandIcon size="xs" [initials]="p.name[0]"></span>{{ p.name }}</div>
      }
    </div>
  }
  ${emptyState()}
</div>`;

/** Figma demo "With tabs": tabs under the search narrow the list to one kind of result. */
export const WithTabs: StoryObj = {
  render: () => {
    const tab = signal('all');
    return {
      props: { tab, people, tabs: ['all', 'actions', 'files', 'people'], show: (kind: string) => tab() === 'all' || tab() === kind },
      template: `<div dsCommand label="Search the workspace" width="450px">
        <div dsCommandInput placeholder="Search across the workspace…"></div>
        <div dsTabs [(value)]="tab">
          <div style="padding: 2px 6px 0px;">
            <div dsTabsList fullWidth aria-label="Result type">
              <button dsTabsTrigger value="all">All</button>
              <button dsTabsTrigger value="actions">Actions</button>
              <button dsTabsTrigger value="files">Files</button>
              <button dsTabsTrigger value="people">People</button>
            </div>
          </div>
          @for (t of tabs; track t) {
            <div dsTabsContent [value]="t">
              @if (tab() === t) { ${tabList} }
            </div>
          }
        </div>
      </div>`,
    };
  },
};

const workspaces = [
  { name: 'ACME Inc.', role: 'Owner', members: 24, blocked: false },
  { name: 'Lumen Studio', role: 'Admin', members: 8, blocked: false },
  { name: 'Northwind Labs', role: 'Member', members: 142, blocked: false },
  { name: 'Harbor Bank', role: 'Member', members: 67, blocked: false },
  { name: 'Paper Kite', role: 'Member', members: 6, blocked: false },
  { name: 'Juniper Health', role: 'Guest', members: 12, blocked: true },
];

/** Figma demo "Workspace switcher": two-line items with a picture, a check on the current one and a blocked one. */
export const WorkspaceSwitcher: StoryObj = {
  render: () => ({
    props: { current: signal('ACME Inc.'), workspaces },
    template: `<div dsCommand label="Workspaces" width="450px">
      <div dsCommandInput placeholder="Find workspace…"></div>
      <div dsCommandList maxHeight="480px">
        <div dsCommandGroup heading="Workspaces">
          @for (w of workspaces; track w.name) {
            <div dsCommandItem [description]="w.role + ' · ' + w.members + ' members'" [checked]="current() === w.name" [disabled]="w.blocked" [shortcut]="w.blocked ? 'Blocked' : undefined" (select)="current.set(w.name)">
              <span dsAvatar dsCommandIcon size="sm" shape="square" [initials]="w.name[0]"></span>{{ w.name }}
            </div>
          }
        </div>
        <div dsCommandSeparator></div>
        <div dsCommandGroup heading="Manage">
          <div dsCommandItem>${icon('add')}New workspace</div>
          <div dsCommandItem>${icon('stack')}Browse workspaces</div>
          <div dsCommandItem>${icon('logoutBoxR')}Leave workspace</div>
        </div>
        ${emptyState()}
      </div>
    </div>`,
  }),
};

/** Figma Command Variant=Empty: nothing matches the search. */
export const EmptyResults: StoryObj = {
  render: () => ({
    template: `<div dsCommand label="Commands" search="xyz">
      <div dsCommandInput placeholder="Placeholder"></div>
      <div dsCommandList>${suggestions}${emptyState("You haven't created any projects yet. Get started by creating your first project.")}</div>
    </div>`,
  }),
};

/** Figma demo "Nested pages": "Change theme…" opens a page of themes; Back (or Backspace in an empty field) returns. */
export const NestedPages: StoryObj = {
  render: () => {
    const page = signal<'root' | 'theme'>('root');
    const search = signal('');
    const go = (next: 'root' | 'theme') => {
      page.set(next);
      search.set('');
    };
    return {
      props: {
        page,
        search,
        theme: signal('System'),
        go,
        back: (event: KeyboardEvent) => {
          if (event.key === 'Backspace' && search() === '' && page() !== 'root') go('root');
        },
      },
      template: `<div dsCommand [label]="page() === 'root' ? 'Commands' : 'Themes'" width="450px" [(search)]="search">
        <div dsCommandInput [placeholder]="page() === 'root' ? 'Type a command or search…' : 'Pick a theme…'" (keydown)="back($event)"></div>
        <div dsCommandList>
          @if (page() === 'root') {
            <div dsCommandGroup heading="Navigate">
              <div dsCommandItem>${icon('dashboard')}Dashboard</div>
              <div dsCommandItem>${icon('inbox')}Inbox</div>
              <div dsCommandItem>${icon('folder')}Projects</div>
              <div dsCommandItem>${icon('team')}Members</div>
            </div>
            <div dsCommandSeparator></div>
            <div dsCommandGroup heading="Preferences">
              <div dsCommandItem (select)="go('theme')">${icon('palette')}Change theme…</div>
              <div dsCommandItem>${icon('translate2')}Change language</div>
              <div dsCommandItem>${icon('notification3')}Notification settings</div>
            </div>
          } @else {
            <div dsCommandItem value="Back" (select)="go('root')">${icon('arrowLeft')}Back</div>
            <div dsCommandItem [checked]="theme() === 'Light'" (select)="theme.set('Light')">${icon('sun')}Light</div>
            <div dsCommandItem [checked]="theme() === 'Dark'" (select)="theme.set('Dark')">${icon('moon')}Dark</div>
            <div dsCommandItem [checked]="theme() === 'System'" (select)="theme.set('System')">${icon('computer')}System</div>
            <div dsCommandItem [checked]="theme() === 'High contrast'" (select)="theme.set('High contrast')">${icon('contrast')}High contrast</div>
          }
          ${emptyState()}
        </div>
      </div>`,
    };
  },
};

/** Figma demo "Dialog": a button (or / and ⌘K) opens the palette in a modal window; running an item closes it. */
export const Dialog: StoryObj = {
  render: () => {
    const open = signal(false);
    return {
      props: {
        open,
        run: (what: string) => {
          console.info(`Ran: ${what}`);
          open.set(false);
        },
      },
      template: `<button dsButton variant="outline" aria-keyshortcuts="/ Control+K Meta+K" (click)="open.set(true)" (storyPaletteKeys)="open.set(true)">${remix('search', 'dsLeadingIcon')}Search workspace <kbd dsKbd>/</kbd></button>
      <ds-command-dialog [(open)]="open" label="Search workspace">
        <div dsCommand label="Search workspace">
          <div dsCommandInput></div>
          <div dsCommandList>
            <div dsCommandGroup heading="Pages">
              <div dsCommandItem (select)="run('Overview')">${icon('dashboard')}Overview</div>
              <div dsCommandItem (select)="run('Analytics')">${icon('barChart')}Analytics</div>
              <div dsCommandItem (select)="run('Billing')">${icon('bankCard')}Billing</div>
              <div dsCommandItem (select)="run('Team')">${icon('team')}Team</div>
            </div>
            <div dsCommandSeparator></div>
            <div dsCommandGroup heading="Actions">
              <div dsCommandItem (select)="run('Invite a member')">${icon('userAdd')}Invite a member</div>
              <div dsCommandItem (select)="run('Create project')">${icon('folderAdd')}Create project</div>
              <div dsCommandItem (select)="run('Open settings')">${icon('equalizer')}Open settings</div>
            </div>
            ${emptyState()}
          </div>
        </div>
      </ds-command-dialog>`,
    };
  },
};

const everyone = ['Adam Miller', 'Alex Derek', 'Mira Bloom', 'Priya Raman', 'Jonas Lindqvist', 'Tomás Herrera'];

/** Figma demo "In a popover": a person picker; the Command fills the Popover without its own surface. */
export const InAPopover: StoryObj = {
  parameters: { layout: 'padded' },
  render: () => {
    const person = signal('Adam Miller');
    const open = signal(false);
    return {
      props: {
        person,
        open,
        everyone,
        pick: (name: string) => {
          person.set(name);
          open.set(false);
        },
      },
      template: `<div style="min-height: 360px; display: flex; justify-content: center; align-items: flex-start;">
        <div dsPopover [(open)]="open" width="240px" aria-label="Assignee">
          <button dsButton variant="outline" dsPopoverTrigger><span dsAvatar dsLeadingIcon size="xs" [initials]="person()[0]"></span>{{ person() }}${remix('arrowDownS', 'dsTrailingIcon')}</button>
          <div dsCommand label="People" plain>
            <div dsCommandInput placeholder="Search people…"></div>
            <div dsCommandList>
              @for (name of everyone; track name) {
                <div dsCommandItem [checked]="person() === name" (select)="pick(name)"><span dsAvatar dsCommandIcon size="xs" [initials]="name[0]"></span>{{ name }}</div>
              }
              <div dsCommandEmpty><p style="margin: 0px; padding: 24px 8px; text-align: center; color: var(--ds-muted-foreground);">No one by that name.</p></div>
            </div>
          </div>
        </div>
      </div>`,
    };
  },
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px;">
          <div dsCommand [label]="'Commands (' + scheme + ')'" width="100%">
            <div dsCommandInput placeholder="Placeholder"></div>
            <div dsCommandList>${suggestions}</div>
          </div>
        </div>
      }
    </div>`,
  }),
};
