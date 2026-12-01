import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { DsLeadingIcon } from '../slots/slots';
import { DsSpinner } from './spinner';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=259-3';

const meta = {
  title: 'Components/Spinner',
  decorators: [moduleMetadata({ imports: [DsSpinner, DsButton, DsLeadingIcon] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Spinner** ([open in Figma](${FIGMA_URL})) for Angular: \`<span dsSpinner>\` with the same markup and \`ds-spinner\` classes as the React Spinner. \`variant\` (\`default\` · \`gradient\`), \`size\` (\`sm\` 12 · \`default\` 16 · \`lg\` 20 · \`xl\` 24 px), \`label\` (\`role="status"\`, default "Loading") or \`decorative\` when the text next to it already says what is happening.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em;';
const muted = `${text} color: var(--ds-muted-foreground);`;
const strong = `${text} color: var(--ds-foreground);`;

type PlaygroundArgs = { variant: 'default' | 'gradient'; size: 'sm' | 'default' | 'lg' | 'xl'; label: string; decorative: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', size: 'default', label: 'Loading', decorative: false },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'gradient'] },
    size: { name: 'Size', control: 'inline-radio', options: ['sm', 'default', 'lg', 'xl'] },
    label: { name: 'Label', description: 'What screen readers hear' },
    decorative: { name: 'Decorative', description: 'Hidden from screen readers' },
  },
  render: (args) => ({
    props: args,
    template: `<span style="color: var(--ds-foreground);"><span dsSpinner [variant]="variant" [size]="size" [label]="label" [decorative]="decorative"></span></span>`,
  }),
};

/** Figma Variant × Size. */
export const VariantsAndSizes: StoryObj = {
  render: () => ({
    props: { variants: ['default', 'gradient'], sizes: ['sm', 'default', 'lg', 'xl'] },
    template: `<div style="display: grid; grid-template-columns: repeat(4, 48px); place-items: center; gap: 24px; color: var(--ds-foreground);">
      @for (variant of variants; track variant) {
        @for (size of sizes; track size) {
          <span dsSpinner [variant]="variant" [size]="size" [label]="'Loading (' + variant + ', ' + size + ')'"></span>
        }
      }
    </div>`,
  }),
};

/** Figma demo "Spinner": a payment in progress; the row's text says what is happening, so the spinner is decorative. */
export const InARow: StoryObj = {
  render: () => ({
    template: `<div role="status" style="display: flex; align-items: flex-start; gap: 14px; box-sizing: border-box; width: 384px; padding: 12px 14px; border-radius: 16px; background: var(--ds-fill-1);">
      <span style="display: flex; padding-top: 2px; color: var(--ds-foreground);"><span dsSpinner decorative></span></span>
      <div style="flex: 1 1 0%; display: grid; gap: 4px;">
        <span style="${strong} font-weight: 500;">Processing payment…</span>
        <span style="${muted}">Visa ending in 4242</span>
      </div>
      <span style="${strong} font-weight: 500; align-self: center;">$129.00</span>
    </div>`,
  }),
};

/** Figma demo "In buttons": a disabled button shows the spinner in its label colour while it works. */
export const InButtons: StoryObj = {
  render: () => ({
    template: `<div style="display: flex; gap: 12px;">
      <button dsButton disabled><span dsSpinner dsLeadingIcon decorative></span>Please wait</button>
      <button dsButton variant="outline" disabled><span dsSpinner dsLeadingIcon decorative></span>Saving…</button>
      <button dsButton variant="secondary" disabled><span dsSpinner dsLeadingIcon decorative></span>Uploading 3 photos</button>
    </div>`,
  }),
};

/** Figma demo "Empty state": a sync in progress, with a way out. */
export const EmptyState: StoryObj = {
  render: () => ({
    template: `<div role="status" style="display: grid; justify-items: center; gap: 16px; box-sizing: border-box; width: 384px; padding: 24px; text-align: center;">
      <span style="display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; background: var(--ds-fill-2); color: var(--ds-foreground);"><span dsSpinner decorative></span></span>
      <div style="display: grid; gap: 4px;">
        <span style="font-family: var(--ds-font-sans); font-size: 16px; line-height: 24px; letter-spacing: -0.005em; color: var(--ds-foreground); font-weight: 500;">Syncing your library</span>
        <span style="${muted}">This can take a minute. Keep listening while we bring your playlists up to date.</span>
      </div>
      <button dsButton variant="outline" size="sm">Cancel</button>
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
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); color: var(--ds-foreground); padding: 24px; display: flex; gap: 24px; align-items: center;">
          <span dsSpinner size="lg" [label]="'Loading (' + scheme + ')'"></span>
          <span dsSpinner variant="gradient" size="lg" [label]="'Loading (' + scheme + ', gradient)'"></span>
          <button dsButton disabled><span dsSpinner dsLeadingIcon decorative></span>Please wait</button>
        </div>
      }
    </div>`,
  }),
};
