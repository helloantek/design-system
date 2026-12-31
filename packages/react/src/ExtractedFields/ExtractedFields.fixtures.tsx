import { RiFilePdf2Line } from '@remixicon/react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../Button';
import { ExtractedFields, type ExtractedField } from './ExtractedFields';

// Figma's Extracted Fields sample (8372:17909): a supplier's invoice from Gmail, read into a bill.

const TOTAL_READINGS = [
  { value: '€1,291.50', source: 'Page 2 · Total due', confidence: 0.62 },
  { value: '€1,219.50', source: 'Page 1 · Summary box', confidence: 0.58 },
];

/** The invoice's seven fields, read. */
export const INVOICE_FIELDS: ExtractedField[] = [
  { id: 'vendor', label: 'Vendor', value: 'Northwind Supplies Ltd.', confidence: 0.98, source: { where: 'Page 1 · line 1', line: 'Northwind Supplies Ltd. · 14 Harbour Rd', match: 'Northwind Supplies Ltd.', after: 'Invoice number: INV-4471' } },
  {
    id: 'number',
    label: 'Invoice no.',
    value: 'INV-4471',
    confidence: 0.99,
    source: { where: 'Page 1 · line 4', before: 'Northwind Supplies Ltd. · 14 Harbour Rd', line: 'Invoice number: INV-4471', match: 'INV-4471', after: 'Date of issue: 12 December 2026' },
  },
  { id: 'issued', label: 'Issue date', value: '12 Dec 2026', confidence: 0.96, source: { where: 'Page 1 · line 5', before: 'Invoice number: INV-4471', line: 'Date of issue: 12 December 2026', match: '12 December 2026', after: 'Payment due: 11 January 2027' } },
  { id: 'due', label: 'Due date', value: '11 Jan 2027', confidence: 0.91, source: { where: 'Page 1 · line 6', before: 'Date of issue: 12 December 2026', line: 'Payment due: 11 January 2027', match: '11 January 2027' } },
  { id: 'net', label: 'Net amount', value: '€1,050.00', confidence: 0.97, source: { where: 'Page 2 · line 18', line: 'Net amount  €1,050.00', match: '€1,050.00', after: 'VAT 23%  €241.50' } },
  { id: 'vat', label: 'VAT 23%', value: '€241.50', confidence: 0.88, source: { where: 'Page 2 · line 19', before: 'Net amount  €1,050.00', line: 'VAT 23%  €241.50', match: '€241.50' } },
  { id: 'total', label: 'Total', value: '€1,291.50', confidence: 0.95, source: { where: 'Page 2 · line 21', before: 'VAT 23%  €241.50', line: 'Total due  €1,291.50', match: '€1,291.50' } },
];

const pending = (fields: ExtractedField[], from: number) => fields.map((f, i) => (i < from ? f : { id: f.id, label: f.label }));
const conflict = (f: ExtractedField): ExtractedField => ({ id: f.id, label: f.label, readings: TOTAL_READINGS });

export type ExtractedFieldsMoment = 'reading' | 'check' | 'peek' | 'edit' | 'ready';

/** Figma's five states, as they are drawn. */
export function Invoice({ moment = 'ready' }: { moment?: ExtractedFieldsMoment }) {
  let fields = INVOICE_FIELDS;
  if (moment === 'reading') fields = pending(INVOICE_FIELDS, 4);
  if (moment === 'check') fields = INVOICE_FIELDS.map((f) => (f.id === 'total' ? conflict(f) : f));
  if (moment === 'edit' || moment === 'ready') fields = INVOICE_FIELDS.map((f) => (f.id === 'net' ? { ...f, edited: true } : f));
  if (moment === 'ready') fields = fields.map((f) => (f.id === 'total' ? { ...f, readings: TOTAL_READINGS, picked: 0 } : f));
  return (
    <ExtractedFields
      name="INV-4471.pdf"
      meta="2 pages · from Gmail"
      icon={<RiFilePdf2Line />}
      fields={fields}
      reading={moment === 'reading' ? 'Reading page 1 of 2' : undefined}
      defaultPeek={moment === 'peek' ? 'number' : null}
      defaultEditing={moment === 'edit' ? 'due' : null}
      labels={{ create: 'Create bill' }}
    />
  );
}

/**
 * The invoice read live: values stream in page by page, the total is read two ways and waits for a pick, P (or hover)
 * peeks at a value's line, Enter edits it, and Create bill saves once everything is checked.
 */
export function LiveExtractedFields({ stepMs = 450 }: { stepMs?: number }) {
  const [fields, setFields] = useState<ExtractedField[]>(() => pending(INVOICE_FIELDS, 0));
  const [read, setRead] = useState(0);
  const [created, setCreated] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (read >= INVOICE_FIELDS.length) return;
    timer.current = setTimeout(() => {
      setFields((fs) => fs.map((f, i) => (i !== read ? f : f.id === 'total' ? conflict(INVOICE_FIELDS[i]) : INVOICE_FIELDS[i])));
      setRead(read + 1);
    }, stepMs);
    return () => clearTimeout(timer.current);
  }, [read, stepMs]);

  const again = () => {
    setCreated(false);
    setFields(pending(INVOICE_FIELDS, 0));
    setRead(0);
  };

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <ExtractedFields
        name="INV-4471.pdf"
        meta="2 pages · from Gmail"
        icon={<RiFilePdf2Line />}
        fields={fields}
        reading={read < INVOICE_FIELDS.length ? `Reading page ${read < 4 ? 1 : 2} of 2` : undefined}
        onPick={(id, i) => setFields((fs) => fs.map((f) => (f.id === id ? { ...f, picked: i, value: f.readings![i].value, confidence: undefined, source: INVOICE_FIELDS.find((s) => s.id === id)?.source } : f)))}
        onEdit={(id, value) => setFields((fs) => fs.map((f) => (f.id === id ? { ...f, value, edited: true } : f)))}
        onDiscard={again}
        onCreate={() => setCreated(true)}
        labels={{ create: 'Create bill' }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <Button variant="outline" size="sm" onClick={again}>
          Read again
        </Button>
        {created && <span role="status">Bill created for Northwind Supplies Ltd.</span>}
      </div>
    </div>
  );
}
