import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsButton } from '../button/button';
import { riFilePdf2Line } from '../internal/remix';
import { DsExtractedFields, type ExtractedField } from './extracted-fields';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8372-17909';

// Figma's Extracted Fields sample (8372:17909): a supplier's invoice from Gmail, read into a bill.
const TOTAL_READINGS = [
  { value: '€1,291.50', source: 'Page 2 · Total due', confidence: 0.62 },
  { value: '€1,219.50', source: 'Page 1 · Summary box', confidence: 0.58 },
];

const INVOICE_FIELDS: ExtractedField[] = [
  { id: 'vendor', label: 'Vendor', value: 'Northwind Supplies Ltd.', confidence: 0.98, source: { where: 'Page 1 · line 1', line: 'Northwind Supplies Ltd. · 14 Harbour Rd', match: 'Northwind Supplies Ltd.', after: 'Invoice number: INV-4471' } },
  { id: 'number', label: 'Invoice no.', value: 'INV-4471', confidence: 0.99, source: { where: 'Page 1 · line 4', before: 'Northwind Supplies Ltd. · 14 Harbour Rd', line: 'Invoice number: INV-4471', match: 'INV-4471', after: 'Date of issue: 12 December 2026' } },
  { id: 'issued', label: 'Issue date', value: '12 Dec 2026', confidence: 0.96, source: { where: 'Page 1 · line 5', before: 'Invoice number: INV-4471', line: 'Date of issue: 12 December 2026', match: '12 December 2026', after: 'Payment due: 11 January 2027' } },
  { id: 'due', label: 'Due date', value: '11 Jan 2027', confidence: 0.91, source: { where: 'Page 1 · line 6', before: 'Date of issue: 12 December 2026', line: 'Payment due: 11 January 2027', match: '11 January 2027' } },
  { id: 'net', label: 'Net amount', value: '€1,050.00', confidence: 0.97, source: { where: 'Page 2 · line 18', line: 'Net amount  €1,050.00', match: '€1,050.00', after: 'VAT 23%  €241.50' } },
  { id: 'vat', label: 'VAT 23%', value: '€241.50', confidence: 0.88, source: { where: 'Page 2 · line 19', before: 'Net amount  €1,050.00', line: 'VAT 23%  €241.50', match: '€241.50' } },
  { id: 'total', label: 'Total', value: '€1,291.50', confidence: 0.95, source: { where: 'Page 2 · line 21', before: 'VAT 23%  €241.50', line: 'Total due  €1,291.50', match: '€1,291.50' } },
];

const pending = (fields: ExtractedField[], from: number) => fields.map((f, i) => (i < from ? f : { id: f.id, label: f.label }));
const conflict = (f: ExtractedField): ExtractedField => ({ id: f.id, label: f.label, readings: TOTAL_READINGS });

type Moment = 'reading' | 'check' | 'peek' | 'edit' | 'ready';
const fieldsAt = (moment: Moment) => {
  let fields = INVOICE_FIELDS;
  if (moment === 'reading') fields = pending(INVOICE_FIELDS, 4);
  if (moment === 'check') fields = INVOICE_FIELDS.map((f) => (f.id === 'total' ? conflict(f) : f));
  if (moment === 'edit' || moment === 'ready') fields = INVOICE_FIELDS.map((f) => (f.id === 'net' ? { ...f, edited: true } : f));
  if (moment === 'ready') fields = fields.map((f) => (f.id === 'total' ? { ...f, readings: TOTAL_READINGS, picked: 0 } : f));
  return fields;
};
const LABELS = { create: 'Create bill' };
const NAME = `name="INV-4471.pdf" meta="2 pages · from Gmail" [labels]="labels"`;
const invoice = (m: Moment) =>
  `<section dsExtractedFields ${NAME} [fields]="f.${m}" ${m === 'reading' ? 'reading="Reading page 1 of 2"' : ''} ${m === 'peek' ? 'peek="number"' : ''} ${m === 'edit' ? 'editing="due"' : ''}>${riFilePdf2Line}</section>`;
const props = { labels: LABELS, f: { reading: fieldsAt('reading'), check: fieldsAt('check'), peek: fieldsAt('peek'), edit: fieldsAt('edit'), ready: fieldsAt('ready') } };

