import type { Meta, StoryObj } from '@storybook/angular';
import { componentWrapperDecorator, moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsDropdownIcon, DsDropdownMenu, DsDropdownMenuItem, DsDropdownMenuSeparator, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { DsInput } from '../input/input';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsButtonGroup, DsButtonGroupText, type ButtonGroupOrientation } from './button-group';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=302-14707';

// Icons of the Figma demos (Sort UI 2.0 / Lucide, 24 px grid drawn at 16 px with a 1.25 px stroke).
const icon = (body: string) => (slot = '') =>
  `<svg ${slot} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  plus: icon('<path d="M5 12h14M12 5v14" />'),
  minus: icon('<path d="M5 12h14" />'),
  globe: icon('<circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />'),
  chevronDown: icon('<path d="m6 9 6 6 6-6" />'),
  search: icon('<circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />'),
  arrowRight: icon('<path d="M5 12h14M12 5l7 7-7 7" />'),
  at: icon('<circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />'),
  branch: icon('<circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M6 3v12M18 9a9 9 0 0 1-9 9" />'),
  download: icon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />'),
  copy: icon('<rect width="14" height="14" x="8" y="8" rx="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />'),
  trash: icon('<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />'),
};

const meta = {
  title: 'Components/Button Group',
  decorators: [moduleMetadata({ imports: [DsButtonGroup, DsButtonGroupText, DsButton, DsIcon, DsLeadingIcon, DsInput, DsDropdownMenu, DsDropdownMenuTrigger, DsDropdownMenuItem, DsDropdownMenuSeparator, DsDropdownIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 page **Button Group** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsButtonGroup>\` (\`orientation\`: \`horizontal\` · \`vertical\`) around its Start / Middle / End buttons (any \`dsButton\`; the group rounds only the outer corners and drops the shared stroke) and **Button Group Text** (\`<span dsButtonGroupText>\` with the label in a \`<span>\`, after an optional icon). A \`<ds-input>\` or a \`<ds-select>\` can join a group, and a group of groups spaces them 8 px apart. Name a group with \`aria-label\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

type PlaygroundArgs = { orientation: ButtonGroupOrientation; variant: 'outline' | 'default' | 'secondary' | 'ghost'; count: number; text: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { orientation: 'horizontal', variant: 'outline', count: 4, text: false },
  argTypes: {
    orientation: { name: 'Orientation', control: 'inline-radio', options: ['horizontal', 'vertical'] },
    variant: { name: 'Button Variant', control: 'inline-radio', options: ['outline', 'default', 'secondary', 'ghost'] },
    count: { name: 'Buttons', control: { type: 'range', min: 2, max: 6 } },
    text: { name: 'Button Group Text first' },
  },
  render: (args) => ({
    props: { ...args, range: (n: number) => Array.from({ length: n }, (_, i) => i) },
    template: `<div dsButtonGroup [orientation]="orientation" aria-label="Actions">
      @if (text) { <span dsButtonGroupText><span>Text</span></span> }
      @for (i of range(count); track i) { <button dsButton [variant]="variant">Button</button> }
    </div>`,
  }),
};

const caption = 'font-family: var(--ds-font-sans); font-size: 12px; color: var(--ds-muted-foreground);';

/** Figma "Button Group" (Orientation) and its Button set: Start, Middle, End in a row and in a column. */
export const Orientation: StoryObj = {
  render: () => ({
    props: { four: [0, 1, 2, 3] },
    template: `<div style="display: flex; gap: 48px; align-items: flex-start;">
      <div style="display: grid; gap: 8px;">
        <span style="${caption}">Horizontal</span>
        <div dsButtonGroup aria-label="Horizontal">@for (i of four; track i) { <button dsButton variant="outline">Button</button> }</div>
      </div>
      <div style="display: grid; gap: 8px;">
        <span style="${caption}">Vertical</span>
        <div dsButtonGroup orientation="vertical" aria-label="Vertical" style="width: 120px;">@for (i of four; track i) { <button dsButton variant="outline">Button</button> }</div>
      </div>
      <div style="display: grid; gap: 8px;">
        <span style="${caption}">Button Group Text</span>
        <div dsButtonGroup aria-label="With text">
          <span dsButtonGroupText><span>Text</span></span>
          <span dsButtonGroupText>${icons.globe()}<span>Icon</span></span>
        </div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Button Group": a group of groups, 8 px apart. */
