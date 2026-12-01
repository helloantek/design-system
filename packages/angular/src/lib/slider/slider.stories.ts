import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsCard, DsCardAction, DsCardContent, DsCardHeader } from '../card/card';
import { DsSlider, type SliderVariant } from './slider';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=245-3';

const meta = {
  title: 'Components/Slider',
  decorators: [moduleMetadata({ imports: [DsSlider, DsButton, DsCard, DsCardHeader, DsCardContent, DsCardAction] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Slider** and **Slider Thumb** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-slider>\` with a number \`[(value)]\` (and \`(valueCommit)\` when the pointer is released) between \`min\` and \`max\` in \`step\`s, or a range when the value is \`[from, to]\` (Figma Range=True; the thumbs cannot cross). Figma Orientation → \`orientation\` (vertical runs bottom to top), State=Disabled → \`disabled\`. \`label\` and \`valueText\` add the demos' label row; without a label, name the thumbs with \`aria-label\`. Each thumb is a \`role="slider"\` with its own Tab stop: arrow keys move by a step, Page Up / Page Down by ten, Home and End to the ends. \`variant\` adds the demos' looks: \`block\` (with step \`marks\` and a \`thumbDot\`) and \`scrubber\`. \`sliderStyle\` sets \`--slider-track\`, \`--slider-fill\` and \`--slider-thickness\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes them (React's style objects), so the markup matches ds-react's stories.
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-foreground);';
const muted = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground);';
const stage = 'width: 448px; max-width: 100%;';

type PlaygroundArgs = { variant: SliderVariant; marks: boolean; orientation: 'horizontal' | 'vertical'; range: boolean; disabled: boolean; min: number; max: number; step: number };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', marks: false, orientation: 'horizontal', range: false, disabled: false, min: 0, max: 100, step: 1 },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'block', 'scrubber'] },
    marks: { description: 'Step dots (block)' },
    orientation: { name: 'Orientation', control: 'inline-radio', options: ['horizontal', 'vertical'] },
    range: { name: 'Range' },
    disabled: { name: 'State: Disabled' },
  },
  render: (args) => {
    const single = signal(50);
    const pair = signal<[number, number]>([25, 75]);
    return {
      props: { ...args, single, pair },
      template: `<div [attr.style]="orientation === 'vertical' ? null : '${stage}'">
        @if (range) {
          <ds-slider label="Value" [valueText]="pair()[0] + ' – ' + pair()[1]" [(value)]="pair" [variant]="variant" [marks]="marks" [min]="min" [max]="max" [step]="step" [orientation]="orientation" [disabled]="disabled" />
        } @else {
          <ds-slider label="Value" [valueText]="'' + single()" [(value)]="single" [variant]="variant" [marks]="marks" [min]="min" [max]="max" [step]="step" [orientation]="orientation" [disabled]="disabled" />
        }
      </div>`,
    };
  },
};

/** Figma demo "Slider": a label and the value above the track. */
export const Default: StoryObj = {
  render: () => ({
    props: { ms: signal(80) },
    template: `<div style="${stage}"><ds-slider label="Stagger" [valueText]="ms() + ' ms'" [(value)]="ms" [min]="0" [max]="160" [step]="5" /></div>`,
  }),
};

/** Figma demo "Range": two thumbs that cannot cross. */
export const Range: StoryObj = {
  render: () => ({
    props: { delay: signal<[number, number]>([40, 120]), ms: (v: number) => `${v} ms` },
    template: `<div style="${stage}">
      <ds-slider label="Delay window" [valueText]="delay()[0] + ' – ' + delay()[1] + ' ms'" [(value)]="delay" [min]="0" [max]="160" [step]="5" [aria-label]="['Shortest delay', 'Longest delay']" [getAriaValueText]="ms" />
    </div>`,
  }),
};

const volumeIcon = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5ZM16 9a5 5 0 0 1 0 6M19.4 18.4a9 9 0 0 0 0-12.8" /></svg>`;

/** Figma demo "Inline": an icon, the slider and its value on one row. */
export const Inline: StoryObj = {
  render: () => ({
    props: { volume: signal(50), percent: (v: number) => `${v}%` },
    template: `<div style="${stage} ${muted} display: flex; align-items: center; gap: 8px;">
      ${volumeIcon}
      <ds-slider aria-label="Volume" [(value)]="volume" [getAriaValueText]="percent" />
      <span style="min-width: 36px; text-align: end; font-variant-numeric: tabular-nums;">{{ volume() }}%</span>
    </div>`,
  }),
};

const scale = [0.25, 0.5, 1, 2, 3, 4, 5];

/** Figma demo "Autoscaling range": a block range with a dot under every step, labelled under the track. */
export const AutoscalingRange: StoryObj = {
  render: () => {
    const at = signal<[number, number]>([0, 2]);
    const cu = (i: number) => `${scale[i]} CU (~${scale[i] * 4} GB RAM)`;
    return {
      props: { at, cu, scale, labels: scale.map((s, i) => ({ s, text: String(s).replace(/^0/, ''), left: `${(i / (scale.length - 1)) * 100}%` })) },
      template: `<div dsCard style="${stage}">
        <div dsCardContent style="display: grid; gap: 12px;">
          <ds-slider variant="block" [marks]="true" label="Configure the autoscaling range" [valueText]="scale[at()[0]] + ' – ' + scale[at()[1]] + ' CU'" [(value)]="at" [min]="0" [max]="scale.length - 1" [aria-label]="['Scale from', 'Scale up to']" [getAriaValueText]="cu" />
          <div aria-hidden="true" style="font-family: var(--ds-font-sans); font-size: 12px; line-height: 16px; color: var(--ds-muted-foreground); position: relative; height: 16px; margin: 0px 10px;">
            @for (l of labels; track l.s) {
              <span style="position: absolute;" [style.left]="l.left" [style.translate]="'-50% 0'">{{ l.text }}</span>
            }
          </div>
          <div style="${text} display: flex; justify-content: space-between;">
            <div><div style="${muted}">Scale from</div>{{ cu(at()[0]) }}</div>
            <div style="text-align: end;"><div style="${muted}">Scale up to</div>{{ cu(at()[1]) }}</div>
          </div>
        </div>
      </div>`,
    };
  },
};

const efforts = ['Low', 'Medium', 'High', 'Higher', 'Max', 'Extra'];

/** Figma demo "Claude Effort Slider": a block slider over named levels; the recommended one is marked with a bar. */
export const EffortSlider: StoryObj = {
  render: () => ({
    props: {
      level: signal(2),
      efforts,
      marks: efforts.map((_, i) => (i === 1 ? { value: i, emphasis: true } : i)),
      say: (i: number) => efforts[i] + (i === 1 ? ' (recommended)' : ''),
    },
    template: `<div dsCard style="width: 288px; max-width: 100%;">
      <div dsCardContent style="display: grid; gap: 8px;">
        <span id="effort-label" style="font-family: var(--ds-font-sans); font-size: 16px; line-height: 24px; color: var(--ds-foreground);"><span style="${muted}">Effort</span> {{ efforts[level()] }}</span>
        <div aria-hidden="true" style="${muted} display: flex; justify-content: space-between;"><span>Faster</span><span>Smarter</span></div>
        <ds-slider variant="block" aria-label="Effort" [(value)]="level" [min]="0" [max]="efforts.length - 1" [marks]="marks" [getAriaValueText]="say" />
      </div>
    </div>`,
  }),
};

// Figma's stops: the ends sit under the thumb's centre at min and max (2.5 % and 97.5 % of a 408 px track).
const hueTrack = 'linear-gradient(to right, #ff0000 2.5%, #ffff00 18.3%, #00ff00 34.2%, #00ffff 50%, #0000ff 65.8%, #ff00ff 81.7%, #ff0000 97.5%)';

/** Figma demo "Color picker": block thumbs with a colour dot over painted tracks (--slider-track, 16 px thick). */
export const ColorPicker: StoryObj = {
  render: () => {
    const hue = signal(130);
    const alpha = signal(70);
    const colour = computed(() => `hsl(${hue()} 100% 50%)`);
    const withAlpha = computed(() => `hsl(${hue()} 100% 50% / ${alpha()}%)`);
    const track = (paint: string) => `--slider-thickness: 16px; --slider-track: ${paint}; --slider-fill: transparent;`;
    return {
      props: {
        hue,
        alpha,
        colour,
        withAlpha,
        hueTrack: track(hueTrack),
        alphaTrack: computed(() => track(`linear-gradient(to right, transparent 2.5%, ${colour()} 97.5%), repeating-conic-gradient(var(--ds-fill-3) 0 25%, transparent 0 50%) 0 0 / 8px 8px`)),
        degrees: (v: number) => `${v} degrees`,
        percent: (v: number) => `${v}%`,
      },
      template: `<div dsCard style="${stage}">
        <div dsCardHeader title="Color">
          <span dsCardAction style="${muted} display: flex; gap: 8px; align-items: center;">{{ withAlpha() }}<span style="width: 12px; height: 12px; border-radius: 3px;" [style.background]="withAlpha()"></span></span>
        </div>
        <div dsCardContent style="display: grid; gap: 16px;">
          <ds-slider variant="block" [thumbDot]="colour()" aria-label="Hue" [(value)]="hue" [max]="360" [getAriaValueText]="degrees" [sliderStyle]="hueTrack" />
          <ds-slider variant="block" [thumbDot]="withAlpha()" aria-label="Opacity" [(value)]="alpha" [getAriaValueText]="percent" [sliderStyle]="alphaTrack()" />
        </div>
      </div>`,
    };
  },
};

/** Figma demo "Scrubber": the whole bar is the control, with the label and value inside. */
export const Scrubber: StoryObj = {
  render: () => ({
    props: { brightness: signal(50), percent: (v: number) => `${v}%` },
    template: `<div style="width: 288px; max-width: 100%;"><ds-slider variant="scrubber" label="Brightness" [valueText]="brightness() + '%'" [(value)]="brightness" [getAriaValueText]="percent" /></div>`,
  }),
};

/** Figma demo "Vertical": a single slider and a range, bottom to top. */
export const Vertical: StoryObj = {
  render: () => ({
    props: { cut: [40, 70] },
    template: `<div style="display: flex; gap: 32px;">
      <ds-slider orientation="vertical" aria-label="Bass" [value]="45" />
      <ds-slider orientation="vertical" [aria-label]="['Low cut', 'High cut']" [value]="cut" />
    </div>`,
  }),
};

/** Figma demo "Disabled". */
export const Disabled: StoryObj = {
  render: () => ({
    props: { window: [25, 75] },
    template: `<div style="${stage} display: grid; gap: 24px;">
      <ds-slider aria-label="Locked volume" [value]="50" disabled />
      <ds-slider label="Locked window" valueText="40 – 120 ms" [value]="window" disabled />
    </div>`,
  }),
};

/** A slider in a form submits its value (a range submits two fields with the same name). */
export const InAForm: StoryObj = {
  render: () => {
    const sent = signal('');
    return {
      props: {
        sent,
        budget: [200, 800],
        submit: (event: SubmitEvent) => {
          event.preventDefault();
          sent.set(new URLSearchParams(new FormData(event.target as HTMLFormElement) as unknown as Record<string, string>).toString());
        },
      },
      template: `<form style="${stage} display: grid; gap: 16px;" (submit)="submit($event)">
        <ds-slider label="Budget" name="budget" [value]="budget" [min]="0" [max]="1000" [step]="50" [aria-label]="['Minimum budget', 'Maximum budget']" />
        <button dsButton type="submit" style="justify-self: start;">Submit</button>
        <output style="${muted}">{{ sent() }}</output>
      </form>`,
    };
  },
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], pair: [25, 75], block: [1, 3] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 24px;">
          <ds-slider label="Stagger" valueText="80 ms" [value]="50" />
          <ds-slider [aria-label]="['From (' + scheme + ')', 'To (' + scheme + ')']" [value]="pair" />
          <ds-slider [aria-label]="'Disabled (' + scheme + ')'" [value]="50" disabled />
          <ds-slider variant="block" [marks]="true" [aria-label]="['Block from (' + scheme + ')', 'Block to (' + scheme + ')']" [value]="block" [max]="6" />
          <ds-slider variant="scrubber" [label]="'Brightness (' + scheme + ')'" valueText="50%" [value]="50" />
        </div>
      }
    </div>`,
  }),
};
