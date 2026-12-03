import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { remix } from '../fixtures';
import { DsIcon } from '../slots/slots';
import { DsNavigationMenu, DsNavigationMenuItem, DsNavigationMenuLink, DsNavigationMenuList } from './navigation-menu';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=208-3';

const room = componentWrapperDecorator((story) => `<div style="min-height: 420px;">${story}</div>`);

const meta = {
  title: 'Components/Navigation Menu',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Navigation Menu**, **Navigation Menu Trigger**, **Navigation Menu Content** and **Navigation Menu Link** ([open in Figma](${FIGMA_URL})) for Angular: \`<nav dsNavigationMenu>\` renders the same markup and \`ds-navigation-menu\` classes as the React NavigationMenu, a nav landmark with a row of 32 px triggers and links. A trigger (\`<li dsNavigationMenuItem label>\`) is a button with \`aria-expanded\` that opens its panel 8 px below: on click, Enter, Space or Arrow Down (focus moves to the first link), or after resting the mouse on it; Escape, a click outside or focus leaving it closes the panel, and Arrow Left / Right move between the items. \`href\` makes it Figma Type=Link (\`active\` marks the current page). Panels hold a \`<ul dsNavigationMenuList>\` (a column, or \`columns\` for a grid) of \`<li><a dsNavigationMenuLink></a></li>\` (\`title\`, \`description\`, an icon marked \`dsIcon\`), or any content (\`flush\` drops the padding). The menu's \`[(value)]\` is the open item's \`value\`.`,
      },
    },
  },
  decorators: [moduleMetadata({ imports: [DsNavigationMenu, DsNavigationMenuItem, DsNavigationMenuList, DsNavigationMenuLink, DsIcon, DsBadge, DsButton] }), room],
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; margin: 0px;';
const textWith = (size: string, line: string, more = '') => `font-family: var(--ds-font-sans); font-size: ${size}; line-height: ${line}; letter-spacing: -0.005em; margin: 0px;${more}`;

type Entry = { title: string; description?: string; icon?: Parameters<typeof remix>[0] };
const product: Entry[] = [
  { title: 'Hosting', description: 'Deploy from Git', icon: 'server' },
  { title: 'Databases', description: 'Postgres and Redis', icon: 'database2' },
  { title: 'Edge Functions', description: 'Code at the edge', icon: 'flashlight' },
  { title: 'Analytics', description: 'Traffic and Web Vitals', icon: 'lineChart' },
];
const more: Entry[] = [
  { title: 'Storage', description: 'Files on a global CDN', icon: 'hardDrive2' },
  { title: 'Domains', description: 'DNS and automatic SSL', icon: 'global' },
];
const solutions: Entry[] = [
  { title: 'Startups', description: 'Ship the first version' },
  { title: 'Enterprise', description: 'SSO, audit logs, SLAs' },
  { title: 'Agencies', description: 'Client sites in one place' },
  { title: 'E-commerce', description: 'Storefronts that stay up' },
  { title: 'AI apps', description: 'Stream from the edge' },
  { title: 'Open source', description: 'Free for maintainers' },
];
const resources: Entry[] = [
  { title: 'Documentation', description: 'Guides and reference', icon: 'bookOpen' },
  { title: 'Changelog', description: 'What shipped this week', icon: 'history' },
  { title: 'Blog', description: 'Engineering stories', icon: 'newspaper' },
  { title: 'Community', description: 'Forum and Discord', icon: 'team' },
  { title: 'Status', description: 'Uptime and incidents', icon: 'pulse' },
  { title: 'Support', description: 'Talk to an engineer', icon: 'lifebuoy' },
];
const href = (title: string) => `#${title.toLowerCase().replace(/[^a-z]+/g, '-')}`;

const link = (e: Entry, { description = false, icon = false, top = false, active = false } = {}) =>
  `<li><a dsNavigationMenuLink href="${href(e.title)}" title="${e.title}"${description && e.description ? ` description="${e.description}"` : ''}${top ? ' iconPlacement="top"' : ''}${active ? ' active' : ''}>${icon && e.icon ? remix(e.icon, 'dsIcon') : ''}</a></li>`;
