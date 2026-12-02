import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsToggle } from './toggle';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=126-1117';

const meta = {
  title: 'Components/Toggle',
  decorators: [moduleMetadata({ imports: [DsToggle, DsButton, DsIcon, DsLeadingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Toggle** ([open in Figma](${FIGMA_URL})) for Angular: \`<button dsToggle>\` with \`aria-pressed\` and the same markup and \`ds-toggle\` classes as the React Toggle. \`variant\` (\`default\` · \`outline\`), \`size\` (\`sm\` · \`default\` · \`lg\`), \`[(pressed)]\`; icons marked \`dsLeadingIcon\`, \`dsTrailingIcon\`, or \`dsIcon\` alone (then give it an \`aria-label\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const icon = (body: string) => (slot: string) =>
  `<svg ${slot} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  monitor: icon('<rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8M12 17v4" />'),
  phone: icon('<rect width="14" height="20" x="5" y="2" rx="2" /><path d="M12 18h.01" />'),
  ban: icon('<circle cx="12" cy="12" r="10" /><path d="m4.9 4.9 14.2 14.2" />'),
  loader: icon('<path d="M21 12a9 9 0 1 1-6.219-8.56" />'),
  bookmark: icon('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />'),
  bold: icon('<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />'),
};

const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-foreground);';
const muted = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground);';

type PlaygroundArgs = { variant: 'default' | 'outline'; size: 'sm' | 'default' | 'lg'; label: string; showLabel: boolean; leadingIcon: boolean; disabled: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', size: 'default', label: 'Toggle', showLabel: true, leadingIcon: false, disabled: false },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'outline'] },
    size: { name: 'Size', control: 'inline-radio', options: ['sm', 'default', 'lg'] },
    label: { name: 'Label' },
    showLabel: { name: 'Show Label' },
    leadingIcon: { name: 'Leading Icon' },
  },
  render: (args) => ({
    props: args,
    template: `@if (showLabel) {
      <button dsToggle [variant]="variant" [size]="size" [disabled]="disabled">@if (leadingIcon) { ${icons.bookmark('dsLeadingIcon')} }{{ label }}</button>
    } @else {
      <button dsToggle [variant]="variant" [size]="size" [disabled]="disabled" [attr.aria-label]="label || 'Toggle'">${icons.bookmark('dsIcon')}</button>
    }`,
  }),
};

/** Figma Variant × Pressed, and Disabled. */
export const States: StoryObj = {
  render: () => ({
    props: { variants: ['default', 'outline'] },
    template: `<div style="display: grid; grid-template-columns: repeat(3, max-content); gap: 12px; align-items: center;">
      @for (variant of variants; track variant) {
        <div style="display: contents;">
          <button dsToggle [variant]="variant">Off</button>
          <button dsToggle [variant]="variant" [pressed]="true">On</button>
          <button dsToggle [variant]="variant" disabled>Disabled</button>
        </div>
      }
    </div>`,
  }),
};

/** Figma demo "Toggle": a store preview with a view switch (icon only) and preview states with icons. */
export const ProductPage: StoryObj = {
  render: () => {
    const view = signal<'desktop' | 'mobile'>('desktop');
    const soldOut = signal(false);
    const loading = signal(false);
    return {
      props: {
        view,
        soldOut,
        loading,
        previewStyle: computed(() => `display: grid; place-items: center; gap: 8px; padding: 24px; border-radius: 12px; background: var(--ds-muted); width: ${view() === 'mobile' ? '220px' : 'auto'}; justify-self: center;`),
      },
      template: `<div style="display: grid; gap: 16px; width: min(420px, 100%);">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px;">
          <div>
            <div style="${text} font-weight: 500;">Product page</div>
            <div style="${muted}">Store preview · Autumn collection</div>
          </div>
          <div style="display: flex; gap: 4px;">
            <button dsToggle aria-label="Desktop preview" [pressed]="view() === 'desktop'" (pressedChange)="view.set('desktop')">${icons.monitor('dsIcon')}</button>
            <button dsToggle aria-label="Mobile preview" [pressed]="view() === 'mobile'" (pressedChange)="view.set('mobile')">${icons.phone('dsIcon')}</button>
          </div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button dsToggle [(pressed)]="soldOut">${icons.ban('dsLeadingIcon')}Sold out</button>
          <button dsToggle [(pressed)]="loading">${icons.loader('dsLeadingIcon')}Loading</button>
        </div>
        <div [attr.style]="previewStyle()">
          <button dsButton [disabled]="soldOut() || loading()">{{ loading() ? 'Adding…' : soldOut() ? 'Sold out' : 'Add to cart' }}</button>
          <span style="${muted}">Buy button · {{ soldOut() ? 'Sold out' : 'In stock' }}</span>
        </div>
      </div>`,
    };
  },
};

const tags = ['Art', 'Work', 'Drawings', 'Shopping', 'Tech', 'Creative Writing'];
const clusters = ['Eyeshadow', 'Soft Life', 'WorkMade', 'Spectrum', 'Connecting', 'Motion'];

/** Figma demo "Variants": tag filters as Default toggles and clusters as Outline toggles. */
export const Variants: StoryObj = {
  render: () => {
    const on = signal(new Set(['Art', 'Drawings', 'Shopping', 'Soft Life', 'WorkMade']));
    return {
      props: {
        on,
        rows: [
          { title: 'Filter by Tags', list: tags, variant: 'default' },
          { title: 'Clusters', list: clusters, variant: 'outline' },
        ],
        flip: (tag: string) => on.update((s) => new Set(s.has(tag) ? [...s].filter((t) => t !== tag) : [...s, tag])),
      },
      template: `<div style="display: grid; gap: 20px; max-width: 480px;">
        @for (row of rows; track row.title) {
          <div style="display: grid; gap: 8px;">
            <span style="${muted}">{{ row.title }}</span>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              @for (t of row.list; track t) {
                <button dsToggle [variant]="row.variant" [pressed]="on().has(t)" (pressedChange)="flip(t)">{{ t }}</button>
              }
            </div>
          </div>
        }
      </div>`,
    };
  },
};

/** Figma Size: sm, default and lg, with an icon-only toggle. */
export const Sizes: StoryObj = {
  render: () => ({
    props: {
      sizes: [
        ['sm', 'Small'],
        ['default', 'Default'],
        ['lg', 'Large'],
      ],
    },
    template: `<div style="display: grid; gap: 12px;">
      @for (s of sizes; track s[0]) {
        <div style="display: flex; gap: 8px; align-items: center;">
          <button dsToggle variant="outline" [size]="s[0]" [attr.aria-label]="'Bold, ' + s[1].toLowerCase()">${icons.bold('dsIcon')}</button>
          <button dsToggle variant="outline" [size]="s[0]">{{ s[1] }}</button>
        </div>
      }
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: flex; gap: 8px; flex-wrap: wrap;">
          <button dsToggle>Off</button>
          <button dsToggle [pressed]="true">On</button>
          <button dsToggle variant="outline">Off</button>
          <button dsToggle variant="outline" [pressed]="true">On</button>
          <button dsToggle aria-label="Bold" [pressed]="true">${icons.bold('dsIcon')}</button>
        </div>
      }
    </div>`,
  }),
};
