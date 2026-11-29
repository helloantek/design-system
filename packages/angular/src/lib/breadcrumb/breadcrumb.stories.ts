import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsDropdownMenuItem } from '../dropdown-menu/dropdown-menu';
import { DsBreadcrumb, DsBreadcrumbEllipsis, DsBreadcrumbIcon, DsBreadcrumbItem, DsBreadcrumbMenu, type BreadcrumbSeparatorType } from './breadcrumb';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=259-2';

const meta = {
  title: 'Components/Breadcrumb',
  decorators: [moduleMetadata({ imports: [DsBreadcrumb, DsBreadcrumbItem, DsBreadcrumbEllipsis, DsBreadcrumbIcon, DsBreadcrumbMenu, DsDropdownMenuItem] })],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Breadcrumb**, **Breadcrumb Item**, **Breadcrumb Separator** and **Breadcrumb Ellipsis** ([open in Figma](${FIGMA_URL})) for Angular: \`<nav dsBreadcrumb>\` (\`separator\`: \`chevron\` · \`slash\` · \`dot\`, drawn between the items) holding \`<li dsBreadcrumbItem>\` with \`href\` (type=link), \`current\` (type=active) or menu items in \`<ng-container dsBreadcrumbMenu>\` (type=dropdown, named with \`menuLabel\`); an icon marked \`dsBreadcrumbIcon\` goes before the label. \`<li dsBreadcrumbEllipsis>\` holds menu items for the steps left out. It is a \`nav\` landmark with an ordered list; separators are hidden from assistive technology and the current page has \`aria-current="page"\`. Your router's link goes in as \`<a routerLink dsBreadcrumbLink>\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const icon = (body: string) =>
  `<svg dsBreadcrumbIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.73" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const house = icon('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />');
const folder = icon('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />');
const trail = `<li dsBreadcrumbItem href="#home">Home</li>
  <li dsBreadcrumbItem href="#projects">Projects</li>
  <li dsBreadcrumbItem current>Onboarding flow</li>`;
const sections = `<ng-container dsBreadcrumbMenu><div dsDropdownMenuItem>Projects</div><div dsDropdownMenuItem>Archive</div><div dsDropdownMenuItem>Shared with me</div></ng-container>`;

export const Playground: StoryObj<{ separator: BreadcrumbSeparatorType; icons: boolean; collapsed: boolean; dropdown: boolean }> = {
  args: { separator: 'chevron', icons: false, collapsed: false, dropdown: false },
  argTypes: { separator: { control: 'inline-radio', options: ['chevron', 'slash', 'dot'] } },
  render: (args) => ({
    props: args,
    template: `<div style="min-height: 160px;">
      <nav dsBreadcrumb [separator]="separator">
        <li dsBreadcrumbItem href="#home">@if (icons) { ${house} }Home</li>
        @if (collapsed) {
          <li dsBreadcrumbEllipsis><div dsDropdownMenuItem>Documents</div><div dsDropdownMenuItem>Themes</div></li>
        }
        @if (dropdown) {
          <li dsBreadcrumbItem>@if (icons) { ${folder} }Projects${sections}</li>
        } @else {
          <li dsBreadcrumbItem href="#projects">@if (icons) { ${folder} }Projects</li>
        }
        <li dsBreadcrumbItem current>Onboarding flow</li>
      </nav>
    </div>`,
  }),
};

/** Figma demo "Breadcrumb". */
export const Default: StoryObj = {
  render: () => ({ template: `<nav dsBreadcrumb>${trail}</nav>` }),
};

/** Figma demo "Collapsed": the Ellipsis opens a menu of the steps left out. */
export const Collapsed: StoryObj = {
  render: () => ({
    template: `<div style="min-height: 180px;">
      <nav dsBreadcrumb>
        <li dsBreadcrumbItem href="#home">Home</li>
        <li dsBreadcrumbEllipsis>
          <div dsDropdownMenuItem>Documents</div>
          <div dsDropdownMenuItem>Themes</div>
          <div dsDropdownMenuItem>Repositories</div>
        </li>
        <li dsBreadcrumbItem href="#projects">Projects</li>
        <li dsBreadcrumbItem current>Onboarding flow</li>
      </nav>
    </div>`,
  }),
};

/** Figma demo "Dropdown": Breadcrumb Item type=dropdown opens the step's siblings. */
export const Dropdown: StoryObj = {
  render: () => ({
    template: `<div style="min-height: 180px;">
      <nav dsBreadcrumb>
        <li dsBreadcrumbItem href="#home">Home</li>
        <li dsBreadcrumbItem menuLabel="Switch section">Projects${sections}</li>
        <li dsBreadcrumbItem current>Onboarding flow</li>
      </nav>
    </div>`,
  }),
};

/** Figma demo "Separators": Breadcrumb Separator Type=Chevron, Slash and Dot. */
export const Separators: StoryObj = {
  render: () => ({
    props: { separators: ['chevron', 'slash', 'dot'] },
    template: `<div style="display: grid; gap: 24px;">
      @for (separator of separators; track separator) {
        <nav dsBreadcrumb [separator]="separator" [aria-label]="'Breadcrumb (' + separator + ')'">${trail}</nav>
      }
    </div>`,
  }),
};

/** Figma Breadcrumb Item Icon: an icon before the label. */
export const WithIcons: StoryObj = {
  render: () => ({
    template: `<nav dsBreadcrumb>
      <li dsBreadcrumbItem href="#home">${house}Home</li>
      <li dsBreadcrumbItem href="#projects">${folder}Projects</li>
      <li dsBreadcrumbItem current>Onboarding flow</li>
    </nav>`,
  }),
};

/** Long trails wrap onto the next line instead of overflowing. */
export const LongTrail: StoryObj = {
  render: () => ({
    template: `<div style="width: 280px;">
      <nav dsBreadcrumb>
        <li dsBreadcrumbItem href="#home">Home</li>
        <li dsBreadcrumbItem href="#workspace">Orbit workspace</li>
        <li dsBreadcrumbItem href="#projects">Projects</li>
        <li dsBreadcrumbItem href="#q3">Q3 launch</li>
        <li dsBreadcrumbItem current>Onboarding flow</li>
      </nav>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], separators: ['chevron', 'slash', 'dot'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px;">
          @for (separator of separators; track separator) {
            <nav dsBreadcrumb [separator]="separator" [aria-label]="'Breadcrumb (' + separator + ', ' + scheme + ')'">
              <li dsBreadcrumbItem href="#home">${house}Home</li>
              <li dsBreadcrumbItem href="#projects">Projects</li>
              <li dsBreadcrumbItem current>Onboarding flow</li>
            </nav>
          }
        </div>
      }
    </div>`,
  }),
};
