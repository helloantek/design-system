import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsButton } from '../button/button';
import { DsToggle } from '../toggle/toggle';
import { DsToggleGroup } from '../toggle-group/toggle-group';
import { DsCalendar, DsCalendarAside, DsCalendarFooter, type CalendarCaptionLayout, type DateRange } from './calendar';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=263-9095';

const meta = {
  title: 'Components/Calendar',
  decorators: [moduleMetadata({ imports: [DsCalendar, DsCalendarFooter, DsCalendarAside, DsButton, DsToggleGroup, DsToggle] })],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Calendar**, **Calendar Navigation** and **Calendar Day** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsCalendar>\` with Figma Mode → \`mode\` (\`single\` · \`range\`) and \`[(selected)]\` (a \`Date\`, or \`{ from, to }\`), Type → \`variant\` (\`panel\` · \`flat\`), Calendar Navigation Variant → \`captionLayout\` (\`label\` · \`dropdown\` · \`dropdown-months\` · \`dropdown-years\`). \`[(month)]\` chooses the month, \`numberOfMonths\` and \`orientation\` show several, \`min\` / \`max\` / \`disabledDays\` block days (Day=disabled), \`weekStartsOn\` and \`locale\` follow the reader; content marked \`dsCalendarFooter\` and \`dsCalendarAside\` holds presets. The grid is one Tab stop: arrows move by a day or a week, Home / End to the week's ends, Page Up / Page Down by a month (Shift: a year), Enter or Space picks.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample: March 2026, today the 17th.
const today = new Date(2026, 2, 17);
const march = new Date(2026, 2, 1);
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground); margin: 0px;';
const fmt = (d?: Date) => (d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '…');
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

type PlaygroundArgs = { mode: 'single' | 'range'; variant: 'panel' | 'flat'; captionLayout: CalendarCaptionLayout; numberOfMonths: number; weekStartsOn: 0 | 1; showOutsideDays: boolean };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { mode: 'single', variant: 'panel', captionLayout: 'label', numberOfMonths: 1, weekStartsOn: 0, showOutsideDays: true },
  argTypes: {
    mode: { name: 'Mode', control: 'inline-radio', options: ['single', 'range'] },
    variant: { name: 'Type', control: 'inline-radio', options: ['panel', 'flat'] },
    captionLayout: { name: 'Navigation', control: 'select', options: ['label', 'dropdown', 'dropdown-months', 'dropdown-years'] },
    numberOfMonths: { control: { type: 'number', min: 1, max: 3 } },
    weekStartsOn: { control: 'inline-radio', options: [0, 1] },
  },
  render: (args) => ({
    props: { ...args, march, today, picked: new Date(2026, 2, 27) },
    template: `@if (mode === 'range') {
      <div dsCalendar mode="range" [month]="march" [today]="today" [variant]="variant" [captionLayout]="captionLayout" [numberOfMonths]="numberOfMonths" [weekStartsOn]="weekStartsOn" [showOutsideDays]="showOutsideDays"></div>
    } @else {
      <div dsCalendar [month]="march" [today]="today" [selected]="picked" [variant]="variant" [captionLayout]="captionLayout" [numberOfMonths]="numberOfMonths" [weekStartsOn]="weekStartsOn" [showOutsideDays]="showOutsideDays"></div>
    }`,
  }),
};

/** Figma demo "Calendar": one date. */
export const Single: StoryObj = {
  render: () => ({
    props: { date: signal<Date | DateRange | null>(new Date(2026, 2, 27)), march, today, fmt: (d: Date | DateRange | null) => fmt((d as Date | null) ?? undefined) },
    template: `<div style="display: grid; gap: 12px; justify-items: center;">
      <div dsCalendar [(selected)]="date" [month]="march" [today]="today"></div>
      <p style="${text}" aria-live="polite">Selected: {{ fmt(date()) }}</p>
    </div>`,
  }),
};

/** Figma demo "Month and year selector": Calendar Navigation Variant=dropdown. */
export const MonthAndYearSelector: StoryObj = {
  render: () => ({
    props: { march, today, picked: new Date(2026, 2, 27), start: new Date(2016, 0, 1), end: new Date(2030, 11, 1) },
    template: `<div dsCalendar captionLayout="dropdown" [month]="march" [today]="today" [selected]="picked" [startMonth]="start" [endMonth]="end"></div>`,
  }),
};

/** Calendar Navigation Variant=dropdown-months and dropdown-years. */
export const NavigationVariants: StoryObj = {
  render: () => ({
    props: { march, today, layouts: ['label', 'dropdown', 'dropdown-months', 'dropdown-years'] },
    template: `<div style="display: flex; gap: 24px; flex-wrap: wrap;">
      @for (layout of layouts; track layout) {
        <div dsCalendar [aria-label]="'Calendar (' + layout + ')'" [captionLayout]="layout" [month]="march" [today]="today"></div>
      }
    </div>`,
  }),
};

/** Figma demo "Presets": quick picks under the month. */
export const Presets: StoryObj = {
  render: () => {
    const date = signal<Date | DateRange | null>(new Date(2026, 2, 27));
    const month = signal<Date | null>(march);
    return {
      props: {
        date,
        month,
        today,
        presets: [
          ['Today', today],
          ['Tomorrow', addDays(today, 1)],
          ['In a week', addDays(today, 7)],
          ['In a month', new Date(2026, 3, 17)],
        ],
        pick: (d: Date) => {
          date.set(d);
          month.set(new Date(d.getFullYear(), d.getMonth(), 1));
        },
      },
      template: `<div dsCalendar [(selected)]="date" [(month)]="month" [today]="today">
        <div dsCalendarFooter style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
          @for (p of presets; track p[0]) {
            <button dsButton variant="outline" size="sm" (click)="pick($any(p[1]))">{{ p[0] }}</button>
          }
        </div>
      </div>`,
    };
  },
};

/** Figma demo "Range": two months side by side. */
export const Range: StoryObj = {
  render: () => {
    const range = signal<Date | DateRange | null>({ from: new Date(2026, 2, 27), to: new Date(2026, 3, 14) });
    return {
      props: { range, march, today, from: () => fmt((range() as DateRange).from), to: () => fmt((range() as DateRange).to) },
      template: `<div style="display: grid; gap: 12px; justify-items: center;">
        <div dsCalendar mode="range" [(selected)]="range" [numberOfMonths]="2" [month]="march" [today]="today"></div>
        <p style="${text}" aria-live="polite">{{ from() }} – {{ to() }}</p>
      </div>`,
    };
  },
};

/** Figma demo "Range vertical": two months stacked. */
export const RangeVertical: StoryObj = {
  render: () => ({
    props: { march, today, range: { from: new Date(2026, 2, 27), to: new Date(2026, 3, 14) } },
    template: `<div dsCalendar mode="range" orientation="vertical" [numberOfMonths]="2" [month]="march" [today]="today" [selected]="range"></div>`,
  }),
};

const rangePresets: Record<string, () => DateRange> = {
  today: () => ({ from: today, to: today }),
  week: () => ({ from: addDays(today, -6), to: today }),
  month: () => ({ from: new Date(2026, 1, 17), to: today }),
  year: () => ({ from: new Date(2025, 2, 17), to: today }),
};

/** Figma demo "Range with presets": a column of presets beside two months. */
export const RangeWithPresets: StoryObj = {
  render: () => {
    const preset = signal<string | string[]>('month');
    const range = signal<Date | DateRange | null>(rangePresets['month']());
    const month = signal<Date | null>(new Date(2026, 1, 1));
    return {
      props: {
        preset,
        range,
        month,
        today,
        picked: (r: Date | DateRange | null) => {
          range.set(r);
          preset.set('');
        },
        choose: (v: string | string[]) => {
          if (!v || Array.isArray(v)) return;
          const r = rangePresets[v]();
          preset.set(v);
          range.set(r);
          month.set(new Date(r.from!.getFullYear(), r.from!.getMonth(), 1));
        },
      },
      template: `<div dsCalendar mode="range" [numberOfMonths]="2" [selected]="range()" (selectedChange)="picked($event)" [(month)]="month" [today]="today">
        <div dsToggleGroup dsCalendarAside type="single" orientation="vertical" aria-label="Presets" [allowEmpty]="false" [value]="preset()" (valueChange)="choose($event)" style="width: 100%;">
          <button dsToggle value="today">Today</button>
          <button dsToggle value="week">Last week</button>
          <button dsToggle value="month">Last month</button>
          <button dsToggle value="year">Last year</button>
        </div>
      </div>`,
    };
  },
};

/** Figma Day=disabled: weekends and days before today cannot be picked. */
export const DisabledDays: StoryObj = {
  render: () => ({
    props: { march, today, weekend: (d: Date) => d.getDay() === 0 || d.getDay() === 6 },
    template: `<div dsCalendar [month]="march" [today]="today" [min]="today" [disabledDays]="weekend" aria-label="Delivery date"></div>`,
  }),
};

/** weekStartsOn={1} and another locale (Polish). */
export const Locale: StoryObj = {
  render: () => ({
    props: { march, today, picked: new Date(2026, 2, 27) },
    template: `<div dsCalendar locale="pl-PL" [weekStartsOn]="1" [month]="march" [today]="today" [selected]="picked" aria-label="Kalendarz"></div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], march, today, picked: new Date(2026, 2, 27), range: { from: new Date(2026, 2, 20), to: new Date(2026, 2, 27) } },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: flex; gap: 16px; flex-wrap: wrap;">
          <div dsCalendar [aria-label]="'Single (' + scheme + ')'" [month]="march" [today]="today" [selected]="picked"></div>
          <div dsCalendar [aria-label]="'Range (' + scheme + ')'" mode="range" variant="flat" [month]="march" [today]="today" [selected]="range"></div>
        </div>
      }
    </div>`,
  }),
};
