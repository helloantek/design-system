import { leaveChangeRecord } from '@helloantek/ds-core';
import { useState } from 'react';
import { ChangePreview, type ChangePreviewStatus, type ChangeRecord } from './ChangePreview';

// Figma's Change Preview sample (8096:15332): the agent would update three customer records. One component drives
// every state, so the stories, the visual check and the Angular build show the same card.

const RECORDS: ChangeRecord[] = [
  {
    id: 'acme',
    name: 'Acme GmbH',
    reference: '#1042',
    fields: [
      { name: 'Plan', before: 'Team', after: 'Business' },
      { name: 'Seats', before: '10', after: '25' },
    ],
  },
  { id: 'northwind', name: 'Northwind Ltd', reference: '#1187', fields: [{ name: 'Plan', before: 'Starter', after: 'Team' }] },
  { id: 'globex', name: 'Globex SA', reference: '#1213', fields: [{ name: 'Owner', before: 'Jan Nowak', after: 'Dana Kim' }] },
];

export type CustomerUpdateStart = ChangePreviewStatus | 'one-left';

export interface CustomerUpdatePreviewProps {
  /** Figma's state: working, ready, one left out, or applied (with Globex left out). */
  start?: CustomerUpdateStart;
}

/** The customer update in every state: the checkboxes leave records out, Apply folds it, Undo brings it back. */
export function CustomerUpdatePreview({ start = 'ready' }: CustomerUpdatePreviewProps) {
  const [records, setRecords] = useState(() => (start === 'one-left' || start === 'applied' ? leaveChangeRecord(RECORDS, 'globex') : RECORDS));
  const [status, setStatus] = useState<ChangePreviewStatus>(start === 'one-left' ? 'ready' : start);
  return (
    <ChangePreview
      title="Update 3 customer records"
      records={records}
      status={status}
      labels={{ applied: (c) => `Updated ${c.records} customer records, ${c.kept} changes` }}
      onLeave={(id, left) => setRecords(leaveChangeRecord(records, id, left))}
      onApply={() => setStatus('applied')}
      onUndo={() => setStatus('ready')}
      onCancel={() => setRecords(RECORDS)}
    />
  );
}
