import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsIcon } from '../slots/slots';
import { DsSeparator, type SeparatorOrientation } from './separator';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=236-2';

const meta = {
  title: 'Components/Separator',
  decorators: [moduleMetadata({ imports: [DsSeparator, DsButton, DsIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Separator** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsSeparator>\` with \`orientation\` (\`horizontal\` · \`vertical\`). A 1 px \`border\` line between groups of content. It is decorative by default (hidden from screen readers); \`[decorative]="false"\` gives it \`role="separator"\`. A vertical separator takes the height of its row; set \`height\` for a shorter line.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em;';
const muted = `${text} color: var(--ds-muted-foreground);`;
const strong = `${text} color: var(--ds-foreground);`;

// Icons of the Figma "Vertical" demo (Lucide, 16 px with a 1.25 px stroke).
const icon = (body: string) =>
  `<svg dsIcon viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.875" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const icons = {
  heart: icon('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />'),
  message: icon('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />'),
  bookmark: icon('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />'),
  share: icon('<circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />'),
};

type PlaygroundArgs = { orientation: SeparatorOrientation; decorative: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { orientation: 'horizontal', decorative: true },
  argTypes: {
    orientation: { name: 'Orientation', control: 'inline-radio', options: ['horizontal', 'vertical'] },
    decorative: { name: 'Decorative', description: 'Hidden from screen readers; off gives role="separator"' },
  },
  render: (args) => ({
    props: args,
    template: `@if (orientation === 'vertical') {
      <div style="display: flex; align-items: center; gap: 12px; height: 40px; ${muted}">
        <span>Left</span>
        <div dsSeparator orientation="vertical" [decorative]="decorative"></div>
        <span>Right</span>
      </div>
    } @else {
      <div style="display: grid; gap: 16px; width: 448px; ${muted}">
        <span>Above</span>
        <div dsSeparator [decorative]="decorative"></div>
        <span>Below</span>
      </div>
    }`,
  }),
};

/** Figma Orientation: Horizontal (448 px) and Vertical (40 px), as in the component set. */
export const Orientations: StoryObj = {
  render: () => ({
    template: `<div style="display: flex; align-items: center; gap: 40px;">
      <div dsSeparator style="width: 448px;"></div>
      <div dsSeparator orientation="vertical" style="height: 40px;"></div>
    </div>`,
  }),
};

/** Figma demo "Separator": a horizontal line under the intro, vertical ones between the stats. */
export const Profile: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; width: 320px;">
      <div style="display: grid; gap: 4px;">
        <span style="${strong} font-weight: 500;">Maya Chen</span>
        <span style="${muted}">Travel photographer based in Lisbon.</span>
      </div>
      <div dsSeparator></div>
      <!-- The stats fill the 320 px column within 5 px; they keep to one line while the web font loads. -->
      <div style="display: flex; gap: 16px; white-space: nowrap; ${strong}">
        <span>248 posts</span>
        <div dsSeparator orientation="vertical"></div>
        <span>12.4k followers</span>
        <div dsSeparator orientation="vertical"></div>
        <span>186 following</span>
      </div>
    </div>`,
  }),
};

/** Figma demo "Vertical": between metadata (the row's height) and between icon buttons (16 px). */
export const Vertical: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; justify-items: center;">
      <div style="display: flex; gap: 12px; ${muted}">
        <span>Sep 25, 2026</span>
        <div dsSeparator orientation="vertical"></div>
        <span>8 min read</span>
        <div dsSeparator orientation="vertical"></div>
        <span>Travel</span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <button dsButton variant="ghost" aria-label="Like">${icons.heart}</button>
        <button dsButton variant="ghost" aria-label="Comment">${icons.message}</button>
        <div dsSeparator orientation="vertical" style="height: 16px;"></div>
        <button dsButton variant="ghost" aria-label="Save">${icons.bookmark}</button>
        <button dsButton variant="ghost" aria-label="Share">${icons.share}</button>
      </div>
    </div>`,
  }),
};

/** Figma demo "In a list": lines between the rows of a receipt. */
export const InAList: StoryObj = {
  render: () => ({
    props: {
      rows: [
        ['Margherita pizza × 2', '$24.00'],
        ['Caesar salad', '$9.50'],
        ['Delivery', '$2.99'],
      ],
    },
    template: `<div style="display: grid; gap: 12px; width: 320px;">
      @for (row of rows; track row[0]) {
        <div style="display: contents;">
          <div style="display: flex; justify-content: space-between;">
            <span style="${muted}">{{ row[0] }}</span>
            <span style="${strong}">{{ row[1] }}</span>
          </div>
          <div dsSeparator></div>
        </div>
      }
      <div style="display: flex; justify-content: space-between; ${strong} font-weight: 600;">
        <span>Total</span>
        <span>$36.49</span>
      </div>
    </div>`,
  }),
};

/** Sections a screen reader should hear as separate: `[decorative]="false"` gives `role="separator"`. */
export const Semantic: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 16px; width: 320px; ${muted}">
      <p style="margin: 0px;">Shipping address: Rua Augusta 12, Lisbon.</p>
      <div dsSeparator [decorative]="false"></div>
      <p style="margin: 0px;">Billing address: same as shipping.</p>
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px; align-content: start;">
          <span style="${strong}">Maya Chen</span>
          <div dsSeparator></div>
          <div style="display: flex; gap: 16px; ${strong}">
            <span>248 posts</span>
            <div dsSeparator orientation="vertical"></div>
            <span>12.4k followers</span>
          </div>
        </div>
      }
    </div>`,
  }),
};