const list = (entries: Entry[], options: Parameters<typeof link>[1] = {}, attrs = '') => `<ul dsNavigationMenuList${attrs}>${entries.map((e) => link(e, options)).join('')}</ul>`;

export const Playground: StoryObj<{ open: boolean; columns: number; icons: boolean }> = {
  args: { open: true, columns: 1, icons: false },
  render: (args) => ({
    props: args,
    template: `<nav dsNavigationMenu [value]="open ? 'product' : null">
      <li dsNavigationMenuItem value="product" label="Product" [width]="columns > 1 ? '368px' : undefined">
        <ul dsNavigationMenuList [columns]="columns">
          ${product
            .map((p) => `<li><a dsNavigationMenuLink href="${href(p.title)}" title="${p.title}" [description]="columns > 1 ? '${p.description}' : undefined">@if (icons) {${remix(p.icon!, 'dsIcon')}}</a></li>`)
            .join('\n          ')}
        </ul>
      </li>
      <li dsNavigationMenuItem label="Solutions">${list(solutions)}</li>
      <li dsNavigationMenuItem href="#pricing" label="Pricing"></li>
      <li dsNavigationMenuItem href="#docs" label="Docs"></li>
    </nav>`,
  }),
};

/** Figma demo "Navigation Menu": three triggers and two links; Product is open. */
export const Default: StoryObj = {
  render: () => ({
    template: `<nav dsNavigationMenu value="product">
      <li dsNavigationMenuItem value="product" label="Product">${list(product)}</li>
      <li dsNavigationMenuItem label="Solutions">${list(solutions)}</li>
      <li dsNavigationMenuItem label="Resources">${list(resources)}</li>
      <li dsNavigationMenuItem href="#pricing" label="Pricing"></li>
      <li dsNavigationMenuItem href="#docs" label="Docs"></li>
    </nav>`,
  }),
};

/** Figma Navigation Menu Trigger: Type=Trigger and Type=Link; Active is the open trigger or the current page; Disabled. */
export const States: StoryObj = {
  render: () => ({
    template: `<nav dsNavigationMenu aria-label="States" value="open">
      <li dsNavigationMenuItem label="Default"><ul dsNavigationMenuList><li><a dsNavigationMenuLink href="#a" title="Link"></a></li></ul></li>
      <li dsNavigationMenuItem value="open" label="Active (open)">
        <ul dsNavigationMenuList><li><a dsNavigationMenuLink href="#b" title="Link"></a></li><li><a dsNavigationMenuLink href="#c" title="Current page" active></a></li></ul>
      </li>
      <li dsNavigationMenuItem label="Disabled" disabled></li>
      <li dsNavigationMenuItem href="#link" label="Link"></li>
      <li dsNavigationMenuItem href="#current" label="Current" active></li>
      <li dsNavigationMenuItem href="#off" label="Disabled link" disabled></li>
    </nav>`,
  }),
};

/** Figma demo "Grid": two columns of links with descriptions, 368 px. */
export const Grid: StoryObj = {
  render: () => ({
    template: `<nav dsNavigationMenu value="product">
      <li dsNavigationMenuItem value="product" label="Product" width="368px">${list(product, { description: true }, ' columns="2"')}</li>
      <li dsNavigationMenuItem label="Solutions" width="368px">${list(solutions, { description: true }, ' columns="2"')}</li>
    </nav>`,
  }),
};

/** Figma demo "With icons": icons above the text (Product) or before it (Resources). */
export const WithIcons: StoryObj = {
  render: () => ({
    template: `<nav dsNavigationMenu value="product">
      <li dsNavigationMenuItem value="product" label="Product" width="368px">${list(product, { description: true, icon: true, top: true }, ' columns="2"')}</li>
      <li dsNavigationMenuItem label="Resources" width="368px">${list(resources, { description: true, icon: true }, ' columns="2"')}</li>
    </nav>`,
  }),
};

