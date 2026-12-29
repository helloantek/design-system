import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import type { DateRange } from '../calendar/calendar';
import { DsField } from '../field/field';
import { DsDatePicker } from './date-picker';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=340-2';

const meta = {
  title: 'Components/Date Picker',
  decorators: [moduleMetadata({ imports: [DsDatePicker, DsField, DsButton] })],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Date Picker** demos ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsDatePicker>\` with the same markup and \`ds-date-picker\` classes as the React DatePicker. An Outline Button (or, with \`input\`, an Input with a calendar button) opens a Calendar 4 px below. \`mode\` (\`single\` · \`range\`) with \`[(value)]\`, \`[(open)]\`, \`placeholder\`, \`format\`, \`showIcon\`, \`align\`, \`fullWidth\`, \`name\` (submits YYYY-MM-DD), and the Calendar's \`min\`, \`max\`, \`isDateDisabled\`, \`captionLayout\`, \`startMonth\` / \`endMonth\`, \`weekStartsOn\`, \`locale\`, \`numberOfMonths\`. Opening moves focus to the calendar's day; picking a date (or a range's second date), Escape or a click outside closes it, and Escape returns focus to the trigger. Inside a \`<div dsField>\` it takes the label, description and error.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const today = new Date(2026, 2, 17);
const BOX = 'width: 240px; min-height: 400px;';
const MUTED = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground); margin: 0px;';

export const Playground: StoryObj<{ mode: 'single' | 'range'; showIcon: boolean; input: boolean; disabled: boolean }> = {
  args: { mode: 'single', showIcon: false, input: false, disabled: false },
  argTypes: { mode: { control: 'inline-radio', options: ['single', 'range'] } },
  render: (args) => ({
    props: { ...args, today },
    template: `<div style="min-height: 400px;">
      @if (mode === 'range') {
        <div dsDatePicker mode="range" aria-label="Dates" [showIcon]="showIcon" [disabled]="disabled" [today]="today"></div>
      } @else {
        <div dsDatePicker aria-label="Date" [showIcon]="showIcon" [input]="input" [disabled]="disabled" [today]="today"></div>
      }
    </div>`,
  }),
};

/** Figma demo "Date Picker": a Field with an Outline Button trigger. */
export const Default: StoryObj = {
  render: () => ({
    props: { today, due: signal<Date | null>(new Date(2026, 2, 27)) },
    template: `<div style="${BOX}">
      <div dsField label="Review due" description="Jonas Lindqvist is notified on the morning of the due date.">
        <div dsDatePicker [(value)]="due" [today]="today" calendarWidth="240px"></div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Range picker": a range in two months, with a calendar icon on the trigger. */
export const RangePicker: StoryObj = {
  render: () => ({
    props: { today, range: signal<DateRange>({ from: new Date(2026, 2, 27), to: new Date(2026, 3, 14) }) },
    template: `<div style="min-height: 400px;">
      <div dsDatePicker mode="range" aria-label="Trip dates" showIcon [(value)]="range" [today]="today"></div>
    </div>`,
  }),
};

/** Figma demo "Date of birth": month and year dropdowns, a numeric format, no dates after today. */
export const DateOfBirth: StoryObj = {
  render: () => ({
    props: { today, value: new Date(1990, 8, 9), format: (d: Date) => d.toLocaleDateString('en-GB'), start: new Date(1900, 0, 1) },
    template: `<div style="${BOX}">
      <div dsField label="Date of birth">
        <div dsDatePicker showIcon [value]="value" [format]="format" captionLayout="dropdown" [startMonth]="start" [endMonth]="today" [max]="today" [today]="today" calendarWidth="240px"></div>
      </div>
    </div>`,
  }),
};

/** Figma demo "Input": type the date, or open the calendar from the button at the end. */
export const Input: StoryObj = {
  render: () => {
    const date = signal<Date | null>(new Date(2026, 8, 20));
    return {
      props: { today, date, shown: () => (date() ? date()!.toDateString() : 'none') },
      template: `<div style="${BOX} display: grid; gap: 12px; align-content: start;">
        <div dsField label="Subscription date" description="Type a date like September 20, 2026, or pick one.">
          <div dsDatePicker input [(value)]="date" [today]="today" calendarWidth="240px"></div>
        </div>
        <p style="${MUTED}" aria-live="polite">Value: {{ shown() }}</p>
      </div>`,
    };
  },
};

/** A typed date on the first or last allowed day counts, even when \`min\` and \`max\` carry a time of day (noon here). */
export const InputWithLimits: StoryObj = {
  render: () => ({
    props: { today, min: new Date(2026, 8, 1, 12), max: new Date(2026, 8, 30, 12) },
    template: `<div style="${BOX} display: grid; gap: 12px; align-content: start;">
      <div dsField label="Delivery date" description="Any day in September 2026.">
        <div dsDatePicker input [min]="min" [max]="max" [today]="today" calendarWidth="240px"></div>
      </div>
    </div>`,
  }),
};

/** Field error, disabled, and a placeholder before anything is picked. */
export const States: StoryObj = {
  render: () => ({
    props: { today, deadline: new Date(2026, 2, 2), locked: new Date(2026, 2, 27) },
    template: `<div style="width: 240px; display: grid; gap: 16px;">
      <div dsField label="Start date"><div dsDatePicker placeholder="Pick a start date" [today]="today"></div></div>
      <div dsField label="Deadline" error="Pick a date after the start date."><div dsDatePicker [value]="deadline" [today]="today"></div></div>
      <div dsField label="Locked" disabled><div dsDatePicker [value]="locked" [today]="today"></div></div>
    </div>`,
  }),
};

/** In a form: the date is submitted as YYYY-MM-DD (a range as two fields). */
export const InAForm: StoryObj = {
  render: () => {
    const sent = signal('');
    return {
      props: {
        today,
        sent,
        stay: { from: new Date(2026, 2, 20), to: new Date(2026, 2, 23) },
        submit: (event: SubmitEvent) => {
          event.preventDefault();
          sent.set(new URLSearchParams(new FormData(event.target as HTMLFormElement) as unknown as Record<string, string>).toString());
        },
      },
      template: `<form style="width: 280px; display: grid; gap: 12px; min-height: 420px; align-content: start;" (submit)="submit($event)">
        <div dsField label="Check-in and check-out">
          <div dsDatePicker mode="range" name="stay" [value]="stay" [today]="today"></div>
        </div>
        <button dsButton type="submit" style="justify-self: start;">Book</button>
        <output style="${MUTED}">{{ sent() }}</output>
      </form>`,
    };
  },
};

/** Light and Dark, driven only by tokens (pickers drawn open). */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { today, schemes: ['light', 'dark'], value: new Date(2026, 2, 27) },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; min-height: 420px;">
          <div style="width: 240px;">
            <div dsField [label]="'Review due (' + scheme + ')'">
              <div dsDatePicker [open]="true" [value]="value" [today]="today" calendarWidth="240px"></div>
            </div>
          </div>
        </div>
      }
    </div>`,
  }),
};