export const Toolbar: StoryObj = {
  render: () => ({
    template: `<div dsButtonGroup aria-label="Toolbar">
      <button dsButton variant="outline" aria-label="Add">${icons.plus('dsIcon')}</button>
      <div dsButtonGroup aria-label="Review">
        <button dsButton variant="outline">Preview</button>
        <button dsButton variant="outline">Share</button>
      </div>
      <button dsButton>${icons.globe('dsLeadingIcon')}Deploy</button>
    </div>`,
  }),
};

/** Figma demo "Split button": Default, Outline and Secondary. */
export const SplitButton: StoryObj = {
  render: () => ({
    props: { variants: ['default', 'outline', 'secondary'] },
    template: `<div style="display: grid; gap: 16px; justify-items: center;">
      @for (variant of variants; track variant) {
        <div dsButtonGroup [attr.aria-label]="'Approve (' + variant + ')'">
          <button dsButton [variant]="variant">Approve</button>
          <button dsButton [variant]="variant" aria-label="More approve options">${icons.chevronDown('dsIcon')}</button>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Vertical". */
export const Vertical: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; justify-items: center;">
      <div dsButtonGroup orientation="vertical" aria-label="Create" style="width: 160px;">
        <button dsButton variant="outline">${icons.at('dsLeadingIcon')}Email invite</button>
        <button dsButton variant="outline">${icons.branch('dsLeadingIcon')}New branch</button>
        <button dsButton variant="outline">${icons.download('dsLeadingIcon')}Download CSV</button>
      </div>
      <div dsButtonGroup orientation="vertical" aria-label="Zoom">
        <button dsButton variant="outline" aria-label="Zoom in">${icons.plus('dsIcon')}</button>
        <button dsButton variant="outline" aria-label="Zoom out">${icons.minus('dsIcon')}</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "Nested": an Input between buttons, 8 px apart. */
export const Nested: StoryObj = {
  render: () => ({
    template: `<div dsButtonGroup aria-label="Message" style="width: 360px;">
      <button dsButton variant="outline" aria-label="Attach">${icons.plus('dsIcon')}</button>
      <div dsButtonGroup aria-label="Compose" style="flex: 1 1 0%;">
        <ds-input aria-label="Message" placeholder="Send a message" />
      </div>
      <button dsButton aria-label="Send">${icons.arrowRight('dsIcon')}</button>
    </div>`,
  }),
};

/** Figma demo "With input": an Input joined to an icon button; Button Group Text as a prefix. */
export const WithInput: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; width: 272px;">
      <div dsButtonGroup aria-label="Search">
        <ds-input aria-label="Search" placeholder="Search..." />
        <button dsButton variant="outline" aria-label="Search">${icons.search('dsIcon')}</button>
      </div>
      <div dsButtonGroup aria-label="Website">
        <span dsButtonGroupText><span>https://</span></span>
        <ds-input aria-label="Website" placeholder="example.com" />
      </div>
    </div>`,
  }),
};

/** Figma demo "With dropdown menu": the second button opens a Dropdown Menu. */
export const WithDropdownMenu: StoryObj = {
  decorators: [componentWrapperDecorator((story) => `<div style="min-height: 160px;">${story}</div>`)],
  render: () => ({
    template: `<div dsButtonGroup aria-label="Follow">
      <button dsButton variant="outline">Follow</button>
      <div dsDropdownMenu align="end">
        <button dsButton variant="outline" aria-label="More follow options" dsDropdownMenuTrigger>${icons.chevronDown('dsIcon')}</button>
        <div dsDropdownMenuItem>${icons.copy('dsDropdownIcon')}Copy link</div>
        <div dsDropdownMenuSeparator></div>
        <div dsDropdownMenuItem type="destructive">${icons.trash('dsDropdownIcon')}Delete conversation</div>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], variants: ['default', 'secondary'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; justify-items: start;">
          <div style="${caption}">{{ scheme === 'light' ? 'Light' : 'Dark' }}</div>
          <div dsButtonGroup [attr.aria-label]="'Review (' + scheme + ')'">
            <button dsButton variant="outline">Preview</button>
            <button dsButton variant="outline">Share</button>
            <button dsButton variant="outline">Export</button>
          </div>
          @for (variant of variants; track variant) {
            <div dsButtonGroup [attr.aria-label]="'Approve ' + variant + ' (' + scheme + ')'">
              <button dsButton [variant]="variant">Approve</button>
              <button dsButton [variant]="variant" aria-label="More">${icons.chevronDown('dsIcon')}</button>
            </div>
          }
          <div dsButtonGroup [attr.aria-label]="'Website (' + scheme + ')'" style="width: 272px;">
            <span dsButtonGroupText><span>https://</span></span>
            <ds-input aria-label="Website" placeholder="example.com" />
          </div>
        </div>
      }
    </div>`,
  }),
};
