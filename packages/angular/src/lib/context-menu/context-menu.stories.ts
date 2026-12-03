import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import {
  DsDropdownIcon,
  DsDropdownMenuCheckboxItem,
  DsDropdownMenuIconItem,
  DsDropdownMenuItem,
  DsDropdownMenuLabel,
  DsDropdownMenuRadioGroup,
  DsDropdownMenuRadioItem,
  DsDropdownMenuRow,
  DsDropdownMenuSeparator,
  DsDropdownMenuSub,
} from '../dropdown-menu/dropdown-menu';
import { DsContextMenu, DsContextMenuTrigger } from './context-menu';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=161-1174';

const meta = {
  title: 'Components/Context Menu',
  decorators: [
    moduleMetadata({
      imports: [
        DsContextMenu,
        DsContextMenuTrigger,
        DsDropdownIcon,
        DsDropdownMenuItem,
        DsDropdownMenuCheckboxItem,
        DsDropdownMenuIconItem,
        DsDropdownMenuLabel,
        DsDropdownMenuRadioGroup,
        DsDropdownMenuRadioItem,
        DsDropdownMenuRow,
        DsDropdownMenuSeparator,
        DsDropdownMenuSub,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 page **Context Menu** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsContextMenu>\` renders the same markup and classes as the React ContextMenu. Figma has no component set for it: its demos are **Dropdown Menu Content**, **Item**, **Label** and **Separator** opened at the pointer, so the menu takes the Dropdown Menu parts. The area is marked \`dsContextMenuTrigger\`: right-click it (or focus it and press Shift+F10 or the Menu key); the keys then work as in Dropdown Menu. Name the menu with \`aria-label\`; \`menuStyle\` and \`menuClass\` style it, \`(openChange)\` reports it, \`disabled\` leaves the browser's own menu. \`dsDropdownMenuRow\` with \`dsDropdownMenuIconItem\`s draws the "Chat message" demo's reactions.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 24 px grid drawn at 16 px with a 1.25 px stroke), as React's fixtures.
const paths = {
  circleDot: '<circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="1" />',
  circleDashed: '<path d="M10.1 2.18a9.93 9.93 0 0 1 3.8 0M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7M21.82 10.1a9.93 9.93 0 0 1 0 3.8M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69M13.9 21.82a9.94 9.94 0 0 1-3.8 0M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7M2.18 13.9a9.93 9.93 0 0 1 0-3.8M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69" />',
  circle: '<circle cx="12" cy="12" r="10" />',
  circleCheck: '<circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />',
  circleX: '<circle cx="12" cy="12" r="10" /><path d="m15 9-6 6M9 9l6 6" />',
  user: '<circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" />',
  signal: '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8" />',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" /><circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18" />',
  trash: '<path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" />',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />',
  share: '<path d="M12 2v13M16 6l-4-4-4 4M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />',
  rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5" />',
  image: '<rect width="18" height="18" x="3" y="3" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',
  eyeOff: '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49M14.084 14.158a3 3 0 0 1-4.242-4.242M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" />',
  reply: '<path d="M9 17 4 12l5-5M20 18v-2a4 4 0 0 0-4-4H4" />',
  forward: '<path d="m15 17 5-5-5-5M4 18v-2a4 4 0 0 1 4-4h12" />',
  pin: '<path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4" />',
  smilePlus: '<path d="M22 11v1a10 10 0 1 1-9-10M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01M16 5h6M19 2v6" />',
};
type IconName = keyof typeof paths;
const icon = (name: IconName, color?: string) =>
  `<svg dsDropdownIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round"${color ? ` style="color: ${color};"` : ''} aria-hidden="true">${paths[name]}</svg>`;

// Figma: the menus are 224 px wide.
const menuWidth = 'width: 224px;';
// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const area =
  'display: grid; place-items: center; box-sizing: border-box; width: 360px; height: 200px; border: 1px dashed var(--ds-border); border-radius: 8px; color: var(--ds-muted-foreground); font-family: var(--ds-font-sans); font-size: 14px; user-select: none; outline-offset: 2px;';

// The menu opens where the pointer is; leave room for it under the area.
const room = componentWrapperDecorator((story) => `<div style="min-height: 480px;">${story}</div>`);

const item = (label: string, { icon: name, shortcut, destructive }: { icon?: IconName; shortcut?: string; destructive?: boolean } = {}) =>
  `<div dsDropdownMenuItem${destructive ? ' type="destructive"' : ''}${shortcut ? ` shortcut="${shortcut}"` : ''}>${name ? icon(name) : ''}${label}</div>`;
const separator = '<div dsDropdownMenuSeparator></div>';

/** The items of the "Photo" demo. */
const photoItems = [
  '<div dsDropdownMenuLabel>IMG_2041.HEIC</div>',
  item('Copy image', { icon: 'copy', shortcut: '⌘C' }),
  item('Export…', { icon: 'download', shortcut: '⇧⌘E' }),
  item('Share…', { icon: 'share' }),
  separator,
  item('Favorite', { icon: 'heart', shortcut: '.' }),
  item('Rotate', { icon: 'rotate', shortcut: '⌘R' }),
  item('Set as wallpaper', { icon: 'image' }),
  separator,
  item('Hide photo', { icon: 'eyeOff', shortcut: '⌘L' }),
  item('Delete photo', { icon: 'trash', shortcut: '⌘⌫', destructive: true }),
].join('');

/** Figma demo "Context Menu": shortcuts, a submenu with a menubar check item. */
export const Default: StoryObj = {
  decorators: [room],
  render: () => ({
    props: { hotReload: signal(true) },
    template: `<div dsContextMenu aria-label="Canvas" menuStyle="${menuWidth}">
      <div dsContextMenuTrigger style="${area}">Right-click here</div>
      <div dsDropdownMenuItem>Paste here</div>
      ${separator}
      <div dsDropdownMenuItem shortcut="⌘/">Show/Hide UI</div>
      <div dsDropdownMenuItem shortcut="⇧C">Show/Hide comments</div>
      <div dsDropdownMenuSub label="Development">
        <div dsDropdownMenuItem>New plugin</div>
        <div dsDropdownMenuItem>Import plugin</div>
        ${separator}
        <div dsDropdownMenuItem>View API documentation</div>
        <div dsDropdownMenuItem>Show/Hide console</div>
        <div dsDropdownMenuItem>Use developer VM</div>
        <div dsDropdownMenuCheckboxItem type="menubar" [(checked)]="hotReload">Hot reload plugin</div>
      </div>
      ${separator}
      <div dsDropdownMenuItem shortcut="/">Cursor chat</div>
      <div dsDropdownMenuItem shortcut="⌘K">Actions…</div>
      <div dsDropdownMenuSub label="Plugins">
        <div dsDropdownMenuItem>Manage plugins…</div>
      </div>
    </div>`,
  }),
};

const statuses: { value: string; label: string; icon: string }[] = [
  { value: 'backlog', label: 'Backlog', icon: icon('circleDashed') },
  { value: 'todo', label: 'Todo', icon: icon('circle') },
  { value: 'in-progress', label: 'In Progress', icon: icon('circleDot', 'var(--ds-palette-orange-solid)') },
  { value: 'in-review', label: 'In Review', icon: icon('circleDashed', 'var(--ds-palette-green-solid)') },
  { value: 'done', label: 'Done', icon: icon('circleCheck', 'var(--ds-palette-blue-solid)') },
  { value: 'canceled', label: 'Canceled', icon: icon('circleX') },
];

const sub = (label: string, name: IconName, items: string) => `<div dsDropdownMenuSub label="${label}">${icon(name)}${items}</div>`;

/** Figma demo "Issue": icons, a status submenu with one choice, and a destructive item. */
export const Issue: StoryObj = {
  decorators: [room],
  render: () => ({
    props: { status: signal('in-progress') },
    template: `<div dsContextMenu aria-label="Issue">
      <div dsContextMenuTrigger style="${area}">Right-click the issue</div>
      <div dsDropdownMenuSub label="Status">
        @switch (status()) {
          ${statuses.map((s) => `@case ('${s.value}') { ${s.icon} }`).join('\n          ')}
        }
        <div dsDropdownMenuRadioGroup aria-label="Status" [(value)]="status">
          ${statuses.map((s) => `<div dsDropdownMenuRadioItem value="${s.value}">${s.icon}${s.label}</div>`).join('\n          ')}
        </div>
      </div>
      ${sub('Assignee', 'user', '<div dsDropdownMenuItem>Assign to me</div>')}
      ${sub('Priority', 'signal', '<div dsDropdownMenuItem>Urgent</div>')}
      ${sub('Labels', 'tag', '<div dsDropdownMenuItem>Bug</div>')}
      ${separator}
      ${item('Copy link', { icon: 'link', shortcut: '⇧⌘C' })}
      ${item('Copy ID', { icon: 'hash', shortcut: '⌘.' })}
      ${separator}
      ${item('Delete', { icon: 'trash', shortcut: '⌘⌫', destructive: true })}
    </div>`,
  }),
};

/** Figma demo "Photo": a label naming the file over the actions. */
export const Photo: StoryObj = {
  decorators: [room],
  render: () => ({
    template: `<div dsContextMenu aria-label="Photo" menuStyle="${menuWidth}">
      <div dsContextMenuTrigger style="${area}">Right-click the photo</div>
      ${photoItems}
    </div>`,
  }),
};

const reactions = [
  { emoji: '🙂', label: 'Smile' },
  { emoji: '😴', label: 'Sleepy' },
  { emoji: '🫢', label: 'Surprised' },
  { emoji: '😮‍💨', label: 'Phew' },
  { emoji: '🫠', label: 'Melting' },
];

/** Figma demo "Chat message": a row of reactions over the actions. */
export const ChatMessage: StoryObj = {
  decorators: [room],
  render: () => ({
    props: { reaction: signal<string | null>(null), reactions },
    template: `<div style="display: grid; gap: 12px;">
      <div dsContextMenu aria-label="Message" menuStyle="${menuWidth}">
        <div dsContextMenuTrigger style="${area}">Right-click the message</div>
        <div dsDropdownMenuRow aria-label="Reactions">
          @for (r of reactions; track r.label) {
            <div dsDropdownMenuIconItem [attr.aria-label]="r.label" (click)="reaction.set(r.emoji)">{{ r.emoji }}</div>
          }
          <div dsDropdownMenuIconItem aria-label="Add reaction">${icon('smilePlus').replace('dsDropdownIcon ', '')}</div>
        </div>
        ${separator}
        ${item('Reply', { icon: 'reply', shortcut: 'R' })}
        ${item('Forward', { icon: 'forward' })}
        ${item('Copy text', { icon: 'copy', shortcut: '⌘C' })}
        ${item('Pin to chat', { icon: 'pin' })}
        ${item('Mark as unread', { icon: 'mail', shortcut: 'U' })}
        ${separator}
        ${item('Edit', { icon: 'pencil', shortcut: 'E' })}
        ${item('Delete message', { icon: 'trash', shortcut: '⌫', destructive: true })}
      </div>
      <span style="font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground);">Reaction: {{ reaction() ?? 'none' }}</span>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; min-height: 520px;">
        <div dsContextMenu aria-label="Photo (${scheme})" menuStyle="${menuWidth}">
          <div dsContextMenuTrigger style="${area.replace('width: 360px', 'width: 100%')}">${scheme === 'light' ? 'Light' : 'Dark'}: right-click here</div>
          ${photoItems}
        </div>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
