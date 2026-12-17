import { RiDriveFill, RiFigmaFill, RiGithubFill, RiGlobalLine, RiLayoutColumnLine, RiListUnordered, RiNotionFill, RiSlackFill, RiTimeLine } from '@remixicon/react';
import type { DataTableColumn, DataTableRow } from './DataTable';

// The table drawn in Figma (Data Table, 6462:7476): five tools of a design stack. The Angular stories use the same
// values (their icons are named templates).

export const COLUMNS: DataTableColumn[] = [
  { id: 'tool', label: 'Tool', icon: <RiListUnordered />, width: 170 },
  { id: 'category', label: 'Category', icon: <RiLayoutColumnLine />, type: 'tag', width: 132, tags: { Design: 'violet', Code: 'cyan', Docs: 'pink', Chat: 'teal' } },
  { id: 'website', label: 'Website', icon: <RiGlobalLine />, type: 'link', width: 132 },
  { id: 'renews', label: 'Renews', icon: <RiTimeLine />, type: 'date', width: 126 },
];

export const ROWS: DataTableRow[] = [
  { id: 'figma', icon: <RiFigmaFill />, values: { tool: 'Figma', category: 'Design', website: 'figma.com', renews: '2026-03-12' } },
  { id: 'github', icon: <RiGithubFill />, values: { tool: 'GitHub', category: 'Code', website: 'github.com', renews: '2026-01-04' } },
  { id: 'notion', icon: <RiNotionFill />, values: { tool: 'Notion', category: 'Docs', website: 'notion.so', renews: '2026-08-21' } },
  { id: 'slack', icon: <RiSlackFill />, values: { tool: 'Slack', category: 'Chat', website: 'slack.com', renews: '2026-05-02' } },
  { id: 'drive', icon: <RiDriveFill />, values: { tool: 'Google Drive', category: 'Storage', website: 'drive.google.com', renews: '2026-11-18' } },
];

