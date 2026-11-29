import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsAvatar } from '../avatar/avatar';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsCheckbox } from '../checkbox/checkbox';
import { DsDropdownMenu, DsDropdownMenuItem, DsDropdownMenuSeparator, DsDropdownMenuTrigger } from '../dropdown-menu/dropdown-menu';
import { DsEmpty, DsEmptyAction } from '../empty/empty';
import { remix } from '../fixtures';
import { DsInput } from '../input/input';
import { DsSelect } from '../select/select';
import { DsIcon, DsLeadingIcon } from '../slots/slots';
import { DsTable, DsTableCell, DsTableHead, DsTableRow, type TableSort } from './table';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=221-2';

const meta = {
  title: 'Components/Table',
  decorators: [moduleMetadata({ imports: [DsTable, DsTableRow, DsTableHead, DsTableCell, DsAvatar, DsBadge, DsButton, DsIcon, DsCheckbox, DsInput, DsDropdownMenu, DsDropdownMenuTrigger, DsDropdownMenuItem, DsDropdownMenuSeparator, DsEmpty, DsEmptyAction, DsLeadingIcon, DsSelect] })],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Table**, **Table Row** and **Table Cell** ([open in Figma](${FIGMA_URL})) for Angular: \`<ds-table>\` renders the scroll container and a native \`<table>\` around plain \`<thead>\`, \`<tbody>\` and \`<tfoot>\` (header rows 40 px, Medium; body rows 36 px; the footer on the fill-1 band; a muted \`caption\`). Rows are \`<tr dsTableRow>\` (\`selected\`), headers \`<th dsTableHead>\` (\`align\`, \`fit\`, \`sort\` with \`(sortClick)\` for a sort button with \`aria-sort\`) and cells \`<td dsTableCell>\` (\`align\`, \`fit\`, \`wrap\`). \`variant="card"\` is the layout most demos use: the header on the muted fill and the body in a bordered box.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// React's stories' style objects, as the browser writes them. (A shorthand that a Chromium version writes differently,
// like the rule's border, is bound as an object instead, so the browser writes it for both.)
const width = 'width: 560px; max-width: 100%;';
const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; margin: 0px;';
const small = 'font-family: var(--ds-font-sans); font-size: 12px; line-height: 16px; letter-spacing: -0.005em; margin: 0px; color: var(--ds-muted-foreground);';
const muted = 'color: var(--ds-muted-foreground);';
const srOnly = 'position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap;';
const row = 'display: flex; align-items: center; gap: 8px;';

const usage = [
  { name: 'Button', instances: 412, coverage: '96%' },
  { name: 'Dialog', instances: 164, coverage: '78%' },
  { name: 'Table', instances: 97, coverage: '61%' },
];

const more = (label: string, outline = false) => `<div dsDropdownMenu align="end">
  <button dsButton variant="${outline ? 'outline' : 'ghost'}" size="${outline ? 'default' : 'xs'}" [attr.aria-label]="${label}" dsDropdownMenuTrigger>${remix('more', 'dsIcon')}</button>
  <div dsDropdownMenuItem>Edit</div><div dsDropdownMenuItem>Duplicate</div><div dsDropdownMenuSeparator></div><div dsDropdownMenuItem type="destructive">Delete</div>
</div>`;

export const Playground: StoryObj<{ variant: 'default' | 'card'; caption: string; footer: boolean; selected: boolean }> = {
  args: { variant: 'default', caption: 'Web adoption, Aug 13 – Sep 12 · library usage vs. detached copies.', footer: true, selected: false },
  render: (args) => ({
    props: { ...args, usage },
    template: `<div style="width: 496px; max-width: 100%;">
      <ds-table [variant]="variant" [caption]="caption || undefined">
        <thead><tr dsTableRow><th dsTableHead>Component</th><th dsTableHead align="right">Instances</th><th dsTableHead align="right">Coverage</th></tr></thead>
        <tbody>
          @for (u of usage; track u.name; let i = $index) {
            <tr dsTableRow [selected]="selected && i === 1"><td dsTableCell>{{ u.name }}</td><td dsTableCell align="right">{{ u.instances }}</td><td dsTableCell align="right">{{ u.coverage }}</td></tr>
          }
        </tbody>
        @if (footer) {
          <tfoot><tr dsTableRow><td dsTableCell>Total</td><td dsTableCell align="right">673</td><td dsTableCell align="right">78%</td></tr></tfoot>
        }
      </ds-table>
    </div>`,
  }),
};

/** Figma component "Table": header, three rows, footer and caption. */
export const Default: StoryObj = {
  render: () => ({
    props: { usage },
    template: `<div style="width: 496px; max-width: 100%;">
      <ds-table caption="Web adoption, Aug 13 – Sep 12 · library usage vs. detached copies.">
        <thead><tr dsTableRow><th dsTableHead>Header</th><th dsTableHead align="right">Instances</th><th dsTableHead align="right">Coverage</th></tr></thead>
        <tbody>
          @for (u of usage; track u.name) {
            <tr dsTableRow><td dsTableCell>{{ u.name }}</td><td dsTableCell align="right">{{ u.instances }}</td><td dsTableCell align="right">{{ u.coverage }}</td></tr>
          }
        </tbody>
        <tfoot><tr dsTableRow><td dsTableCell>Total</td><td dsTableCell align="right">673</td><td dsTableCell align="right">78%</td></tr></tfoot>
      </ds-table>
    </div>`,
  }),
};

/** Figma Table Row Type=Body, State=Default / Hover / Selected (hover shown by the pointer). */
export const States: StoryObj = {
  render: () => ({
    template: `<div style="width: 448px; max-width: 100%;">
      <ds-table aria-label="Row states">
        <thead><tr dsTableRow><th dsTableHead>State</th><th dsTableHead align="right">Instances</th><th dsTableHead align="right">Coverage</th></tr></thead>
        <tbody>
          <tr dsTableRow><td dsTableCell>Default</td><td dsTableCell align="right">412</td><td dsTableCell align="right">96%</td></tr>
          <tr dsTableRow><td dsTableCell>Hover (point at a row)</td><td dsTableCell align="right">164</td><td dsTableCell align="right">78%</td></tr>
          <tr dsTableRow selected><td dsTableCell>Selected</td><td dsTableCell align="right">97</td><td dsTableCell align="right">61%</td></tr>
        </tbody>
      </ds-table>
    </div>`,
  }),
};

const people = [
  { name: 'Ada Lovelace', email: 'ada@example.com', role: 'Owner' },
  { name: 'Jonas Lindqvist', email: 'jonas@example.com', role: 'Admin' },
  { name: 'Mira Okafor', email: 'mira@example.com', role: 'Editor' },
  { name: 'Priya Raman', email: 'priya@example.com', role: 'Editor' },
  { name: 'Tomás Herrera', email: 'tomas@example.com', role: 'Viewer' },
  { name: 'Aiko Tanaka', email: 'aiko@example.com', role: 'Viewer' },
];

/** Figma demo "Table": the card layout with a checkbox column; checked rows are selected. */
export const Selection: StoryObj = {
  render: () => {
    const picked = signal<string[]>(['Mira Okafor']);
    return {
      props: {
        people,
        picked,
        all: () => picked().length === people.length,
        setAll: (on: boolean) => picked.set(on ? people.map((p) => p.name) : []),
        toggle: (name: string, on: boolean) => picked.update((list) => (on ? [...list, name] : list.filter((n) => n !== name))),
      },
      template: `<div style="${width}">
        <ds-table variant="card" aria-label="Members">
          <thead>
            <tr dsTableRow>
              <th dsTableHead fit><ds-checkbox aria-label="Select all" [checked]="all()" [indeterminate]="picked().length > 0 && !all()" (checkedChange)="setAll($event)" /></th>
              <th dsTableHead>Name</th><th dsTableHead>Email</th><th dsTableHead>Role</th>
              <th dsTableHead><span style="${srOnly}">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            @for (p of people; track p.name) {
              <tr dsTableRow [selected]="picked().includes(p.name)">
                <td dsTableCell fit><ds-checkbox [aria-label]="'Select ' + p.name" [checked]="picked().includes(p.name)" (checkedChange)="toggle(p.name, $event)" /></td>
                <td dsTableCell><span style="${row}"><span dsAvatar size="xs" [initials]="p.name[0]"></span>{{ p.name }}</span></td>
                <td dsTableCell>{{ p.email }}</td>
                <td dsTableCell>{{ p.role }}</td>
                <td dsTableCell align="right">${more("'More for ' + p.name")}</td>
              </tr>
            }
          </tbody>
        </ds-table>
      </div>`,
    };
  },
};

const deployments = [
  { project: 'marketing-site', env: 'Production', when: '2 min ago' },
  {
    project: 'api-gateway',
    env: 'Preview',
    when: '18 min ago',
    title: 'Retry rate-limited requests with backoff',
    body: 'Requests that hit a 429 now back off exponentially and respect Retry-After, so bursts from the mobile app stop tripping the limiter.',
    branch: 'feat/retry-backoff',
    duration: '1m 42s',
    region: 'Frankfurt',
  },
  { project: 'dashboard', env: 'Production', when: '1 h ago' },
  { project: 'docs', env: 'Preview', when: '3 h ago' },
  { project: 'billing-worker', env: 'Production', when: 'Yesterday' },
  { project: 'image-cdn', env: 'Production', when: 'Sep 20' },
].map((d) => ({ ...d, details: [['Branch', d.branch ?? 'main'], ['Duration', d.duration ?? '58s'], ['Region', d.region ?? 'Frankfurt']] }));

/** Figma demo "Expandable rows": a chevron button opens a details row (fill-2) under its row. */
export const ExpandableRows: StoryObj = {
  render: () => {
    const open = signal<string | null>('api-gateway');
    return {
      props: { deployments, open },
      template: `<div style="${width}">
        <ds-table variant="card" aria-label="Deployments">
          <tbody>
            @for (d of deployments; track d.project) {
              <tr dsTableRow>
                <td dsTableCell fit style="padding-block: 6px;">
                  <button dsButton variant="ghost" size="xs" [attr.aria-label]="'Details of ' + d.project" [attr.aria-expanded]="open() === d.project" [attr.aria-controls]="'details-' + d.project" (click)="open.set(open() === d.project ? null : d.project)">
                    @if (open() === d.project) {${remix('arrowDownS', 'dsIcon')}} @else {${remix('arrowRightS', 'dsIcon')}}
                  </button>
                </td>
                <td dsTableCell>{{ d.project }}</td>
                <td dsTableCell>{{ d.env }}</td>
                <td dsTableCell>{{ d.when }}</td>
              </tr>
              @if (open() === d.project) {
                <tr dsTableRow [id]="'details-' + d.project" selected>
                  <td dsTableCell></td>
                  <td dsTableCell colspan="3" wrap style="padding: 12px;">
                    <div style="display: grid; gap: 12px;">
                      <div style="display: grid; gap: 4px;">
                        <p style="${text} font-weight: 500;">{{ d.title ?? d.project + ' deployed' }}</p>
                        <p style="${small}">{{ d.body ?? 'No release notes for this deployment.' }}</p>
                      </div>
                      <hr style="margin: 0px;" [style.border]="'0'" [style.border-top]="'1px solid var(--ds-border)'" />
                      <dl style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 0px;">
                        @for (kv of d.details; track kv[0]) {
                          <div style="display: grid; gap: 4px;"><dt style="${text} font-weight: 500;">{{ kv[0] }}</dt><dd style="${small}">{{ kv[1] }}</dd></div>
                        }
                      </dl>
                    </div>
                  </td>
                </tr>
              }
            }
          </tbody>
        </ds-table>
      </div>`,
    };
  },
};

const customers = [
  { initials: 'RY', name: 'Reiko Yamada', email: 'reiko@yamada.studio', plan: 'Pro', price: '$29.00' },
  { initials: 'SH', name: 'Samuel Hart', email: 'sam@hart.io', plan: 'Team', price: '$96.00' },
  { initials: 'LF', name: 'Lena Fischer', email: 'lena@fischer.dev', plan: 'Free', price: '$0.00' },
  { initials: 'OH', name: 'Omar Haddad', email: 'omar@haddad.co', plan: 'Pro', price: '$29.00' },
  { initials: 'ID', name: 'Inês Duarte', email: 'ines@duarte.design', plan: 'Team', price: '$144.00' },
];

/** Figma demo "Avatars and badges": a two-line person cell, a plan Badge, a price aligned right and a menu. */
export const AvatarsAndBadges: StoryObj = {
  render: () => ({
    props: { customers },
    template: `<div style="${width}">
      <ds-table variant="card" aria-label="Customers">
        <tbody>
          @for (c of customers; track c.email) {
            <tr dsTableRow>
              <td dsTableCell>
                <span style="display: flex; align-items: center; gap: 10px;">
                  <span dsAvatar size="sm" [initials]="c.initials"></span>
                  <span style="display: grid;"><span>{{ c.name }}</span><span style="${muted} font-size: 12px; line-height: 16px;">{{ c.email }}</span></span>
                </span>
              </td>
              <td dsTableCell><span dsBadge>{{ c.plan }}</span></td>
              <td dsTableCell align="right">{{ c.price }}</td>
              <td dsTableCell align="right">${more("'More for ' + c.name")}</td>
            </tr>
          }
        </tbody>
      </ds-table>
    </div>`,
  }),
};

/** Figma demo "Editable cells": an Input in each Seats cell. */
export const EditableCells: StoryObj = {
  render: () => {
    const seats: Record<string, string> = { Design: '8', Engineering: '24', Marketing: '6', Support: '12', Sales: '10', Finance: '4' };
    const admins: Record<string, string> = { Design: 'Mira Okafor', Engineering: 'Jonas Lindqvist', Marketing: 'Priya Raman', Support: 'Tomás Herrera', Sales: 'Aiko Tanaka', Finance: 'Ada Lovelace' };
    return {
      props: { teams: Object.keys(seats), seats, admins },
      template: `<div style="${width}">
        <ds-table variant="card" aria-label="Teams">
          <thead>
            <tr dsTableRow><th dsTableHead>Team</th><th dsTableHead>Admin</th><th dsTableHead>Seats</th><th dsTableHead><span style="${srOnly}">Actions</span></th></tr>
          </thead>
          <tbody>
            @for (team of teams; track team) {
              <tr dsTableRow>
                <td dsTableCell>{{ team }}</td>
                <td dsTableCell>{{ admins[team] }}</td>
                <td dsTableCell style="width: 104px;"><ds-input [aria-label]="'Seats for ' + team" inputmode="numeric" [(value)]="seats[team]" /></td>
                <td dsTableCell align="right">${more("'More for ' + team")}</td>
              </tr>
            }
          </tbody>
        </ds-table>
      </div>`,
    };
  },
};

const invoices = [
  { id: 'INV-2041', status: 'Paid', method: 'Card ·· 4242', amount: '$48.00' },
  { id: 'INV-2042', status: 'Paid', method: 'Wallet', amount: '$48.00' },
  { id: 'INV-2043', status: 'Pending', method: 'Bank transfer', amount: '$120.00' },
  { id: 'INV-2044', status: 'Paid', method: 'Card ·· 4242', amount: '$48.00' },
  { id: 'INV-2045', status: 'Overdue', method: 'Bank transfer', amount: '$96.00' },
];

/** Figma demo "Footer and caption": the default layout with a total row and a caption. */
export const FooterAndCaption: StoryObj = {
  render: () => ({
    props: { invoices },
    template: `<div style="${width}">
      <ds-table caption="Invoices for the Team plan, January – May 2026.">
        <thead><tr dsTableRow><th dsTableHead>Invoice</th><th dsTableHead>Status</th><th dsTableHead>Method</th><th dsTableHead align="right">Amount</th></tr></thead>
        <tbody>
          @for (inv of invoices; track inv.id) {
            <tr dsTableRow><td dsTableCell style="font-weight: 500;">{{ inv.id }}</td><td dsTableCell>{{ inv.status }}</td><td dsTableCell>{{ inv.method }}</td><td dsTableCell align="right">{{ inv.amount }}</td></tr>
          }
        </tbody>
        <tfoot><tr dsTableRow><td dsTableCell colspan="3">Total</td><td dsTableCell align="right">$360.00</td></tr></tfoot>
      </ds-table>
    </div>`,
  }),
};

const files = [
  { name: 'Q4 roadmap.pdf', owner: 'Mira Okafor', size: 2.4e6, sizeLabel: '2.4 MB', modified: 5, modifiedLabel: 'Today, 09:12' },
  { name: 'Brand guidelines.fig', owner: 'Jonas Lindqvist', size: 18.1e6, sizeLabel: '18.1 MB', modified: 4, modifiedLabel: 'Yesterday' },
  { name: 'Onboarding flow.mp4', owner: 'Priya Raman', size: 146e6, sizeLabel: '146 MB', modified: 3, modifiedLabel: 'Oct 1' },
  { name: 'Pricing research.xlsx', owner: 'Tomás Herrera', size: 640e3, sizeLabel: '640 KB', modified: 2, modifiedLabel: 'Sep 28' },
  { name: 'Release notes.md', owner: 'Aiko Tanaka', size: 12e3, sizeLabel: '12 KB', modified: 1, modifiedLabel: 'Sep 24' },
];
type SortKey = 'name' | 'size' | 'modified';

/** Figma demo "Sorting": headers as sort buttons; the sorted column shows an arrow and `aria-sort`. */
export const Sorting: StoryObj = {
  render: () => {
    const sort = signal<{ key: SortKey; dir: Exclude<TableSort, 'none'> }>({ key: 'modified', dir: 'descending' });
    return {
      props: {
        sortOf: (key: SortKey): TableSort => (sort().key === key ? sort().dir : 'none'),
        press: (key: SortKey) => sort.update((s) => ({ key, dir: s.key === key && s.dir === 'ascending' ? 'descending' : 'ascending' })),
        shown: () =>
          [...files].sort((a, b) => {
            const { key, dir } = sort();
            const by = key === 'name' ? a.name.localeCompare(b.name) : a[key] - b[key];
            return dir === 'ascending' ? by : -by;
          }),
      },
      template: `<div style="${width}">
        <ds-table variant="card" aria-label="Files">
          <thead>
            <tr dsTableRow>
              <th dsTableHead [sort]="sortOf('name')" (sortClick)="press('name')">Name</th>
              <th dsTableHead>Owner</th>
              <th dsTableHead align="right" [sort]="sortOf('size')" (sortClick)="press('size')">Size</th>
              <th dsTableHead [sort]="sortOf('modified')" (sortClick)="press('modified')">Modified</th>
            </tr>
          </thead>
          <tbody>
            @for (f of shown(); track f.name) {
              <tr dsTableRow><td dsTableCell>{{ f.name }}</td><td dsTableCell>{{ f.owner }}</td><td dsTableCell align="right">{{ f.sizeLabel }}</td><td dsTableCell>{{ f.modifiedLabel }}</td></tr>
            }
          </tbody>
        </ds-table>
      </div>`,
    };
  },
};

/** Light and Dark, driven only by tokens. */
/** Figma demo "Empty state": a search with no matches; an Empty spans the body. */
export const EmptyState: StoryObj = {
  render: () => ({
    props: { query: signal('checkout-v3') },
    template: `<div style="${width} display: grid; gap: 16px;">
      <div style="width: 280px; max-width: 100%;">
        <ds-input aria-label="Search deployments" [(value)]="query">${remix('search', 'dsLeadingIcon')}</ds-input>
      </div>
      <ds-table variant="card" aria-label="Deployments">
        <thead>
          <tr dsTableRow><th dsTableHead>Deployment</th><th dsTableHead>Status</th><th dsTableHead>Branch</th><th dsTableHead align="right">Updated</th></tr>
        </thead>
        <tbody>
          <tr dsTableRow>
            <td dsTableCell colspan="4" wrap>
              <div
                dsEmpty
                titleAs="p"
                [title]="query() ? 'No results for “' + query() + '”' : 'No deployments yet'"
                [description]="query() ? 'Try another branch name or clear the search.' : 'Deployments show here after the first push.'"
              >
                @if (query()) {
                  <button dsButton dsEmptyAction variant="outline" size="sm" (click)="query.set('')">Clear search</button>
                }
              </div>
            </td>
          </tr>
        </tbody>
      </ds-table>
    </div>`,
  }),
};

const orders = [
  { id: '#3012', customer: 'Mira Okafor', status: 'Paid', total: '$129.00' },
  { id: '#3011', customer: 'Jonas Lindqvist', status: 'Refunded', total: '$48.00' },
  { id: '#3010', customer: 'Priya Raman', status: 'Paid', total: '$312.50' },
  { id: '#3009', customer: 'Tomás Herrera', status: 'Pending', total: '$76.00' },
  { id: '#3008', customer: 'Aiko Tanaka', status: 'Paid', total: '$54.90' },
];

/** Figma demo "Toolbar and pagination": search, a status filter and a menu above; the selection count and paging under. */
export const ToolbarAndPagination: StoryObj = {
  render: () => {
    const picked = signal<string[]>(['#3012', '#3010']);
    const status = signal('all');
    const page = signal(1);
    const shown = computed(() => orders.filter((o) => status() === 'all' || o.status.toLowerCase() === status()));
    const all = computed(() => shown().length > 0 && shown().every((o) => picked().includes(o.id)));
    const some = computed(() => shown().some((o) => picked().includes(o.id)));
    return {
      props: {
        picked,
        status,
        page,
        shown,
        all,
        some,
        statuses: [
          { value: 'all', label: 'Status' },
          { value: 'paid', label: 'Paid' },
          { value: 'pending', label: 'Pending' },
          { value: 'refunded', label: 'Refunded' },
        ],
        setAll: (on: boolean) => picked.set(on ? shown().map((o) => o.id) : []),
        toggle: (id: string, on: boolean) => picked.update((list) => (on ? [...list, id] : list.filter((x) => x !== id))),
      },
      template: `<div style="${width} display: grid; gap: 16px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="flex: 0 1 240px;">
            <ds-input aria-label="Search orders" placeholder="Search orders…">${remix('search', 'dsLeadingIcon')}</ds-input>
          </div>
          <span style="flex: 1 1 0%;"></span>
          <ds-select aria-label="Status" triggerStyle="width: 120px;" [options]="statuses" [(value)]="status" />
          ${more("'More order actions'", true)}
        </div>
        <ds-table variant="card" aria-label="Orders">
          <thead>
            <tr dsTableRow>
              <th dsTableHead fit><ds-checkbox aria-label="Select all orders" [checked]="all()" [indeterminate]="some() && !all()" (checkedChange)="setAll($event)" /></th>
              <th dsTableHead>Order</th>
              <th dsTableHead>Customer</th>
              <th dsTableHead>Status</th>
              <th dsTableHead align="right">Total</th>
            </tr>
          </thead>
          <tbody>
            @for (o of shown(); track o.id) {
              <tr dsTableRow [selected]="picked().includes(o.id)">
                <td dsTableCell fit><ds-checkbox [aria-label]="'Select order ' + o.id" [checked]="picked().includes(o.id)" (checkedChange)="toggle(o.id, $event)" /></td>
                <td dsTableCell style="font-weight: 500;">{{ o.id }}</td>
                <td dsTableCell>{{ o.customer }}</td>
                <td dsTableCell>{{ o.status }}</td>
                <td dsTableCell align="right">{{ o.total }}</td>
              </tr>
            }
          </tbody>
        </ds-table>
        <nav aria-label="Orders pages" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <p style="${text} ${muted} flex: 1 1 0%;" aria-live="polite">{{ picked().length }} of 48 orders selected.</p>
          <p style="${text} ${muted}">Page {{ page() }} of 10</p>
          <button dsButton variant="outline" size="sm" [disabled]="page() <= 1" (click)="page.set(page() - 1)">Previous</button>
          <button dsButton variant="outline" size="sm" [disabled]="page() >= 10" (click)="page.set(page() + 1)">Next</button>
        </nav>
      </div>`,
    };
  },
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { usage, schemes: ['light', 'dark'], variants: ['default', 'card'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 24px;">
          @for (variant of variants; track variant) {
            <ds-table [variant]="variant" [aria-label]="'Usage, ' + variant + ' (' + scheme + ')'">
              <thead><tr dsTableRow><th dsTableHead>Component</th><th dsTableHead align="right">Instances</th></tr></thead>
              <tbody>
                @for (u of usage; track u.name; let i = $index) {
                  <tr dsTableRow [selected]="i === 1"><td dsTableCell>{{ u.name }}</td><td dsTableCell align="right">{{ u.instances }}</td></tr>
                }
              </tbody>
              @if (variant === 'default') {
                <tfoot><tr dsTableRow><td dsTableCell>Total</td><td dsTableCell align="right">673</td></tr></tfoot>
              }
            </ds-table>
          }
        </div>
      }
    </div>`,
  }),
};
