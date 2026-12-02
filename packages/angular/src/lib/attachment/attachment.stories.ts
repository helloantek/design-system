import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { signal } from '@angular/core';
import { DsAttachment, DsAttachmentAction, DsAttachmentGroup, DsAttachmentIcon, type AttachmentState, type AttachmentType } from './attachment';
import { DsFileIcon } from '../file-icon/file-icon';
import { DsButton } from '../button/button';
import { DsCard, DsCardContent, DsCardHeader } from '../card/card';
import { DsAIChatComposer, DsComposerHeader, DsComposerLeading } from '../ai-chat-composer/ai-chat-composer';
import { DsIcon } from '../slots/slots';
import { attachmentImage, remix } from '../fixtures';
import { riAddLineIcon } from '../internal/remix';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=351-2';

const meta = {
  title: 'Components/Attachment',
  decorators: [
    moduleMetadata({
      imports: [DsAttachment, DsAttachmentGroup, DsAttachmentIcon, DsAttachmentAction, DsFileIcon, DsButton, DsIcon, DsCard, DsCardHeader, DsCardContent, DsAIChatComposer, DsComposerHeader, DsComposerLeading],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component: `Implements the Sort UI 2.0 **Attachment** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsAttachment>\` with the same markup and \`ds-attachment\` classes as the React Attachment. \`type\` (\`file\` · \`file-sm\` · \`card\` · \`image\`) × \`state\` (\`done\` · \`uploading\` · \`error\`; Hover comes from the pointer), with a \`title\`, a \`description\` (the size, a link's address), an \`error\`, a \`typeLabel\` (Card), an icon marked \`dsAttachmentIcon\` (File; by default the File Icon for the title's extension) or a picture (\`src\`, Image), and actions marked \`dsAttachmentAction\` (ghost xs icon buttons). \`href\` makes it a link; \`<div dsAttachmentGroup>\` lines several up.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const archive = `<svg dsFileIcon dsAttachmentIcon variant="archive"></svg>`;
const button = (icon: Parameters<typeof remix>[0], label: string, click = '') =>
  `<button dsButton dsAttachmentAction variant="ghost" size="xs" aria-label="${label}"${click ? ` (click)="${click}"` : ''}>${remix(icon, 'dsIcon')}</button>`;
const download = (name: string) => button('download', `Download ${name}`);
const remove = (name: string, click = '') => button('close', `Remove ${name}`, click);
const retry = (name: string, click = '') => button('resetLeft', `Retry ${name}`, click);

/** The actions Figma puts in each variant's slot. */
const actionsFor = (type: AttachmentType, state: AttachmentState, name: string) => {
  if (type === 'file' || type === 'file-sm') return state === 'uploading' ? remove(name) : state === 'error' ? retry(name) : download(name);
  if (state === 'error') return type === 'card' ? retry(name) + remove(name) : remove(name);
  return remove(name);
};

type PlaygroundArgs = { type: AttachmentType; state: AttachmentState; title: string; description: string; typeLabel: string; error: string };

export const Playground: StoryObj<PlaygroundArgs> = {
  args: { type: 'file', state: 'done', title: 'acme-audit.pdf', description: '2.1 MB', typeLabel: 'PDF', error: 'Over the 5 MB limit' },
  argTypes: {
    type: { name: 'Type', control: 'inline-radio', options: ['file', 'file-sm', 'card', 'image'] },
    state: { name: 'State', control: 'inline-radio', options: ['done', 'uploading', 'error'] },
    title: { name: 'Title' },
    description: { name: 'Size' },
    typeLabel: { name: 'Type label', description: 'Card' },
    error: { name: 'Error' },
  },
  render: (args) => ({
    props: { ...args, attachmentImage },
    template: `<div dsAttachment [type]="type" [state]="state" [title]="title" [description]="description" [typeLabel]="typeLabel" [error]="error" [src]="attachmentImage">${archive}${actionsFor(args.type, args.state, args.title)}</div>`,
  }),
};

type Row = { id: string; name: string; size: string; icon: string; state: AttachmentState; error?: string };

/** Figma demo "Attachment": three files on a request, one downloaded, one uploading, one too large. */
export const Demo: StoryObj = {
  render: () => {
    const rows = signal<Row[]>([
      { id: 'zip', name: 'acme-audit.zip', size: '2.1 MB', icon: 'archive', state: 'done' },
      { id: 'xlsx', name: 'pricing-model.xlsx', size: '840 KB', icon: 'spreadsheet', state: 'uploading' },
      { id: 'mov', name: 'site-visit.mov', size: '31 MB', icon: 'video', state: 'error', error: 'Over the 25 MB limit' },
    ]);
    const set = (id: string, patch: Partial<Row> | null) => rows.update((r) => (patch ? r.map((x) => (x.id === id ? { ...x, ...patch } : x)) : r.filter((x) => x.id !== id)));
    const icon = (path: 'download' | 'close' | 'resetLeft') => remix(path, 'dsIcon');
    return {
      props: { rows, set },
      template: `<div dsCard style="width: min(352px, -32px + 100vw); box-sizing: border-box;">
        <div dsCardHeader title="Vendor review" [description]="rows().length === 3 ? 'Three files are attached to this request.' : rows().length + ' files are attached to this request.'"></div>
        <div dsCardContent>
          <div dsAttachmentGroup direction="column" aria-label="Attachments">
            @for (r of rows(); track r.id) {
              <div dsAttachment style="width: 100%;" [state]="r.state" [title]="r.name" [description]="r.size" [error]="r.error">
                <svg dsFileIcon dsAttachmentIcon [variant]="$any(r.icon)"></svg>
                @if (r.state === 'uploading') {
                  <button dsButton dsAttachmentAction variant="ghost" size="xs" [attr.aria-label]="'Remove ' + r.name" (click)="set(r.id, null)">${icon('close')}</button>
                } @else if (r.state === 'error') {
                  <button dsButton dsAttachmentAction variant="ghost" size="xs" [attr.aria-label]="'Retry ' + r.name" (click)="set(r.id, { state: 'uploading' })">${icon('resetLeft')}</button>
                } @else {
                  <button dsButton dsAttachmentAction variant="ghost" size="xs" [attr.aria-label]="'Download ' + r.name">${icon('download')}</button>
                }
              </div>
            }
          </div>
        </div>
      </div>`,
    };
  },
};

/** Figma demo "Types": a picture, a card and a file row. */
export const Types: StoryObj = {
  render: () => ({
    props: { attachmentImage },
    template: `<div style="display: grid; gap: 8px; justify-items: start;">
      <div dsAttachmentGroup aria-label="Attachments">
        <div dsAttachment type="image" title="red-forest-peak.webp" description="1.4 MB" [src]="attachmentImage">${remove('red-forest-peak.webp')}</div>
        <div dsAttachment type="card" title="brand-assets.pdf" typeLabel="PDF" description="2.1 MB">${remove('brand-assets.pdf')}</div>
      </div>
      <div dsAttachment style="--attachment-width: 328px;" title="acme-audit.zip" description="2.1 MB">${archive}${download('acme-audit.zip')}</div>
    </div>`,
  }),
};

/** Figma demo "States": uploading, done and failed, as cards and as rows. */
export const States: StoryObj = {
  render: () => {
    const states: AttachmentState[] = ['uploading', 'done', 'error'];
    return {
      template: `<div style="display: grid; gap: 24px; justify-items: center;">
        <div dsAttachmentGroup aria-label="Cards">
          ${states.map((s) => `<div dsAttachment type="card" state="${s}" title="acme-audit.docx" typeLabel="DOCX" description="2.1 MB" error="Over the 25 MB limit">${s === 'done' ? remove('acme-audit.docx') : actionsFor('card', s, 'acme-audit.docx')}</div>`).join('')}
        </div>
        <div dsAttachmentGroup direction="column" aria-label="Rows">
          ${states.map((s) => `<div dsAttachment state="${s}" title="acme-audit.zip" description="2.1 MB" error="Over the 25 MB limit">${archive}${actionsFor('file', s, 'acme-audit.zip')}</div>`).join('')}
        </div>
      </div>`,
    };
  },
};

/** Figma demo "Link": a card for a shared link; `href` makes the whole card open it. */
export const Link: StoryObj = {
  render: () => ({
    template: `<div dsAttachment type="card" style="--attachment-width: 200px; --attachment-height: 120px;" typeLabel="northwind.app" title="Northwind — Plans and pricing"
      description="https://northwind.app/pricing" href="https://northwind.app/pricing" target="_blank"></div>`,
  }),
};

/** Figma demo "In a composer": attachments in AI Chat Composer's header, removable before sending. */
export const InAComposer: StoryObj = {
  render: () => {
    const items = signal(['picture', 'doc']);
    return {
      props: { items, attachmentImage, drop: (id: string) => items.update((i) => i.filter((x) => x !== id)) },
      template: `<div dsAIChatComposer style="width: min(448px, -32px + 100vw);" layout="column">
        <button dsButton dsComposerLeading variant="ghost" size="sm" aria-label="Add an attachment" (click)="items.set(['picture', 'doc'])">${riAddLineIcon}</button>
        @if (items().includes('picture')) {
          <div dsAttachment dsComposerHeader type="image" style="--attachment-width: 120px; --attachment-height: 120px;" title="red-forest-peak.webp" description="1.4 MB" [src]="attachmentImage">${remove('red-forest-peak.webp', "drop('picture')")}</div>
        }
        @if (items().includes('doc')) {
          <div dsAttachment dsComposerHeader type="card" style="--attachment-width: 120px; --attachment-height: 120px;" title="acme-audit.docx" typeLabel="DOCX" description="2.1 MB">${remove('acme-audit.docx', "drop('doc')")}</div>
        }
      </div>`,
    };
  },
};

/** Figma demo "Group": cards side by side; the row scrolls sideways when it overflows. */
export const Group: StoryObj = {
  render: () => ({
    template: `<div style="width: min(448px, -32px + 100vw);">
      <div dsAttachmentGroup aria-label="Attachments">
        <div dsAttachment type="card" title="acme-audit.docx" typeLabel="DOCX" description="2.1 MB">${remove('acme-audit.docx')}</div>
        <div dsAttachment type="card" title="pricing-model.xlsx" typeLabel="XLSX" description="840 KB">${remove('pricing-model.xlsx')}</div>
        <div dsAttachment type="card" title="brand-assets.zip" typeLabel="ZIP" description="18 MB">${remove('brand-assets.zip')}</div>
      </div>
    </div>`,
  }),
};

/** Light and Dark, driven only by tokens. */
export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { schemes: ['light', 'dark'], attachmentImage },
    template: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));">
      @for (scheme of schemes; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="display: grid; gap: 8px; justify-items: start; padding: 24px; background: var(--ds-background);">
          <div dsAttachmentGroup [attr.aria-label]="'Cards, ' + scheme">
            <div dsAttachment type="image" title="red-forest-peak.webp" description="1.4 MB" [src]="attachmentImage"></div>
            <div dsAttachment type="card" state="error" title="acme-audit.docx" typeLabel="DOCX" error="Over the 25 MB limit">${actionsFor('card', 'error', 'acme-audit.docx')}</div>
          </div>
          <div dsAttachment title="acme-audit.zip" description="2.1 MB">${archive}${download('acme-audit.zip')}</div>
          <div dsAttachment type="file-sm" state="uploading" title="pricing-model.xlsx"><svg dsFileIcon dsAttachmentIcon variant="spreadsheet"></svg>${remove('pricing-model.xlsx')}</div>
        </div>
      }
    </div>`,
  }),
};
