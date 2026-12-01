import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { computed, signal } from '@angular/core';
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { DsSelect } from '../select/select';
import { DsIcon, DsLeadingIcon, DsTrailingIcon } from '../slots/slots';
import { DsPagination } from './pagination';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=251-3';

const meta = {
  title: 'Components/Pagination',
  decorators: [moduleMetadata({ imports: [DsPagination, DsButton, DsBadge, DsSelect, DsIcon, DsLeadingIcon, DsTrailingIcon] })],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Pagination** and **Pagination Ellipsis** ([open in Figma](${FIGMA_URL})) for Angular: \`<nav dsPagination>\` with Previous and Next (Ghost Buttons with a chevron), 32 px page items (Ghost; the current page Outline with \`aria-current="page"\`) and ellipses, 4 px apart. \`[(page)]\` / \`pageCount\`, \`getHref\` (links instead of buttons), \`siblingCount\` and \`boundaryCount\` (which pages show around the gaps, ds-core's \`paginationRange\`), \`iconsOnly\` and \`showFirstLast\` ("Icons only" demo), \`labels\` for other languages. Previous / Next are disabled on the first / last page. The "Previous and next" and "Rows per page" demos are layouts built from Button and Select.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const text = 'font-family: var(--ds-font-sans); font-size: 14px; line-height: 20px; letter-spacing: -0.005em; margin: 0px;';
const icon = (path: string, slot: string) =>
  `<svg ${slot} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const chevronLeft = (slot: string) => icon('<path d="m10 12-4-4 4-4" />', slot);
const chevronRight = (slot: string) => icon('<path d="m6 12 4-4-4-4" />', slot);

export const Playground: StoryObj<{ pageCount: number; siblingCount: number; boundaryCount: number; iconsOnly: boolean; showFirstLast: boolean }> = {
  args: { pageCount: 12, siblingCount: 1, boundaryCount: 1, iconsOnly: false, showFirstLast: false },
  render: (args) => ({
    props: { ...args, page: signal(2) },
    template: `<nav dsPagination [(page)]="page" [pageCount]="pageCount" [siblingCount]="siblingCount" [boundaryCount]="boundaryCount" [iconsOnly]="iconsOnly" [showFirstLast]="showFirstLast"></nav>`,
  }),
};

/** Figma demo "Pagination": page 2 of 12. */
export const Default: StoryObj = {
  render: () => ({ props: { page: signal(2) }, template: `<nav dsPagination [(page)]="page" [pageCount]="12"></nav>` }),
};

/** Links instead of buttons (`getHref`), for server-rendered pages. */
export const Links: StoryObj = {
  render: () => ({
    props: { href: (p: number) => `?page=${p}` },
    template: `<nav dsPagination [page]="5" [pageCount]="12" [getHref]="href" aria-label="Search results pages"></nav>`,
  }),
};

/** Figma demo "Previous and next": Outline Buttons and a muted page count, spread across 384 px. */
export const PreviousAndNext: StoryObj = {
  render: () => ({
    props: { page: signal(2), pages: 12 },
    template: `<nav aria-label="Pagination" style="width: 384px; max-width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
      <button dsButton variant="outline" [disabled]="page() <= 1" (click)="page.set(page() - 1)">${chevronLeft('dsLeadingIcon')}Previous</button>
      <p style="${text} color: var(--ds-muted-foreground);" aria-live="polite">Page {{ page() }} of {{ pages }}</p>
      <button dsButton variant="outline" [disabled]="page() >= pages" (click)="page.set(page() + 1)">Next${chevronRight('dsTrailingIcon')}</button>
    </nav>`,
  }),
};

/** Figma demo "Rows per page": a table footer with a Select sm and icon buttons. */
export const RowsPerPage: StoryObj = {
  render: () => {
    const total = 128;
    const size = signal('10');
    const page = signal(3);
    const pages = computed(() => Math.ceil(total / Number(size())));
    const first = computed(() => (page() - 1) * Number(size()) + 1);
    const last = computed(() => Math.min(page() * Number(size()), total));
    return {
      props: { total, size, page, pages, first, last, options: ['10', '20', '50'].map((v) => ({ value: v, label: v })) },
      template: `<div style="width: 600px; max-width: 100%; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span id="rows-label" style="${text} color: var(--ds-foreground);">Rows per page</span>
          <ds-select size="sm" aria-label="Rows per page" [options]="options" [(value)]="size" (valueChange)="page.set(1)" triggerStyle="width: 72px;" />
        </div>
        <nav aria-label="Pagination" style="display: flex; align-items: center; gap: 16px;">
          <p style="${text} color: var(--ds-muted-foreground);" aria-live="polite">{{ first() }}–{{ last() }} of {{ total }}</p>
          <div style="display: flex; gap: 4px;">
            <button dsButton variant="outline" size="sm" aria-label="Previous page" [disabled]="page() <= 1" (click)="page.set(page() - 1)">${chevronLeft('dsIcon')}</button>
            <button dsButton variant="outline" size="sm" aria-label="Next page" [disabled]="page() >= pages()" (click)="page.set(page() + 1)">${chevronRight('dsIcon')}</button>
          </div>
        </nav>
      </div>`,
    };
  },
};

/** Figma demo "Icons only": First, Previous, Next and Last as icon buttons. */
export const IconsOnly: StoryObj = {
  render: () => ({ props: { page: signal(3) }, template: `<nav dsPagination iconsOnly [(page)]="page" [pageCount]="5"></nav>` }),
};

const orders = [
  { id: '#4821', date: 'Sep 24 · 3 items', status: 'Delivered', price: '$36.49' },
  { id: '#4790', date: 'Sep 18 · 1 item', status: 'Delivered', price: '$12.00' },
  { id: '#4755', date: 'Sep 11 · 2 items', status: 'Refunded', price: '$58.20' },
  { id: '#4731', date: 'Sep 4 · 4 items', status: 'Delivered', price: '$74.10' },
  { id: '#4702', date: 'Aug 29 · 1 item', status: 'Delivered', price: '$9.99' },
  { id: '#4688', date: 'Aug 22 · 2 items', status: 'Refunded', price: '$31.40' },
  { id: '#4650', date: 'Aug 15 · 3 items', status: 'Delivered', price: '$45.00' },
  { id: '#4612', date: 'Aug 8 · 1 item', status: 'Delivered', price: '$18.75' },
  { id: '#4597', date: 'Aug 1 · 2 items', status: 'Delivered', price: '$27.30' },
];

/** Figma demo "With a list": three orders a page. */
export const WithAList: StoryObj = {
  render: () => {
    const page = signal(1);
    return {
      props: { page, shown: computed(() => orders.slice((page() - 1) * 3, page() * 3)) },
      template: `<div style="width: 384px; max-width: 100%; display: grid; gap: 24px;">
        <ul aria-label="Orders" style="list-style: none; margin: 0px; padding: 0px; display: grid; gap: 8px;">
          @for (o of shown(); track o.id) {
            <li style="display: flex; align-items: center; gap: 14px; padding: 12px 14px; border-radius: var(--ds-radius-xl); box-shadow: inset 0 0 0 1px var(--ds-border);">
              <div style="flex: 1 1 0%; display: grid; gap: 4px;">
                <span style="${text} color: var(--ds-foreground); font-weight: 500;">Order {{ o.id }}</span>
                <span style="${text} color: var(--ds-muted-foreground);">{{ o.date }}</span>
              </div>
              <span dsBadge [border]="o.status === 'Refunded'">{{ o.status }}</span>
              <span style="${text} color: var(--ds-foreground); font-weight: 500;">{{ o.price }}</span>
            </li>
          }
        </ul>
        <nav dsPagination [(page)]="page" [pageCount]="3" aria-label="Orders pages"></nav>
      </div>`,
    };
  },
};

/** Labels in another language (Polish). */
export const Labels: StoryObj = {
  render: () => ({
    props: { page: signal(4), labels: { previous: 'Poprzednia', next: 'Następna', page: (p: number) => `Strona ${p}` } },
    template: `<nav dsPagination [(page)]="page" [pageCount]="20" aria-label="Strony" [labels]="labels"></nav>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'] },
    template: `<div style="display: grid; grid-template-columns: repeat(2, 1fr);">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; gap: 16px;">
          <nav dsPagination [page]="2" [pageCount]="12" [aria-label]="'Pagination (' + scheme + ')'"></nav>
          <nav dsPagination iconsOnly [page]="3" [pageCount]="5" [aria-label]="'Pagination, icons (' + scheme + ')'"></nav>
        </div>
      }
    </div>`,
  }),
};
