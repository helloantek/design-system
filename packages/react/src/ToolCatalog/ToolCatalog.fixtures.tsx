import { RiBankCardLine, RiCalendarLine, RiFileTextLine, RiMailLine } from '@remixicon/react';
import { useState } from 'react';
import { ToolCatalog, type CatalogGroup, type ToolSettings } from './ToolCatalog';

// Figma's Tool Catalog sample (8298:17388): the tools of a support agent, in four groups.

export const CATALOG_GROUPS: CatalogGroup[] = [
  {
    id: 'files',
    name: 'Files',
    icon: <RiFileTextLine />,
    tools: [
      { id: 'read-files', name: 'Read files', description: 'Open and search shared files', scope: 'read' },
      { id: 'upload-files', name: 'Upload files', description: 'Add files to shared folders', scope: 'both' },
      { id: 'delete-files', name: 'Delete files', description: 'Remove files from shared folders', scope: 'write', risk: 'Deleted files stay in the trash for 30 days' },
    ],
  },
  {
    id: 'email',
    name: 'Email',
    icon: <RiMailLine />,
    tools: [
      { id: 'support-inbox', name: 'Support inbox', description: 'Read tickets and add labels', scope: 'both' },
      { id: 'send-replies', name: 'Send replies', description: 'Answer customers by email', scope: 'write', risk: 'Signs as the support team' },
    ],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    icon: <RiCalendarLine />,
    tools: [
      { id: 'read-calendar', name: 'Read calendars', description: 'See when the team is free', scope: 'read' },
      { id: 'book-meetings', name: 'Book meetings', description: 'Add calls to the team calendar', scope: 'write', risk: 'Invites go out to customers' },
    ],
  },
  {
    id: 'billing',
    name: 'Billing',
    icon: <RiBankCardLine />,
    tools: [
      { id: 'find-invoices', name: 'Find invoices', description: 'Look up an invoice by number or customer', scope: 'read' },
      { id: 'issue-refunds', name: 'Issue refunds', description: 'Refund up to $100 an order', scope: 'write', risk: 'Refunds go out at once and can’t be taken back' },
    ],
  },
];

export const CATALOG_SAVED: ToolSettings = { on: ['read-files', 'upload-files', 'support-inbox', 'read-calendar'], access: {} };
const CHANGED: ToolSettings = { ...CATALOG_SAVED, on: [...CATALOG_SAVED.on, 'delete-files'] };
const OPEN = ['files', 'email'];

export type ToolCatalogState = 'default' | 'changed' | 'search' | 'saved';

/** Figma's states of the catalog. */
export function SupportTools({ state = 'default' }: { state?: ToolCatalogState }) {
  return (
    <ToolCatalog
      agent="Support agent"
      groups={CATALOG_GROUPS}
      saved={state === 'saved' ? CHANGED : CATALOG_SAVED}
      defaultValue={state === 'changed' || state === 'saved' ? CHANGED : CATALOG_SAVED}
      defaultOpenGroups={OPEN}
      defaultQuery={state === 'search' ? 'send' : ''}
      defaultJustSaved={state === 'saved'}
    />
  );
}

/** The catalog live: switch tools, pick Read or Read and write, search, fold a group, Save or Discard. */
export function LiveToolCatalog() {
  const [saved, setSaved] = useState(CATALOG_SAVED);
  return <ToolCatalog agent="Support agent" groups={CATALOG_GROUPS} saved={saved} onSave={setSaved} defaultOpenGroups={OPEN} />;
}
