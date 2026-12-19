import { ChangeDetectionStrategy, Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { formatFileSize, uploadCounts, type UploadStatus } from '@helloantek/ds-core';
import { DsAttachment, DsAttachmentAction } from '../attachment/attachment';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLine, riCloseLineIcon, riRefreshLineIcon, riUploadCloud2Line } from '../internal/remix';
import { DsProgress } from '../progress/progress';
import { DsIcon } from '../slots/slots';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-dropzone*); this component renders ds-react's Dropzone markup. Sizes and
// counts come from ds-core (uploads.ts). Uploading is yours: pass each file's status and progress.

export interface DropzoneFile {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  status: UploadStatus;
  /** While uploading: 0 to 100. */
  progress?: number;
  /** While uploading: seconds left. */
  secondsLeft?: number;
  /** When failed: why. */
  error?: string;
  /** When failed: offer Retry. */
  retry?: boolean;
}

export interface DropzoneLabels {
  drop: string;
  browse: string;
  dropping: (count: number) => string;
  waiting: string;
  uploading: (percent: number, secondsLeft?: number) => string;
  count: (done: number, total: number) => string;
  cancel: string;
  clear: string;
  remove: (name: string) => string;
  retry: (name: string) => string;
}

const LABELS: DropzoneLabels = {
  drop: 'Drop files here or ',
  browse: 'browse',
  dropping: (n) => `Drop to upload ${n} ${n === 1 ? 'file' : 'files'}`,
  waiting: 'Waiting…',
  uploading: (pct, s) => (s === undefined ? `${pct}%` : `${pct}% · ${s} s left`),
  count: (done, total) => `${done} of ${total} uploaded`,
  cancel: 'Cancel',
  clear: 'Clear',
  remove: (name) => `Remove ${name}`,
  retry: (name) => `Retry ${name}`,
};

/**
 * Figma pattern "Dropzone" (`<div dsDropzone>`): an area to drop files on or browse for them (`added`), with the types
 * and the size limit under it (`hint`). It lights up while files hang over it; every file (`files`) gets a row
 * (Attachment) with its type, size and a bar while it uploads; a failed one says why and offers Retry (`retried`);
 * the footer counts what is done with Cancel (`cancelled`) or Clear (`cleared`).
 *
 *     <div dsDropzone [files]="files()" hint="PDF, PNG, JPG and more · up to 25 MB each" (added)="upload($event)"></div>
 */
