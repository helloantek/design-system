import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { aspectRatioPhoto } from '../fixtures';
import { DsAspectRatio, type AspectRatioPreset } from './aspect-ratio';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=336-14955';

const meta = {
  title: 'Components/Aspect Ratio',
  decorators: [moduleMetadata({ imports: [DsAspectRatio] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Aspect Ratio** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsAspectRatio>\` with \`ratio\` (\`1:1\` · \`4:3\` · \`3:2\` · \`16:9\` · \`21:9\` · \`2:3\` · \`3:4\` · \`9:16\`, or any number) and \`rounded\` (the demos' 12 px corners). The box takes its container's width and keeps the ratio; a picture, video or iframe inside fills it, cropped from the middle. Give pictures their own \`alt\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const presets: AspectRatioPreset[] = ['1:1', '4:3', '3:2', '16:9', '21:9', '2:3', '3:4', '9:16'];
// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const caption = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground); letter-spacing: -0.005em;';

type PlaygroundArgs = { ratio: AspectRatioPreset; rounded: boolean; width: number };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { ratio: '16:9', rounded: true, width: 320 },
  argTypes: {
    ratio: { name: 'ratio', control: 'select', options: presets },
    rounded: { name: 'Rounded' },
    width: { name: 'Width (px)', control: { type: 'range', min: 80, max: 480, step: 8 } },
  },
  render: (args) => ({
    props: { ...args, photo: aspectRatioPhoto },
    template: `<div [attr.style]="'width: min(' + width + 'px, -32px + 100vw);'">
      <div dsAspectRatio [ratio]="ratio" [rounded]="rounded"><img [src]="photo" alt="Sample photo" /></div>
    </div>`,
  }),
};

/** Figma ratio: every preset, 120 px wide, as in the component set. */
export const Ratios: StoryObj = {
  render: () => ({
    props: { presets, photo: aspectRatioPhoto },
    template: `<div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start;">
      @for (ratio of presets; track ratio) {
        <figure style="display: grid; gap: 8px; width: 120px; margin: 0px;">
          <div dsAspectRatio [ratio]="ratio"><img [src]="photo" alt="" /></div>
          <figcaption style="${caption}">{{ ratio }}</figcaption>
        </figure>
      }
    </div>`,
  }),
};

/** Figma demos: a 320 px box with rounded corners, here at 16:9. */
export const Demo: StoryObj = {
  render: () => ({
    props: { photo: aspectRatioPhoto },
    template: `<div style="width: 320px;">
      <div dsAspectRatio ratio="16:9" rounded><img [src]="photo" alt="Sample photo" /></div>
    </div>`,
  }),
};

/** Any content keeps the ratio: a placeholder while a video loads. */
export const Placeholder: StoryObj = {
  render: () => ({
    template: `<div style="width: 320px;">
      <div dsAspectRatio ratio="16:9" rounded style="display: grid; place-items: center; background: var(--ds-fill-2);">
        <span style="${caption}">Video loading…</span>
      </div>
    </div>`,
  }),
};

/** Light and Dark: the box itself draws nothing, so it looks the same in both. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], photo: aspectRatioPhoto },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px;">
          <div style="width: 240px;">
            <div dsAspectRatio ratio="4:3" rounded><img [src]="photo" alt="" /></div>
          </div>
        </div>
      }
    </div>`,
  }),
};
