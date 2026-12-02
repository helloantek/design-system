import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsIcon } from '../slots/slots';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from './toggle-group';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=128-1073';

const meta = {
  title: 'Components/Toggle Group',
  decorators: [moduleMetadata({ imports: [DsToggleGroup, DsToggle, DsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Toggle Group** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsToggleGroup>\` with \`<button dsToggle value="…">\` items, the same markup and classes as the React Toggle Group. \`type\` (\`single\` · \`multiple\`), \`[(value)]\`, \`variant\`, \`size\`, \`spacing\` (2 · 1 · 0), \`orientation\`, \`disabled\`. One Tab stop; the arrow keys, Home and End move between the items.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const icon = (body: string) =>
  `<svg dsIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  bold: icon('<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />'),
  italic: icon('<path d="M19 4h-9M14 20H5M15 4 9 20" />'),
  underline: icon('<path d="M6 4v6a6 6 0 0 0 12 0V4M4 20h16" />'),
  alignLeft: icon('<path d="M15 12H3M17 18H3M21 6H3" />'),
  alignCenter: icon('<path d="M17 12H7M19 18H5M21 6H3" />'),
  alignRight: icon('<path d="M21 12H9M21 18H7M21 6H3" />'),
  grid: icon('<rect width="7" height="7" x="3" y="3" rx="1" /><rect width="7" height="7" x="14" y="3" rx="1" /><rect width="7" height="7" x="14" y="14" rx="1" /><rect width="7" height="7" x="3" y="14" rx="1" />'),
  list: icon('<path d="M3 12h.01M3 18h.01M3 6h.01M8 12h13M8 18h13M8 6h13" />'),
};

const muted = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground);';
const platforms = `<button dsToggle value="web">Web</button><button dsToggle value="ios">iOS</button><button dsToggle value="android">Android</button>`;
const ranges = `<button dsToggle value="week">Week</button><button dsToggle value="month">Month</button><button dsToggle value="year">Year</button>`;

type PlaygroundArgs = { type: 'single' | 'multiple'; variant: 'default' | 'outline'; spacing: 0 | 1 | 2; orientation: 'horizontal' | 'vertical'; size: 'sm' | 'default' | 'lg'; disabled: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { type: 'single', variant: 'outline', spacing: 2, orientation: 'horizontal', size: 'default', disabled: false },
  argTypes: {
    type: { control: 'inline-radio', options: ['single', 'multiple'] },
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'outline'] },
    spacing: { name: 'Spacing', control: 'inline-radio', options: [2, 1, 0] },
    orientation: { name: 'Orientation', control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { control: 'inline-radio', options: ['sm', 'default', 'lg'] },
  },
  render: (args) => ({
    props: { ...args, ios: ['ios'] },
    template: `@if (type === 'single') {
      <div dsToggleGroup type="single" value="ios" aria-label="Platform" [variant]="variant" [spacing]="spacing" [orientation]="orientation" [size]="size" [disabled]="disabled">${platforms}</div>
    } @else {
      <div dsToggleGroup type="multiple" [value]="ios" aria-label="Platforms" [variant]="variant" [spacing]="spacing" [orientation]="orientation" [size]="size" [disabled]="disabled">${platforms}</div>
    }`,
  }),
};

/** Figma demo "Toggle Group": text formatting (multiple) and alignment (single), icon only. */
export const Formatting: StoryObj = {
  render: () => ({
    props: { bold: ['bold'] },
    template: `<div style="display: flex; gap: 16px; flex-wrap: wrap;">
      <div dsToggleGroup type="multiple" variant="outline" aria-label="Text formatting" [value]="bold">
        <button dsToggle value="bold" aria-label="Bold">${icons.bold}</button>
        <button dsToggle value="italic" aria-label="Italic">${icons.italic}</button>
        <button dsToggle value="underline" aria-label="Underline">${icons.underline}</button>
      </div>
      <div dsToggleGroup type="single" variant="outline" aria-label="Alignment" value="left">
        <button dsToggle value="left" aria-label="Align left">${icons.alignLeft}</button>
        <button dsToggle value="center" aria-label="Align center">${icons.alignCenter}</button>
        <button dsToggle value="right" aria-label="Align right">${icons.alignRight}</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "Variants": Default and Outline. */
export const Variants: StoryObj = {
  render: () => ({
    props: { variants: ['default', 'outline'] },
    template: `<div style="display: grid; gap: 12px; justify-items: start;">
      @for (variant of variants; track variant) {
        <div dsToggleGroup type="single" [variant]="variant" value="ios" [attr.aria-label]="'Platform (' + variant + ')'">
          <button dsToggle value="web">Web</button>
          <button dsToggle value="ios">iOS</button>
          <button dsToggle value="android">Android</button>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Sizes": sm, default and lg, with labels and icons. */
export const Sizes: StoryObj = {
  render: () => ({
    props: { sizes: ['sm', 'default', 'lg'] },
    template: `<div style="display: grid; gap: 12px; justify-items: start;">
      @for (size of sizes; track size) {
        <div style="display: flex; gap: 12px; align-items: center;">
          <div dsToggleGroup type="single" variant="outline" [size]="size" value="week" [attr.aria-label]="'Range (' + size + ')'">${ranges}</div>
          <div dsToggleGroup type="single" variant="outline" [size]="size" value="grid" [attr.aria-label]="'View (' + size + ')'">
            <button dsToggle value="grid" aria-label="Grid">${icons.grid}</button>
            <button dsToggle value="list" aria-label="List">${icons.list}</button>
          </div>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Spacing": 2 (8 px), 1 (4 px) and 0 (joined). */
export const Spacing: StoryObj = {
  render: () => ({
    props: { spacings: [2, 1, 0] },
    template: `<div style="display: grid; gap: 12px; justify-items: start;">
      @for (spacing of spacings; track spacing) {
        <div style="display: flex; gap: 12px; align-items: center;">
          <span style="${muted} width: 72px;">Spacing {{ spacing }}</span>
          <div dsToggleGroup type="single" variant="outline" [spacing]="spacing" value="month" [attr.aria-label]="'Range, spacing ' + spacing">${ranges}</div>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Disabled": the whole group, or one item. */
export const Disabled: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 12px; justify-items: start;">
      <div dsToggleGroup type="single" variant="outline" disabled value="css" aria-label="Format">
        <button dsToggle value="css">CSS</button>
        <button dsToggle value="json">JSON</button>
        <button dsToggle value="swift">Swift</button>
      </div>
      <div dsToggleGroup type="single" variant="outline" value="ios" aria-label="Target">
        <button dsToggle value="web">Web</button>
        <button dsToggle value="ios">iOS</button>
        <button dsToggle value="android">Android</button>
        <button dsToggle value="linux" disabled>Linux</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "Orientation": a joined vertical group. */
export const Orientation: StoryObj = {
  render: () => ({
    template: `<div dsToggleGroup type="single" variant="outline" [spacing]="0" orientation="vertical" value="tablet" aria-label="Device" style="width: 160px;">
      <button dsToggle value="mobile">Mobile</button>
      <button dsToggle value="tablet">Tablet</button>
      <button dsToggle value="desktop">Desktop</button>
    </div>`,
  }),
};

const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** Figma demo "Custom": font weights shown in their weight, and days of the week as a multiple choice. */
export const Custom: StoryObj = {
  render: () => {
    const weight = signal<string | string[]>('500');
    const picked = signal<string | string[]>(['Mo', 'We', 'Fr']);
    return {
      props: {
        weight,
        picked,
        days,
        weights: [
          ['400', 'Normal'],
          ['500', 'Medium'],
          ['700', 'Bold'],
        ],
        repeats: computed(() => {
          const list = picked() as string[];
          return list.length ? days.filter((d) => list.includes(d)).join(', ') : 'no days';
        }),
      },
      template: `<div style="display: grid; gap: 16px; justify-items: start;">
        <div dsToggleGroup type="single" variant="outline" [allowEmpty]="false" [(value)]="weight" aria-label="Font weight">
          @for (w of weights; track w[0]) {
            <button dsToggle [value]="w[0]"><span aria-hidden="true" [attr.style]="'font-weight: ' + w[0] + ';'">Aa</span>{{ ' ' }}<span style="color: var(--ds-muted-foreground); font-weight: 400;">{{ w[1] }}</span></button>
          }
        </div>
        <div dsToggleGroup type="multiple" variant="outline" [spacing]="1" [(value)]="picked" aria-label="Repeat on">
          @for (d of days; track d) { <button dsToggle [value]="d">{{ d }}</button> }
        </div>
        <span style="${muted}">Repeats on {{ repeats() }}</span>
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 12px; justify-items: start;">
          <div dsToggleGroup type="single" value="ios" [attr.aria-label]="'Platform ' + scheme">${platforms}</div>
          <div dsToggleGroup type="single" variant="outline" [spacing]="0" value="month" [attr.aria-label]="'Range ' + scheme">${ranges}</div>
        </div>
      }
    </div>`,
  }),
};
