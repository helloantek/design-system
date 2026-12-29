import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riDriveFill, riFigmaFill, riFileTextLine, riGithubFill, riGlobalLine, riLayoutColumnLine, riListUnordered, riNotionFill, riSlackFill, riTimeLine } from '../internal/remix';
import { DsDataTable, DsDataTableIcon, type DataTableColumn, type DataTableRow } from './data-table';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6462-7476';

const meta = {
  title: 'Patterns/Data Table',
  decorators: [moduleMetadata({ imports: [DsDataTable, DsDataTableIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Data Table** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsDataTable>\` with the same markup and \`ds-data-table\` classes as the React DataTable. Give it the \`title\` and its \`icon\`, the \`[columns]\` and the \`[(rows)]\`; \`[(sort)]\`, \`[(ticked)]\`, \`[(selection)]\` and \`[(editing)]\` are the sorted column, the ticked rows, the selected cells and the cell being edited. Icons and logos are named \`<ng-template dsDataTableIcon="…">\`s.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// The table drawn in Figma (Data Table, 6462:7476); the React stories' fixtures.
const COLUMNS: DataTableColumn[] = [
  { id: 'tool', label: 'Tool', icon: 'tool', width: 170 },
  { id: 'category', label: 'Category', icon: 'category', type: 'tag', width: 132, tags: { Design: 'violet', Code: 'cyan', Docs: 'pink', Chat: 'teal' } },
  { id: 'website', label: 'Website', icon: 'website', type: 'link', width: 132 },
  { id: 'renews', label: 'Renews', icon: 'renews', type: 'date', width: 126 },
];
const ROWS: DataTableRow[] = [
  { id: 'figma', icon: 'figma', values: { tool: 'Figma', category: 'Design', website: 'figma.com', renews: '2026-03-12' } },
  { id: 'github', icon: 'github', values: { tool: 'GitHub', category: 'Code', website: 'github.com', renews: '2026-01-04' } },
  { id: 'notion', icon: 'notion', values: { tool: 'Notion', category: 'Docs', website: 'notion.so', renews: '2026-08-21' } },
  { id: 'slack', icon: 'slack', values: { tool: 'Slack', category: 'Chat', website: 'slack.com', renews: '2026-05-02' } },
  { id: 'drive', icon: 'drive', values: { tool: 'Google Drive', category: 'Storage', website: 'drive.google.com', renews: '2026-11-18' } },
];
const RANGE = { anchor: { row: 1, col: 1 }, focus: { row: 3, col: 1 } };
const EDITING = { row: 'notion', column: 'category', value: 'Wiki' };
const TICKED = ['figma', 'slack'];
const SORT = { column: 'renews', direction: 'descending' };

const icon = (name: string, svg: string) => `<ng-template dsDataTableIcon="${name}">${svg}</ng-template>`;
const ICONS = [
  icon('doc', riFileTextLine),
  icon('tool', riListUnordered),
  icon('category', riLayoutColumnLine),
  icon('website', riGlobalLine),
  icon('renews', riTimeLine),
  icon('figma', riFigmaFill),
  icon('github', riGithubFill),
  icon('notion', riNotionFill),
  icon('slack', riSlackFill),
  icon('drive', riDriveFill),
].join('');

const DAY_FIRST = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

const props = { COLUMNS, ROWS, RANGE, EDITING, TICKED, SORT, DAY_FIRST };
const story = (attrs: string): StoryObj => ({
  render: () => ({ props, template: `<div style="width: 600px; padding-bottom: 12px;"><section dsDataTable title="Design stack" icon="doc" [columns]="COLUMNS" [rows]="ROWS" ${attrs}>${ICONS}</section></div>` }),
});

/** Select, edit, copy and paste, sort, tick rows, undo. */
export const Playground = story('');

/** Figma's Table. */
export const Default: StoryObj = { ...story(''), name: 'Table' };

/** Figma's A range selected and copied. */
export const ARangeSelectedAndCopied = story(`[selection]="RANGE" [copied]="3"`);

/** Figma's Editing a cell. */
export const EditingACell = story(`[editing]="EDITING"`);

/** Figma's Rows ticked, sorted by Renews. */
export const RowsTickedSortedByRenews = story(`[ticked]="TICKED" [sort]="SORT"`);

/** Dates written day first ("12.03.2026"): typing or pasting a date reads it the same way, and opening a cell and closing it without a change keeps its day. */
export const DayFirstDates = story(`[formatDate]="DAY_FIRST"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 600px); gap: 40px; align-items: start;">
          <section dsDataTable [title]="'Design stack (' + scheme + ')'" icon="doc" [columns]="COLUMNS" [rows]="ROWS" [selection]="RANGE">${ICONS}</section>
          <section dsDataTable [title]="'Design stack (' + scheme + ', ticked)'" icon="doc" [columns]="COLUMNS" [rows]="ROWS" [ticked]="TICKED">${ICONS}</section>
        </div>
      }
    </div>`,
  }),
};
