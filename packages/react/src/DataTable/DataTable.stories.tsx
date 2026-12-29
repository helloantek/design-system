import { RiFileTextLine } from '@remixicon/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { DataTable } from './DataTable';
import { COLUMNS, ROWS } from './DataTable.fixtures';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6462-7476';

const meta = {
  title: 'Patterns/Data Table',
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Data Table** ([open in Figma](${FIGMA_URL})): a small table that works like a spreadsheet, on the library Table. Click a cell to select it, drag or Shift-click (or Shift+arrow keys) for a range; double-click, Enter or just type to edit in place (Enter saves, Esc cancels); copy and paste between cells as tab-separated text (Ctrl/⌘+C, Ctrl/⌘+V), Delete clears them; undo and redo in the header (Ctrl/⌘+Z, Shift+Ctrl/⌘+Z); a column header sorts; tick rows for bulk Copy and Delete; Add row at the bottom. \`columns\` are text, \`tag\` (a Badge in the colour of \`tags\`), \`link\` or \`date\` (ISO values); \`rows\` hold the values and a logo.

**When to use:** a small editable table that behaves like a spreadsheet: select, edit in place, copy and paste ranges.
**When not to use:** large read-only lists (use a data list with paging), or records with many fields per row (use cards or a detail view).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const box = (node: ReactNode) => <div style={{ width: 600, paddingBottom: 12 }}>{node}</div>;
const base = { title: 'Design stack', icon: <RiFileTextLine />, columns: COLUMNS, defaultRows: ROWS };

/** Select, edit, copy and paste, sort, tick rows, undo. */
export const Playground: StoryObj = {
  render: () => box(<DataTable {...base} />),
};

/** Figma's Table. */
export const Default: StoryObj = {
  name: 'Table',
  render: () => box(<DataTable {...base} />),
};

/** Figma's A range selected and copied. */
export const ARangeSelectedAndCopied: StoryObj = {
  render: () => box(<DataTable {...base} defaultSelection={{ anchor: { row: 1, col: 1 }, focus: { row: 3, col: 1 } }} defaultCopied={3} />),
};

/** Figma's Editing a cell. */
export const EditingACell: StoryObj = {
  render: () => box(<DataTable {...base} defaultEditing={{ row: 'notion', column: 'category', value: 'Wiki' }} />),
};

/** Figma's Rows ticked, sorted by Renews. */
export const RowsTickedSortedByRenews: StoryObj = {
  render: () => box(<DataTable {...base} defaultTicked={['figma', 'slack']} defaultSort={{ column: 'renews', direction: 'descending' }} />),
};

/** Dates written day first ("12.03.2026"): typing or pasting a date reads it the same way, and opening a cell and closing it without a change keeps its day. */
export const DayFirstDates: StoryObj = {
  render: () => box(<DataTable {...base} formatDate={(iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`} />),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div style={{ display: 'grid' }}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} data-ds-brand="theme-1" data-ds-scheme={scheme} style={{ background: 'var(--ds-background)', padding: 24, display: 'grid', gridTemplateColumns: 'repeat(2, 600px)', gap: 40, alignItems: 'start' }}>
          <DataTable {...base} title={`Design stack (${scheme})`} defaultSelection={{ anchor: { row: 1, col: 1 }, focus: { row: 3, col: 1 } }} />
          <DataTable {...base} title={`Design stack (${scheme}, ticked)`} defaultTicked={['figma', 'slack']} />
        </div>
      ))}
    </div>
  ),
};