/** Figma demo "Featured": a promoted card beside a grid of links, with a footer line. */
export const Featured: StoryObj = {
  render: () => ({
    template: `<nav dsNavigationMenu value="product">
      <li dsNavigationMenuItem value="product" label="Product" width="640px">
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <div style="flex: 1 1 200px; display: flex; flex-direction: column; justify-content: space-between; gap: 24px; padding: 16px; border-radius: var(--ds-radius-md); background: var(--ds-fill-2); min-height: 200px;">
            <span dsBadge border shape="pill" style="align-self: flex-start;">Beta</span>
            <div style="display: grid; gap: 12px;">
              <div style="display: grid; gap: 2px;">
                <p style="${textWith('16px', '24px', ' font-weight: 500;')}">Fluid compute</p>
                <p style="${textWith('12px', '16px', ' color: var(--ds-muted-foreground);')}">Compute that scales to zero</p>
              </div>
              <button dsButton size="sm" style="justify-self: start;">Get started</button>
            </div>
          </div>
          <div style="flex: 1.6 1 280px; display: grid; gap: 8px; align-content: space-between;">
            ${list([...product, ...more], { description: true, icon: true }, ' columns="2"')}
            <div style="margin: 0px 8px; padding: 16px 0px 12px; border-top: 1px solid var(--ds-border); display: flex; align-items: center; justify-content: space-between; gap: 8px;">
              <p style="${text} font-weight: 500;">Looking for the API docs?</p>
              <button dsButton variant="ghost" size="sm">Open docs</button>
            </div>
          </div>
        </div>
      </li>
    </nav>`,
  }),
};

const groups = [
  { label: 'Platform', links: [...product, ...more] },
  { label: 'Resources', links: resources.slice(0, 5) },
  {
    label: 'Company',
    links: [
      { title: 'About', description: 'Who builds the platform' },
      { title: 'Careers', description: 'Open roles across teams' },
      { title: 'Contact', description: 'Sales and press' },
    ],
  },
];

/** Figma demo "Groups": three labelled columns without panel padding; the last on the fill-1 tint. */
export const Groups: StoryObj = {
  render: () => ({
    template: `<nav dsNavigationMenu value="explore">
      <li dsNavigationMenuItem value="explore" label="Explore" width="640px" flush>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));">
          ${groups
            .map(
              (g, i) => `<section aria-labelledby="group-${g.label}" style="padding: 20px; display: grid; gap: 8px; align-content: start;${i === groups.length - 1 ? ' background: var(--ds-fill-1);' : ''}">
            <h3 id="group-${g.label}" style="${textWith('12px', '16px', ' font-weight: 500; color: var(--ds-muted-foreground); padding-bottom: 4px;')}">${g.label}</h3>
            <hr style="margin: 4px 0px; border-top: 1px solid var(--ds-border); border-right: 0px; border-bottom: 0px; border-left: 0px; border-image: none;" />
            ${list(g.links, { description: true }, ' style="margin: 0px -8px;"')}
          </section>`,
            )
            .join('')}
        </div>
      </li>
    </nav>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      ${(['light', 'dark'] as const)
        .map(
          (scheme) => `<div data-ds-brand="theme-1" data-ds-scheme="${scheme}" style="background: var(--ds-background); padding: 24px; min-height: 300px;">
        <nav dsNavigationMenu aria-label="Main (${scheme})" value="product">
          <li dsNavigationMenuItem value="product" label="Product"><ul dsNavigationMenuList>${product
            .slice(0, 3)
            .map((p) => link(p, { description: true, icon: true, active: p.title === 'Hosting' }))
            .join('')}</ul></li>
          <li dsNavigationMenuItem href="#pricing" label="Pricing" active></li>
          <li dsNavigationMenuItem href="#docs" label="Docs"></li>
        </nav>
      </div>`,
        )
        .join('')}
    </div>`,
  }),
};
