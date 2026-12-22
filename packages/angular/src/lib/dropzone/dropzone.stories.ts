import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { fileProblem, formatFileSize, megabytes, type UploadStatus } from '@helloantek/ds-core';
import { DsDropzone, type DropzoneFile } from './dropzone';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6727-11742';

// Figma's Dropzone sample (6727:11742), the React stories' fixtures: four files, two of them done.
const HINT = 'PDF, PNG, JPG and more · up to 25 MB each';
const ACCEPT = '.pdf,.png,.jpg,.jpeg,.xlsx,.mp4';
const MAX_BYTES = megabytes(25);
const file = (id: string, name: string, mb: number, status: UploadStatus, extra: Partial<DropzoneFile> = {}): DropzoneFile => ({ id, name, size: megabytes(mb), status, ...extra });
const UPLOADING = [
  file('report', 'Q3-Board-Report.pdf', 4.2, 'done'),
  file('hero', 'Hero-Shot.png', 2.6, 'done'),
  file('budget', 'Budget-2027.xlsx', 1.1, 'uploading', { progress: 62, secondsLeft: 4 }),
  file('demo', 'Product-Demo.mp4', 18, 'waiting'),
];
const SOME_FAILED = [
  file('report', 'Q3-Board-Report.pdf', 4.2, 'done'),
  file('hero', 'Hero-Shot.png', 2.6, 'done'),
  file('budget', 'Budget-2027.xlsx', 1.1, 'failed', { error: 'Connection lost', retry: true }),
  file('demo', 'Product-Demo.mp4', 80, 'failed', { error: 'Too large – max 25 MB' }),
];
const DRAGGING = ['Q3-Board-Report.pdf', 'Hero-Shot.png'];

/** Drop or pick files: a pretend upload that finishes at once (one over the limit fails); Retry finishes too. */
@Component({
  selector: 'ds-dropzone-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsDropzone],
  host: { style: 'display: contents' },
  template: `<div dsDropzone [files]="files()" [hint]="hint" [accept]="accept" (added)="add($event)" (removed)="remove($event)" (retried)="retry($event)" (cancelled)="cancel()" (cleared)="files.set([])"></div>`,
})
class DropzoneDemo {
  readonly initial = input<DropzoneFile[]>([]);
  protected readonly hint = HINT;
  protected readonly accept = ACCEPT;
  protected readonly files = signal<DropzoneFile[]>([]);

  ngOnInit() {
    this.files.set(this.initial());
  }

  protected add(picked: File[]) {
    this.files.update((all) => [
      ...all,
      ...picked.map((f, i) => {
        const problem = fileProblem(f, { maxBytes: MAX_BYTES });
        return { id: `${all.length + i}-${f.name}`, name: f.name, size: f.size, status: (problem ? 'failed' : 'done') as UploadStatus, error: problem === 'size' ? `Too large – max ${formatFileSize(MAX_BYTES)}` : undefined };
      }),
    ]);
  }

  protected remove(id: string) {
    this.files.update((all) => all.filter((f) => f.id !== id));
  }

  protected retry(id: string) {
    this.files.update((all) => all.map((f) => (f.id === id ? { ...f, status: 'done' as UploadStatus, error: undefined, retry: undefined } : f)));
  }

  protected cancel() {
    this.files.update((all) => all.filter((f) => f.status === 'done' || f.status === 'failed'));
  }
}

const meta = {
  title: 'Patterns/Dropzone',
  decorators: [moduleMetadata({ imports: [DsDropzone, DropzoneDemo] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Dropzone** ([open in Figma](${FIGMA_URL})) for Angular: \`<div dsDropzone>\` with the same markup and \`ds-dropzone\` classes as the React Dropzone. \`[files]\` are the uploads (status, progress, time left, error), \`(added)\` gets the files dropped or picked, \`(removed)\`, \`(retried)\`, \`(cancelled)\` and \`(cleared)\` come from the rows and the footer; \`[dragging]\` shows Dragging over as a still picture.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const props = { HINT, ACCEPT, UPLOADING, SOME_FAILED, DRAGGING };
const box = (inner: string) => `<div style="width: 460px">${inner}</div>`;
const story = (template: string): StoryObj => ({ render: () => ({ props, template }) });

/** Drop files on it or browse; Retry the one whose connection dropped. */
export const Playground = story(box(`<ds-dropzone-demo [initial]="SOME_FAILED" />`));

/** Figma's Empty: drop or browse, with the limits. */
export const Empty = story(box(`<div dsDropzone [hint]="HINT" [accept]="ACCEPT"></div>`));

/** Figma's Dragging over: it lights up and names what is coming. */
export const DraggingOver = story(box(`<div dsDropzone [hint]="HINT" [accept]="ACCEPT" [dragging]="DRAGGING"></div>`));

/** Figma's Uploading: a bar and the time left per file. */
export const Uploading = story(box(`<div dsDropzone [hint]="HINT" [accept]="ACCEPT" [files]="UPLOADING"></div>`));

/** Figma's Some failed: why, and Retry. */
export const SomeFailed = story(box(`<div dsDropzone [hint]="HINT" [accept]="ACCEPT" [files]="SOME_FAILED"></div>`));

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props,
    template: `
      <div style="display: grid">
        @for (scheme of ['light', 'dark']; track scheme) {
          <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 460px); gap: 40px; align-items: start">
            <div dsDropzone [hint]="HINT" [files]="UPLOADING"></div>
            <div dsDropzone [hint]="HINT" [dragging]="DRAGGING"></div>
          </div>
        }
      </div>
    `,
  }),
};