/**
 * The invoice read live: values stream in page by page, the total is read two ways and waits for a pick, P (or hover)
 * peeks at a value's line, Enter edits it, and Create bill saves once everything is checked.
 */
@Component({
  selector: 'ds-live-extracted-fields',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsExtractedFields, DsButton],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: grid; gap: 12px;">
      <section dsExtractedFields ${NAME} [fields]="fields()" [reading]="readingText()" (pick)="pick($event)" (edit)="edit($event)" (discard)="again()" (create)="created.set(true)">${riFilePdf2Line}</section>
      <div style="display: flex; align-items: center; gap: 8px; font-size: 13px;">
        <button dsButton variant="outline" size="sm" (click)="again()">Read again</button>
        @if (created()) {
          <span role="status">Bill created for Northwind Supplies Ltd.</span>
        }
      </div>
    </div>
  `,
})
class LiveExtractedFields {
  protected readonly labels = LABELS;
  protected readonly fields = signal<ExtractedField[]>(pending(INVOICE_FIELDS, 0));
  protected readonly created = signal(false);
  private read = 0;
  protected readonly readingText = signal<string | undefined>('Reading page 1 of 2');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.next();
  }

  private next() {
    if (this.read >= INVOICE_FIELDS.length) {
      this.readingText.set(undefined);
      return;
    }
    this.readingText.set(`Reading page ${this.read < 4 ? 1 : 2} of 2`);
    this.timer = setTimeout(() => {
      const at = this.read;
      this.fields.update((fs) => fs.map((f, i) => (i !== at ? f : f.id === 'total' ? conflict(INVOICE_FIELDS[i]) : INVOICE_FIELDS[i])));
      this.read += 1;
      this.next();
    }, 450);
  }

  protected pick({ id, reading }: { id: string; reading: number }) {
    this.fields.update((fs) => fs.map((f) => (f.id === id ? { ...f, picked: reading, value: f.readings![reading].value, confidence: undefined, source: INVOICE_FIELDS.find((s) => s.id === id)?.source } : f)));
  }

  protected edit({ id, value }: { id: string; value: string }) {
    this.fields.update((fs) => fs.map((f) => (f.id === id ? { ...f, value, edited: true } : f)));
  }

  protected again() {
    clearTimeout(this.timer);
    this.created.set(false);
    this.fields.set(pending(INVOICE_FIELDS, 0));
    this.read = 0;
    this.next();
  }
}

const meta: Meta = {
  title: 'Patterns/Extracted Fields',
  decorators: [moduleMetadata({ imports: [DsExtractedFields, LiveExtractedFields] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Extracted Fields** ([open in Figma](${FIGMA_URL})): a form filled from a document as it is read, on a native \`<section dsExtractedFields>\`.

Pass the \`fields\` as they are read: a field without a \`value\` is still being read (a placeholder bar); one with two \`readings\` or more asks for a pick (\`(pick)\`); \`picked\` and \`edited\` say how a value was settled. \`reading\` ("Reading page 1 of 2") shows a spinner in the header. P (or hover) on a field shows the \`source\` line it came from (\`[(peek)]\`); Enter edits a value (\`[(editing)]\`, \`(edit)\`). The main button (\`(create)\`) waits until everything is read and every conflict has a pick. The document's 16 px icon is the content.

**When to use:** turning a document (an invoice, a receipt, a form) into a record people check before saving.
**When not to use:** a form people fill themselves (use Field and Input), or text the AI writes (use AI Answer).`,
      },
    },
  },
};

export default meta;

const story = (m: Moment): StoryObj => ({
  render: () => ({ props, template: `<div style="width: 440px;">${invoice(m)}</div>` }),
});

/** Values stream in, the total waits for a pick; P peeks, Enter edits, Create bill saves. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 440px;"><ds-live-extracted-fields /></div>` }),
};

/** Figma's Reading: values stream in page by page. */
export const Reading = story('reading');

/** Figma's Needs a check: a value read two ways asks for a pick. */
export const NeedsACheck: StoryObj = { ...story('check'), name: 'Needs a check' };

/** Figma's Peek: P (or hover) shows the line the value came from. */
export const Peek = story('peek');

/** Figma's Edit: Enter edits a value. */
export const Edit = story('edit');

/** Figma's Ready: everything checked, Create bill. */
export const Ready = story('ready');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 440px); gap: 40px; align-items: start;">
        ${invoice('check')}
        ${invoice('peek')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
