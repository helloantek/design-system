import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { riDownloadLineLead, riFilter3LineIcon, riMore2LineIcon } from '../internal/remix';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsTabs, DsTabsContent, DsTabsList, DsTabsTrigger } from '../tabs/tabs';
import { DsAreaChart, DsBarChart, DsChartLegend, DsChartSwatch, DsChartTooltip, DsLineChart, DsPieChart, DsRadialChart, type ChartRow, type ChartSwatchVariant } from './chart';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=3143-14350';

const meta = {
  title: 'Components/Chart',
  decorators: [
    moduleMetadata({
      imports: [DsAreaChart, DsBarChart, DsChartLegend, DsChartSwatch, DsChartTooltip, DsLineChart, DsPieChart, DsRadialChart, DsButton, DsIcon, DsLeadingIcon, DsTabs, DsTabsContent, DsTabsList, DsTabsTrigger],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Chart** page ([open in Figma](${FIGMA_URL})) for Angular, with the same markup and \`ds-chart\` classes as the React charts: \`<figure dsBarChart>\` (vertical or horizontal, default or capped, grouped or \`stacked\`, value \`labels\`), \`<figure dsLineChart>\` (\`monotone\`, \`linear\` or \`step\`, \`dots\`), \`<figure dsAreaChart>\`, \`<figure dsPieChart>\` (pie or donut) and \`<figure dsRadialChart>\` (rings, half ring, progress). Cartesian charts take \`[data]\` rows, the \`index\` field and \`[series]\` ({ key, label, color }); hovering, or focusing the plot and using the arrow keys, shows the values in a tooltip (\`[(activeIndex)]\`), and every chart carries its data as a table for screen readers. \`<ul dsChartLegend>\`, \`<div dsChartTooltip>\` and \`<span dsChartSwatch>\` also work on their own.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Inline styles as the browser writes React's style objects, so the markup matches ds-react's stories.
const TEXT = 'font-family: var(--ds-font-sans); letter-spacing: -0.005em; margin: 0px;';
const TITLE = `${TEXT} font-size: 16px; line-height: 24px; font-weight: 500; color: var(--ds-card-foreground);`;
const DESCRIPTION = `${TEXT} font-size: 14px; line-height: 20px; color: var(--ds-muted-foreground);`;
const FRAME = 'display: grid; gap: 32px; width: min(600px, -32px + 100vw);';
const chart = (n: number) => `var(--ds-chart-${n})`;

const header = (id: string, heading: string, sub: string, children = '') => `
  <div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
    <div style="display: grid; gap: 6px;">
      <h3 id="${id}" style="${TITLE}">${heading}</h3>
      <p style="${DESCRIPTION}">${sub}</p>
    </div>
    ${children}
  </div>`;

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const usd = (v: number) => `$${v.toLocaleString('en-US')}`;
const monthName = (_: ChartRow, i: number) => monthNames[i];
const rowName = (row: ChartRow) => String(row['name']);

// Bar heights of the Figma demo (px of 256) as dollars on an $11,000 scale.
const revenue: ChartRow[] = [72, 136, 84, 56, 113, 238, 97, 149, 29, 97, 26, 58].map((px, i) => ({ month: months[i], subscriptions: Math.round(((px / 256) * 11000) / 10) * 10, orders: Math.round((((256 - px) / 256) * 6000) / 10) * 10 }));

type PlaygroundArgs = { type: 'bar' | 'line' | 'area'; stacked: boolean; layout: 'vertical' | 'horizontal'; variant: 'default' | 'capped'; curve: 'monotone' | 'linear' | 'step'; dots: boolean; labels: boolean };
const sample: ChartRow[] = [
  { month: 'Jan', desktop: 100, mobile: 25 },
  { month: 'Feb', desktop: 200, mobile: 40 },
  { month: 'Mar', desktop: 120, mobile: 20 },
  { month: 'Apr', desktop: 305, mobile: 60 },
  { month: 'May', desktop: 40, mobile: 30 },
  { month: 'Jun', desktop: 90, mobile: 50 },
];
const desktop = [{ key: 'desktop', label: 'Desktop' }];
const both = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
];

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { type: 'bar', stacked: false, layout: 'vertical', variant: 'default', curve: 'monotone', dots: false, labels: false },
  argTypes: {
    type: { name: 'Chart', control: 'inline-radio', options: ['bar', 'line', 'area'] },
    stacked: { name: 'Two series, stacked (bar)', control: 'boolean' },
    layout: { name: 'Orientation (bar)', control: 'inline-radio', options: ['vertical', 'horizontal'] },
    variant: { name: 'Vaiant (bar)', control: 'inline-radio', options: ['default', 'capped'] },
    labels: { name: 'Labels (bar)', control: 'boolean' },
    curve: { name: 'Curve (line, area)', control: 'inline-radio', options: ['monotone', 'linear', 'step'] },
    dots: { name: 'Dots (line)', control: 'boolean' },
  },
  render: (args) => ({
    props: { ...args, sample, desktop, both },
    template: `<div style="width: min(480px, -32px + 100vw);">
      @if (type === 'bar') {
        <figure dsBarChart aria-label="Visitors" [data]="sample" index="month" [series]="stacked ? both : desktop" [stacked]="stacked" [layout]="layout" [variant]="variant" [labels]="labels" [height]="240"></figure>
      } @else {
        <figure dsLineChart aria-label="Visitors" [data]="sample" index="month" [series]="desktop" [curve]="curve" [dots]="dots" [area]="type === 'area'" [height]="240"></figure>
      }
    </div>`,
  }),
};

/** Figma demo "Chart" (Revenue): monthly bars under tabs and actions; July is highlighted with its tooltip, as in Figma. */
export const Revenue: StoryObj = {
  render: () => ({
    props: { revenue, usd, monthName, keys: ['subscriptions', 'orders'] },
    template: `<div dsTabs value="subscriptions" style="${FRAME}">
      <div style="display: grid; gap: 16px;">
        ${header('revenue-title', 'Revenue', 'Subscriptions and orders, January – December')}
        <div style="display: flex; justify-content: space-between; gap: 20px; flex-wrap: wrap;">
          <div dsTabsList aria-label="Revenue source">
            <button dsTabsTrigger value="subscriptions">Subscriptions</button>
            <button dsTabsTrigger value="orders">Orders</button>
          </div>
          <div style="display: flex; gap: 4px;">
            <button dsButton variant="outline">${riDownloadLineLead}Export</button>
            <button dsButton variant="secondary" aria-label="Filter">${riFilter3LineIcon}</button>
            <button dsButton variant="secondary" aria-label="More">${riMore2LineIcon}</button>
          </div>
        </div>
      </div>
      @for (key of keys; track key) {
        <div dsTabsContent [value]="key">
          <figure dsBarChart [aria-label]="'Revenue from ' + key" [data]="revenue" index="month" [series]="[{ key: key, label: key === 'subscriptions' ? 'Subscriptions' : 'Orders' }]" [max]="11000" [formatValue]="usd" [tooltipLabel]="monthName" [defaultActiveIndex]="key === 'subscriptions' ? 6 : null"></figure>
        </div>
      }
    </div>`,
  }),
};

const listening: ChartRow[] = [
  { day: 'Mo', name: 'Monday', music: 20, podcasts: 29, audiobooks: 20, other: 36 },
  { day: 'Tu', name: 'Tuesday', music: 105, podcasts: 35, audiobooks: 18, other: 10 },
  { day: 'We', name: 'Wednesday', music: 120, podcasts: 60, audiobooks: 30, other: 20 },
  { day: 'Th', name: 'Thursday', music: 60, podcasts: 25, audiobooks: 20, other: 26 },
  { day: 'Fr', name: 'Friday', music: 46, podcasts: 20, audiobooks: 10, other: 14 },
  { day: 'Sa', name: 'Saturday', music: 40, podcasts: 60, audiobooks: 40, other: 4 },
  { day: 'Su', name: 'Sunday', music: 120, podcasts: 36, audiobooks: 40, other: 18 },
];
const listeningSeries = [
  { key: 'music', label: 'Music', color: chart(7) },
  { key: 'podcasts', label: 'Podcasts', color: chart(3) },
  { key: 'audiobooks', label: 'Audiobooks', color: chart(5) },
  { key: 'other', label: 'Other', color: chart(6) },
];
const hm = (minutes: number) => `${Math.floor(minutes / 60)}h ${Math.round(minutes % 60)}min`;
const total = (key: string) => listening.reduce((sum, row) => sum + Number(row[key]), 0);

/** Figma demo "Chart" (listening time): a week of stacked bars with an average line, a right-hand axis and a totals card. */
export const ListeningTime: StoryObj = {
  render: () => ({
    props: {
      listening,
      listeningSeries,
      hm,
      rowName,
      references: [{ value: 155, label: 'avg.' }],
      yAxis: { side: 'end', ticks: [0, 240], format: (v: number) => (v ? `${v / 60}h` : '0') },
      totals: listeningSeries.map((s) => ({ label: s.label, color: s.color, value: hm(total(s.key)) })),
    },
    template: `<div style="${FRAME}">
      <div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
        <div style="display: grid; gap: 6px;">
          <p style="${DESCRIPTION}">13–19 Oct average</p>
          <p id="listening-title" style="${TEXT} font-size: 30px; line-height: 36px; font-weight: 600; color: var(--ds-card-foreground);">2h 35min</p>
        </div>
        <p style="${DESCRIPTION} display: flex; gap: 12px;"><span style="font-weight: 500; color: var(--ds-card-foreground);">Total listening time</span>18h 2min</p>
      </div>
      <div style="display: grid; gap: 16px;">
        <figure dsBarChart aria-label="Listening time per day, 13–19 October" [data]="listening" index="day" [series]="listeningSeries" stacked [max]="240" [height]="246" [references]="references" [yAxis]="yAxis" [formatValue]="hm" [tooltipLabel]="rowName"></figure>
        <ul dsChartLegend variant="totals" aria-label="Total per kind" [items]="totals"></ul>
      </div>
    </div>`,
  }),
};

const orders: ChartRow[] = [
  [13, 34],
  [57, 155],
  [30, 110],
  [45, 130],
  [20, 95],
  [25, 70],
  [35, 120],
  [65, 135],
  [30, 200],
  [18, 80],
  [15, 30],
  [10, 25],
].map(([pickup, delivery], i) => ({ month: months[i], pickup, delivery }));

/** Figma demo "Chart" (Orders): two series side by side in each month, with the legend in the header. */
export const Orders: StoryObj = {
  render: () => ({
    props: {
      orders,
      monthName,
      legend: [
        { label: 'Delivery', color: chart(7) },
        { label: 'Pickup', color: chart(3) },
      ],
      series: [
        { key: 'pickup', label: 'Pickup', color: chart(3) },
        { key: 'delivery', label: 'Delivery', color: chart(7) },
      ],
    },
    template: `<div style="${FRAME}">
      ${header('orders-title', 'Orders', 'Delivery and pickup, January – December', '<ul dsChartLegend aria-label="Series" [items]="legend"></ul>')}
      <figure dsBarChart aria-labelledby="orders-title" [data]="orders" index="month" [series]="series" [max]="220" [tooltipLabel]="monthName"></figure>
    </div>`,
  }),
};

const signups: ChartRow[] = [72, 136, 84, 196, 20, 70].map((px, i) => ({ month: months[i], accounts: Math.round((px / 256) * 400) }));

/** Figma demo "Chart" (Sign-ups): capped bars. */
export const SignUps: StoryObj = {
  render: () => ({
    props: { signups, monthName, series: [{ key: 'accounts', label: 'Accounts' }] },
    template: `<div style="${FRAME}">
      ${header('signups-title', 'Sign-ups', 'New accounts, January – June')}
      <figure dsBarChart aria-labelledby="signups-title" [data]="signups" index="month" [series]="series" variant="capped" [max]="400" [tooltipLabel]="monthName"></figure>
    </div>`,
  }),
};

const destinations: ChartRow[] = [
  { city: 'Tokyo', trips: 1380 },
  { city: 'Lisbon', trips: 1210 },
  { city: 'Paris', trips: 720 },
  { city: 'Bali', trips: 392 },
  { city: 'Rome', trips: 340 },
  { city: 'Oslo', trips: 115 },
];

/** Figma demo "Chart" (Top destinations): horizontal bars with the categories on the left. */
export const TopDestinations: StoryObj = {
  render: () => ({
    props: { destinations, series: [{ key: 'trips', label: 'Trips' }] },
    template: `<div style="${FRAME}">
      ${header('destinations-title', 'Top destinations', 'Trips booked this year')}
      <figure dsBarChart aria-labelledby="destinations-title" [data]="destinations" index="city" [series]="series" layout="horizontal" [max]="1385" [height]="280" [grid]="4"></figure>
    </div>`,
  }),
};

// 26 weeks from 5 January (index 10 is 16 March).
const weekLabel = (i: number) => new Date(Date.UTC(2026, 0, 5 + i * 7)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const users = [1150, 1180, 1320, 1400, 1650, 1820, 2100, 2500, 3000, 3600, 4260, 4400, 4500, 4450, 4900, 5600, 5800, 5850, 5300, 4700, 4300, 4000, 4150, 4500, 4800, 4950];
const ios = [2000, 2600, 2550, 2500, 2550, 2450, 2600, 3500, 4600, 5600, 6580, 6900, 7050, 7100, 6900, 6600, 6200, 5800, 5500, 5300, 5450, 6300, 7300, 7700, 8100, 8400];
const web = [1500, 1750, 1900, 2000, 2500, 3300, 4300, 5500, 6400, 7200, 7880, 8300, 9100, 9400, 9500, 9200, 8100, 7800, 7600, 6800, 6500, 6600, 7000, 7300, 7500, 7700];
const weekly: ChartRow[] = users.map((u, i) => ({ week: weekLabel(i), users: u, web: web[i], ios: ios[i] }));
const half = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

/** Figma demo "Chart" (Active users): a smooth line over 26 weeks; 16 March is hovered, as in Figma. */
export const ActiveUsers: StoryObj = {
  render: () => ({
    props: { weekly, half, series: [{ key: 'users', label: 'Users' }] },
    template: `<div style="${FRAME}">
      ${header('users-title', 'Active users', 'Daily average per week, January – June')}
      <figure dsLineChart aria-labelledby="users-title" [data]="weekly" index="week" [series]="series" [max]="6000" [ticks]="half" [defaultActiveIndex]="10"></figure>
    </div>`,
  }),
};

/** Figma demo "Chart" (Sessions): two lines with a legend; the tooltip lists both. */
export const Sessions: StoryObj = {
  render: () => ({
    props: {
      weekly,
      half,
      legend: [
        { label: 'Web', color: chart(7) },
        { label: 'iOS', color: chart(3) },
      ],
      series: [
        { key: 'web', label: 'Web', color: chart(7) },
        { key: 'ios', label: 'iOS', color: chart(3) },
      ],
    },
    template: `<div style="${FRAME}">
      ${header('sessions-title', 'Sessions', 'Web and iOS per week, January – June', '<ul dsChartLegend aria-label="Series" [items]="legend"></ul>')}
      <figure dsLineChart aria-labelledby="sessions-title" [data]="weekly" index="week" [series]="series" [max]="10000" [ticks]="half" [defaultActiveIndex]="10"></figure>
    </div>`,
  }),
};

const deploys: ChartRow[] = [38, 56, 44, 6, 22, 32].map((n, i) => ({ month: half[i], name: monthNames[i], deploys: n }));

/** Figma demo "Chart" (Deploys): a step area per month; February is hovered, as in Figma. */
export const Deploys: StoryObj = {
  render: () => ({
    props: { deploys, rowName, series: [{ key: 'deploys', label: 'Deploys' }] },
    template: `<div style="${FRAME}">
      ${header('deploys-title', 'Deploys', 'Production releases, January – June')}
      <figure dsAreaChart aria-labelledby="deploys-title" [data]="deploys" index="month" [series]="series" curve="step" [max]="60" [tooltipLabel]="rowName" [defaultActiveIndex]="1"></figure>
    </div>`,
  }),
};

const screenTime = [
  { label: 'Messages', value: 70, color: chart(7), time: '1h 24min' },
  { label: 'Video', value: 65, color: chart(1), time: '1h 18min' },
  { label: 'Music', value: 55, color: chart(3), time: '1h 6min' },
  { label: 'Games', value: 58, color: chart(5), time: '1h 10min' },
  { label: 'Reading', value: 35, color: chart(4), time: '0h 42min' },
  { label: 'Work', value: 79, color: chart(9), time: '1h 35min' },
];

/** Figma demo "Chart" (screen time): one ring per app beside a totals card. */
export const ScreenTime: StoryObj = {
  render: () => ({
    props: { screenTime, totals: screenTime.map((d) => ({ label: d.label, color: d.color, value: d.time })) },
    // The size and column count lead the style, where the React charts write them.
    template: `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 24px; width: min(600px, -32px + 100vw);">
      <figure dsRadialChart aria-label="Screen time against each app's limit" [size]="190" [data]="screenTime" style="--chart-size: 190px; margin-inline: 37px;"></figure>
      <ul dsChartLegend variant="totals" [columns]="2" aria-label="Time per app" style="--chart-legend-columns: 2; flex: 1 1 260px;" [items]="totals"></ul>
    </div>`,
  }),
};

/** Figma demo "Chart" (Daily goal): a progress ring with the value in the middle. */
export const DailyGoal: StoryObj = {
  render: () => ({
    props: { steps: [{ label: 'Steps', value: 7240 }] },
    template: `<div style="${FRAME} justify-items: center; text-align: center;">
      <div style="display: grid; gap: 6px;">
        <h3 style="${TEXT} font-size: 24px; line-height: 32px; font-weight: 600; color: var(--ds-card-foreground);">Daily goal</h3>
        <p style="${DESCRIPTION}">Steps walked today</p>
      </div>
      <figure dsRadialChart variant="progress" aria-label="7,240 of 10,000 steps" [data]="steps" [max]="10000" value="7,240" caption="Steps"></figure>
      <p style="${DESCRIPTION}">2,760 steps to go — about a 25-minute walk.</p>
    </div>`,
  }),
};

const sampleSection = (name: string, kind: string, children: string) => `
  <section style="display: grid; gap: 24px; width: min(480px, -32px + 100vw);">
    <div style="display: flex; justify-content: space-between;">
      <h4 style="${TEXT} font-size: 14px; line-height: 20px; font-weight: 500; color: var(--ds-foreground);">${name}</h4>
      <span style="${DESCRIPTION}">${kind}</span>
    </div>
    ${children}
  </section>`;
const SAMPLES = 'display: grid; gap: 64px;';
const GRID3 = 'display: grid; grid-template-columns: repeat(3, auto); justify-content: start; gap: 40px;';

/** Figma "Bar Chart - Samples": Default, Capped, Stacked, Multiple, Label and Horizontal. */
export const BarSamples: StoryObj = {
  render: () => ({
    props: { sample, desktop, both, reversed: [...sample].reverse(), multiple: [both[1], both[0]].map((s, i) => ({ ...s, color: chart(i ? 7 : 3) })) },
    template: `<div style="${SAMPLES}">
      ${sampleSection('Default', 'Bar Chart', '<figure dsBarChart aria-label="Default" [data]="sample" index="month" [series]="desktop" [max]="360" [height]="240"></figure>')}
      ${sampleSection('Capped', 'Bar Chart', '<figure dsBarChart aria-label="Capped" [data]="sample" index="month" [series]="desktop" variant="capped" [max]="360" [height]="240"></figure>')}
      ${sampleSection('Stacked', 'Bar Chart', '<figure dsBarChart aria-label="Stacked" [data]="sample" index="month" [series]="both" stacked [max]="420" [height]="240"></figure>')}
      ${sampleSection('Multiple', 'Bar Chart', '<figure dsBarChart aria-label="Multiple" [data]="sample" index="month" [series]="multiple" [max]="360" [height]="240"></figure>')}
      ${sampleSection('Label', 'Bar Chart', '<figure dsBarChart aria-label="Label" [data]="sample" index="month" [series]="desktop" labels [max]="360" [height]="240"></figure>')}
      ${sampleSection('Horizontal', 'Bar Chart', '<figure dsBarChart aria-label="Horizontal" [data]="reversed" index="month" [series]="desktop" layout="horizontal" [max]="330" [height]="240"></figure>')}
    </div>`,
  }),
};

const smooth = [40, 42, 48, 52, 60, 66, 78, 96, 120, 132, 145, 150, 147, 150, 172, 180, 178, 168, 152, 140, 128, 120, 122, 132, 145, 152];
const coarse: ChartRow[] = [30, 45, 50, 80, 140, 155, 190, 200, 160, 150, 120, 140, 155].map((v, i) => ({ point: String(i), desktop: v, mobile: [80, 108, 104, 104, 98, 168, 182, 188, 175, 150, 140, 190, 205][i] }));
const smoothRows: ChartRow[] = smooth.map((v, i) => ({ point: String(i), desktop: v, mobile: Math.round(v * 0.75 + 30) }));
const sleep: ChartRow[] = [6.4, 6.9, 7.3, 7.1, 6.8, 7.5, 7.7].map((v, i) => ({ point: String(i), hours: v }));

const lineProps = { sample, desktop, both, half, coarse, smoothRows, sleep, sleepSeries: [{ key: 'hours', label: 'Sleep' }], goal: [{ value: 8, label: 'Goal · 8 h' }] };

/** Figma "Line Chart - Samples": Default, Linear, Step, Multiple, Dots and Reference. */
export const LineSamples: StoryObj = {
  render: () => ({
    props: lineProps,
    template: `<div style="${SAMPLES}">
      ${sampleSection('Default', 'Line Chart', '<figure dsLineChart aria-label="Default" [data]="smoothRows" index="point" [series]="desktop" [ticks]="half" [max]="190" [height]="240"></figure>')}
      ${sampleSection('Linear', 'Line Chart', '<figure dsLineChart aria-label="Linear" [data]="coarse" index="point" [series]="desktop" curve="linear" [ticks]="half" [max]="230" [height]="240"></figure>')}
      ${sampleSection('Step', 'Line Chart', '<figure dsLineChart aria-label="Step" [data]="sample" index="month" [series]="desktop" curve="step" [max]="340" [height]="240"></figure>')}
      ${sampleSection('Multiple', 'Line Chart', '<figure dsLineChart aria-label="Multiple" [data]="coarse" index="point" [series]="both" curve="monotone" [ticks]="half" [max]="230" [height]="240"></figure>')}
      ${sampleSection('Dots', 'Line Chart', '<figure dsLineChart aria-label="Dots" [data]="coarse" index="point" [series]="desktop" dots [ticks]="half" [max]="230" [height]="240"></figure>')}
      ${sampleSection('Reference', 'Line Chart', '<figure dsLineChart aria-label="Reference" [data]="sleep" index="point" [series]="sleepSeries" [ticks]="half" [max]="10" [references]="goal" [height]="240"></figure>')}
    </div>`,
  }),
};

/** Figma "Area Chart - Samples": Default, Linear, Step and Multiple. */
export const AreaSamples: StoryObj = {
  render: () => ({
    props: lineProps,
    template: `<div style="${SAMPLES}">
      ${sampleSection('Default', 'Area Chart', '<figure dsAreaChart aria-label="Default" [data]="smoothRows" index="point" [series]="desktop" [ticks]="half" [max]="190" [height]="240"></figure>')}
      ${sampleSection('Linear', 'Area Chart', '<figure dsAreaChart aria-label="Linear" [data]="coarse" index="point" [series]="desktop" curve="linear" [ticks]="half" [max]="230" [height]="240"></figure>')}
      ${sampleSection('Step', 'Area Chart', '<figure dsAreaChart aria-label="Step" [data]="sample" index="month" [series]="desktop" curve="step" [max]="340" [height]="240"></figure>')}
      ${sampleSection('Multiple', 'Area Chart', '<figure dsAreaChart aria-label="Multiple" [data]="coarse" index="point" [series]="both" [ticks]="half" [max]="230" [height]="240"></figure>')}
    </div>`,
  }),
};

const slices = [
  { label: 'Chrome', color: chart(3) },
  { label: 'Safari', color: chart(5) },
  { label: 'Firefox', color: chart(1) },
  { label: 'Edge', color: chart(2) },
  { label: 'Opera', color: chart(4) },
  { label: 'Arc', color: chart(9) },
  { label: 'Other', color: chart(7) },
];
const pieSets = [
  [25, 0, 0, 75],
  [25, 37.5, 0, 37.5],
  [30, 35, 0, 35],
  [25, 25, 0, 12.5, 25],
  [16, 18, 20, 16, 22],
  [22, 12, 20, 15, 8, 8, 8],
].map((values) => values.map((value, i) => ({ ...slices[i], value })).filter((d) => d.value > 0));

/** Figma "Pie Chart - Samples": Default, Donut and Donut with Label, with two to seven slices. */
export const PieSamples: StoryObj = {
  render: () => ({
    props: {
      pieSets,
      kinds: [
        { name: 'Default', variant: 'pie', label: false },
        { name: 'Donut', variant: 'donut', label: false },
        { name: 'Donut with Label', variant: 'donut', label: true },
      ],
    },
    template: `<div style="${SAMPLES}">
      @for (kind of kinds; track kind.name) {
        ${sampleSection('{{ kind.name }}', 'Pie Chart', `<div style="${GRID3}">@for (data of pieSets; track $index) {<figure dsPieChart [aria-label]="kind.name + ', ' + data.length + ' slices'" [variant]="kind.variant" [data]="data" [size]="140" [value]="kind.label ? '925' : undefined" [caption]="kind.label ? 'Visitors' : undefined"></figure>}</div>`)}
      }
    </div>`,
  }),
};

const rings = [
  { label: 'Messages', value: 70, color: chart(7) },
  { label: 'Video', value: 65, color: chart(1) },
  { label: 'Music', value: 55, color: chart(3) },
  { label: 'Games', value: 45, color: chart(5) },
  { label: 'Reading', value: 70, color: chart(4) },
  { label: 'Work', value: 25, color: chart(9) },
  { label: 'Other', value: 40, color: chart(2) },
];
const halfSlices = [
  { label: 'Direct', color: chart(7) },
  { label: 'Search', color: chart(10) },
  { label: 'Social', color: chart(3) },
  { label: 'Email', color: chart(1) },
  { label: 'Ads', color: chart(5) },
  { label: 'Referral', color: chart(9) },
  { label: 'Other', color: chart(8) },
];
const halfSets = [
  [80, 20],
  [20, 25, 55],
  [20, 25, 12, 43],
  [15, 25, 12, 20, 28],
  [15, 25, 12, 20, 18, 10],
  [15, 25, 12, 15, 6, 14, 13],
].map((values) => values.map((value, i) => ({ ...halfSlices[i], value })));

/** Figma "Radial Chart - Samples": Simple (two to seven rings), Stacked (half rings) and Text. */
export const RadialSamples: StoryObj = {
  render: () => ({
    props: { ringSets: [2, 3, 4, 5, 6, 7].map((n) => rings.slice(0, n)), halfSets, complete: [{ label: 'Complete', value: 72 }] },
    template: `<div style="${SAMPLES}">
      ${sampleSection('Simple', 'Radial Chart', `<div style="${GRID3}">@for (data of ringSets; track $index) {<figure dsRadialChart [aria-label]="data.length + ' rings'" [data]="data" [size]="140"></figure>}</div>`)}
      ${sampleSection('Stacked', 'Radial Chart', `<div style="${GRID3}">@for (data of halfSets; track $index) {<figure dsRadialChart variant="half" [aria-label]="data.length + ' sources'" [data]="data" [size]="140" value="925" caption="Visitors"></figure>}</div>`)}
      ${sampleSection('Text', 'Radial Chart', '<figure dsRadialChart variant="progress" aria-label="72% complete" [data]="complete" value="72%" caption="Complete"></figure>')}
    </div>`,
  }),
};

const swatches: ChartSwatchVariant[] = ['default', 'line', 'line-horizontal', 'dashed', 'dashed-horizontal'];

/** The parts on their own: Chart Tooltip, the legends and every Swatch variant. */
export const Parts: StoryObj = {
  render: () => ({
    props: {
      swatches,
      color: chart(2),
      items: [
        { label: 'Library', value: '962', color: chart(2) },
        { label: 'Detached', value: '143', color: chart(5) },
        { label: 'Pending', value: '58', color: chart(3) },
        { label: 'Archived', value: '21', color: chart(4) },
        { label: 'Draft', value: '7', color: chart(1) },
      ],
      legend: swatches.map((swatch) => ({ label: swatch, swatch, color: chart(2) })),
    },
    template: `<div style="display: grid; gap: 24px; justify-items: start;">
      <div dsChartTooltip label="Input" style="width: 180px;" [items]="items" description="Subscriptions and orders, January – December"></div>
      <ul dsChartLegend aria-label="Swatches" [items]="legend"></ul>
      <div style="display: flex; gap: 16px; align-items: center;">
        @for (variant of swatches; track variant) {<span dsChartSwatch [variant]="variant" [color]="color"></span>}
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], sample, both, coarse, half, target: [{ value: 180, label: 'Target' }], donut: pieSets[5], rings: rings.slice(0, 4) },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 32px;">
          <figure dsBarChart [aria-label]="'Stacked bars (' + scheme + ')'" [data]="sample" index="month" [series]="both" stacked [max]="420" [height]="160" [defaultActiveIndex]="3"></figure>
          <figure dsAreaChart [aria-label]="'Areas (' + scheme + ')'" [data]="coarse" index="point" [series]="both" [ticks]="half" [max]="230" [height]="160" [references]="target"></figure>
          <div style="display: flex; gap: 24px; flex-wrap: wrap;">
            <figure dsPieChart [aria-label]="'Donut (' + scheme + ')'" variant="donut" [data]="donut" [size]="120" value="925" caption="Visitors"></figure>
            <figure dsRadialChart [aria-label]="'Rings (' + scheme + ')'" [data]="rings" [size]="120"></figure>
          </div>
        </div>
      }
    </div>`,
  }),
};
