import { DataTable } from '@helloantek/ds-react';
import { RiFileTextLine } from '@remixicon/react';
import { COLUMNS, ROWS } from '../../../packages/react/src/DataTable/DataTable.fixtures';
import type { Renderer } from './types';

// Maps the Sort UI 2.0 pattern "Data Table" (6462:7476) to code: the four state cards, 600 px wide.
export const renderDataTable: Renderer = (p) => {
  const base = { title: 'Design stack', icon: <RiFileTextLine />, columns: COLUMNS, defaultRows: ROWS };
  return (
    <div id="target" style={{ display: 'inline-block', padding: 8, background: 'var(--ds-background)' }}>
      <div style={{ width: 600 }}>
        {p.State === 'A range selected and copied' ? (
          <DataTable {...base} defaultSelection={{ anchor: { row: 1, col: 1 }, focus: { row: 3, col: 1 } }} defaultCopied={3} />
        ) : p.State === 'Editing a cell' ? (
          <DataTable {...base} defaultEditing={{ row: 'notion', column: 'category', value: 'Wiki' }} />
        ) : p.State === 'Rows ticked, sorted by Renews' ? (
          // The draft leaves the rows in their first order under the sorted header (Known design findings): the ticks are
          // compared here, the sorting in the interaction tests.
          <DataTable {...base} defaultTicked={['figma', 'slack']} />
        ) : (
          <DataTable {...base} />
        )}
      </div>
    </div>
  );
};
