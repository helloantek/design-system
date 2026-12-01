import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsCheckbox, DsCheckboxGroup } from '../checkbox/checkbox';
import { DsProgress, DsProgressCircle, type ProgressVariant } from './progress';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=245-2';

const meta = {
  title: 'Components/Progress',
  decorators: [moduleMetadata({ imports: [DsProgress, DsProgressCircle, DsCheckbox, DsCheckboxGroup] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Progress** and **Progress circle** ([open in Figma](${FIGMA_URL})) for Angular. \`<div dsProgress>\`: \`value\` of \`max\`, \`variant\` (\`default\` · \`dashed\` in steps), \`label\` and \`valueLabel\` (header), \`description\` (footer); without a value it is indeterminate. \`<div dsProgressCircle>\`: \`value\`, \`size\`, \`thickness\`, \`variant="destructive"\` and a \`label\` in the middle. Both are \`role="progressbar"\` with their value read as text.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const muted = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ds-muted-foreground); letter-spacing: -0.005em;';

type PlaygroundArgs = { variant: ProgressVariant; value: number; steps: number; label: string; description: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { variant: 'default', value: 54, steps: 10, label: 'Overall', description: '2.5GB of 5GB' },
  argTypes: {
    variant: { name: 'Variant', control: 'inline-radio', options: ['default', 'dashed'] },
    value: { name: 'Value (%)', control: { type: 'range', min: 0, max: 100 } },
    steps: { name: 'Steps (Dashed)', control: { type: 'range', min: 2, max: 20 }, description: 'Dashed draws one segment per step (max)' },
    label: { name: 'Label' },
    description: { name: 'Description' },
  },
  // Dashed counts steps: the value becomes that share of the steps (54 % of 10 → 5 of 10), as one segment per step.
  render: (args) => ({
    props: { ...args, round: Math.round },
    template: `<div style="width: min(448px, -32px + 100vw);">
      @if (variant === 'dashed') {
        <div dsProgress variant="dashed" [value]="round((value / 100) * steps)" [max]="steps" [label]="label || undefined" [aria-label]="label ? undefined : 'Progress'" [description]="description || undefined"></div>
      } @else {
        <div dsProgress [value]="value" [label]="label || undefined" [aria-label]="label ? undefined : 'Progress'" [description]="description || undefined"></div>
      }
    </div>`,
  }),
};

/** Figma demo "Progress": a percentage, a step count, a custom value and dashed steps. */
export const Demo: StoryObj = {
  render: () => ({
    template: `<div style="display: grid; gap: 24px; width: 320px;">
      <div dsProgress label="Copying" [value]="54" description="2.5GB of 5GB"></div>
      <div dsProgress label="Rendering" [value]="10" description="Frame 60/600"></div>
      <div dsProgress label="Storage" [value]="70" valueLabel="Used: 70GB of 100GB"></div>
      <div dsProgress variant="dashed" label="Steps" [value]="3" [max]="10" valueLabel="3/10 completed"></div>
    </div>`,
  }),
};

/** Figma demo "Controlled": the bar follows a checklist. */
export const Controlled: StoryObj = {
  render: () => {
    const tasks = ['Connect a custom domain', 'Turn on analytics', 'Schedule nightly backups', 'Invite two teammates', 'Add a billing address'];
    const done = signal(tasks.slice(0, 2));
    return {
      props: { tasks, done, toggle: (task: string, on: boolean) => done.update((list) => (on ? [...list, task] : list.filter((t) => t !== task))) },
      template: `<div style="display: grid; gap: 24px; width: 340px;">
        <div dsProgress label="Launch checklist" [value]="done().length" [max]="tasks.length" [valueLabel]="done().length + ' of ' + tasks.length + ' done'"></div>
        <fieldset dsCheckboxGroup label="Before you go live" caption="Five things worth doing on the day you ship.">
          @for (task of tasks; track task) {
            <ds-checkbox [label]="task" [checked]="done().includes(task)" (checkedChange)="toggle(task, $event)" />
          }
        </fieldset>
      </div>`,
    };
  },
};

/** Figma demo "Circle": 96 px rings (7.5 % thick) with the value inside; a warning in destructive. */
export const Circle: StoryObj = {
  render: () => ({
    props: {
      rings: [
        { name: 'Tailwind CSS', value: 75, variant: 'default' },
        { name: 'CSS', value: 96, variant: 'default' },
        { name: 'JavaScript', value: 25, variant: 'destructive' },
      ],
    },
    template: `<div style="display: flex; gap: 32px;">
      @for (ring of rings; track ring.name) {
        <div style="display: grid; justify-items: center; gap: 16px; width: 96px;">
          <div dsProgressCircle [value]="ring.value" size="96px" [thickness]="7.5" [variant]="ring.variant" [label]="ring.value + '%'" [attr.aria-label]="ring.name"></div>
          <span style="${muted}">{{ ring.name }}</span>
        </div>
      }
    </div>`,
  }),
};

/** Figma Progress circle Value=Empty and Filled (25 %), 72 px, and a small one. */
export const CircleValues: StoryObj = {
  render: () => ({
    template: `<div style="display: flex; gap: 24px; align-items: center;">
      <div dsProgressCircle [value]="0" aria-label="Not started"></div>
      <div dsProgressCircle [value]="25" aria-label="A quarter done"></div>
      <div dsProgressCircle [value]="60" size="24px" [thickness]="16" aria-label="Uploading"></div>
    </div>`,
  }),
};

/** Not in Figma: while the amount is unknown, a third of the bar slides across (with reduced motion, a still half-tint bar). */
export const Indeterminate: StoryObj = {
  render: () => ({
    template: `<div style="width: 320px;"><div dsProgress label="Preparing your export" description="This can take a minute."></div></div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 24px;">
          <div dsProgress label="Copying" [value]="54" description="2.5GB of 5GB"></div>
          <div dsProgress variant="dashed" label="Steps" [value]="3" [max]="10" valueLabel="3/10 completed"></div>
          <div style="display: flex; gap: 16px;">
            <div dsProgressCircle [value]="75" label="75%" [attr.aria-label]="'Score (' + scheme + ')'"></div>
            <div dsProgressCircle [value]="25" label="25%" variant="destructive" [attr.aria-label]="'Budget (' + scheme + ')'"></div>
          </div>
        </div>
      }
    </div>`,
  }),
};