@Component({
  selector: 'div[dsDropzone]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAttachment, DsAttachmentAction, DsButton, DsIcon, DsProgress, DsSpinner],
  host: { class: 'ds-dropzone', '[attr.files]': 'null', '[attr.hint]': 'null', '[attr.accept]': 'null', '[attr.dragging]': 'null', '[attr.labels]': 'null' },
  template: `
    <div class="ds-dropzone__top">
      <div
        [class]="hanging() !== null ? 'ds-dropzone__area ds-dropzone__area--over' : 'ds-dropzone__area'"
        (dragenter)="enter($event)"
        (dragover)="over($event)"
        (dragleave)="leave()"
        (drop)="drop($event)"
      >
        <span class="ds-dropzone__icon" aria-hidden="true">${riUploadCloud2Line}</span>
        @if (hanging() !== null) {
          <p class="ds-dropzone__title" aria-live="polite">{{ t().dropping(hanging()!) }}</p>
          @if (dragging() !== undefined) {
            <p class="ds-dropzone__hint">{{ dragging()!.join(', ') }}</p>
          }
        } @else {
          <p class="ds-dropzone__title">{{ t().drop }}<button type="button" class="ds-dropzone__browse" [attr.aria-describedby]="hint() !== undefined ? hintId : null" (click)="picker()?.nativeElement?.click()">{{ t().browse }}</button></p>
          @if (hint() !== undefined) {
            <p class="ds-dropzone__hint" [id]="hintId">{{ hint() }}</p>
          }
        }
        <input #fileInput class="ds-dropzone__input" type="file" multiple [attr.accept]="accept() ?? null" tabindex="-1" aria-hidden="true" (change)="picked($event)" />
      </div>
    </div>
    @if (files().length > 0) {
      <ul class="ds-dropzone__files">
        @for (file of files(); track file.id) {
          <li class="ds-dropzone__file">
            <div dsAttachment [title]="file.name" [state]="stateOf(file)" [description]="size(file)" [uploadingLabel]="file.status === 'waiting' ? t().waiting : t().uploading(file.progress ?? 0, file.secondsLeft)" [error]="file.error">
              @if (file.status === 'failed' && file.retry) {
                <button dsAttachmentAction type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().retry(file.name)" (click)="retried.emit(file.id)">${riRefreshLineIcon}</button>
              }
              <button dsAttachmentAction type="button" dsButton variant="ghost" size="xs" [attr.aria-label]="t().remove(file.name)" (click)="removed.emit(file.id)">${riCloseLineIcon}</button>
            </div>
            @if (file.status === 'uploading' || file.status === 'waiting') {
              <div class="ds-dropzone__progress">
                <div dsProgress [value]="file.status === 'waiting' ? 0 : (file.progress ?? 0)" [valueLabel]="false" [aria-label]="file.name"></div>
              </div>
            }
          </li>
        }
      </ul>
      <div class="ds-dropzone__separator"></div>
      <div class="ds-dropzone__footer">
        @if (counts().running > 0) {
          <span dsSpinner size="sm" decorative class="ds-dropzone__status ds-dropzone__status--running"></span>
        } @else if (counts().failed > 0) {
          <span class="ds-dropzone__status ds-dropzone__status--failed" aria-hidden="true"></span>
        } @else {
          <span class="ds-dropzone__status ds-dropzone__status--done" aria-hidden="true">${riCheckLine}</span>
        }
        <p class="ds-dropzone__count" aria-live="polite">{{ t().count(counts().done, counts().total) }}</p>
        <span class="ds-dropzone__spacer"></span>
        @if (counts().running > 0) {
          <button type="button" dsButton variant="outline" size="sm" (click)="cancelled.emit()">{{ t().cancel }}</button>
        } @else {
          <button type="button" dsButton variant="outline" size="sm" (click)="cleared.emit()">{{ t().clear }}</button>
        }
      </div>
    }
  `,
})
export class DsDropzone {
  readonly files = input<DropzoneFile[]>([]);
  /** The types and the limit: "PDF, PNG, JPG and more · up to 25 MB each". */
  readonly hint = input<string>();
  /** The file picker's `accept`. */
  readonly accept = input<string>();
  /** Figma "Dragging over", for a still picture: the names of the files hanging over it. */
  readonly dragging = input<string[]>();
  readonly labels = input<Partial<DropzoneLabels>>({});
  /** Files dropped or picked (check them with `fileProblem` from ds-core, then start their upload). */
  readonly added = output<File[]>();
  readonly removed = output<string>();
  readonly retried = output<string>();
  readonly cancelled = output<void>();
  readonly cleared = output<void>();

  protected readonly t = computed<DropzoneLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly hintId = uniqueId('ds-dropzone-hint');
  protected readonly picker = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly overCount = signal<number | null>(null);
  private depth = 0;
  protected readonly hanging = computed(() => (this.dragging() !== undefined ? this.dragging()!.length : this.overCount()));
  protected readonly counts = computed(() => uploadCounts(this.files()));

  protected stateOf(file: DropzoneFile) {
    return file.status === 'uploading' || file.status === 'waiting' ? 'uploading' : file.status === 'failed' ? 'error' : 'done';
  }

  protected size(file: DropzoneFile) {
    return formatFileSize(file.size);
  }

  protected enter(event: DragEvent) {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    this.depth += 1;
    this.overCount.set(event.dataTransfer.items.length);
  }

  protected over(event: DragEvent) {
    if (event.dataTransfer?.types.includes('Files')) event.preventDefault();
  }

  protected leave() {
    this.depth = Math.max(0, this.depth - 1);
    if (this.depth === 0) this.overCount.set(null);
  }

  protected drop(event: DragEvent) {
    event.preventDefault();
    this.depth = 0;
    this.overCount.set(null);
    const dropped = Array.from(event.dataTransfer?.files ?? []);
    if (dropped.length) this.added.emit(dropped);
  }

  protected picked(event: Event) {
    const target = event.target as HTMLInputElement;
    const files = Array.from(target.files ?? []);
    if (files.length) this.added.emit(files);
    target.value = '';
  }
}
