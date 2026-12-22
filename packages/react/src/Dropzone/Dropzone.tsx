import { formatFileSize, uploadCounts, type UploadStatus } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiRefreshLine, RiUploadCloud2Line } from '@remixicon/react';
import { useId, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { Attachment } from '../Attachment/Attachment';
import { Button } from '../Button/Button';
import { Progress } from '../Progress/Progress';
import { Spinner } from '../Spinner/Spinner';

// Styles live in @helloantek/ds-css (classes ds-dropzone*); this component renders the markup. Sizes and counts come
// from ds-core (uploads.ts), shared with the Angular adapter. Uploading is yours: pass each file's status and progress.

export interface DropzoneFile {
  id: string;
  name: string;
  /** Bytes. */
  size: number;
  status: UploadStatus;
  /** While uploading: 0 to 100. */
  progress?: number;
  /** While uploading: seconds left ("4 s left"). */
  secondsLeft?: number;
  /** When failed: why ("Connection lost", "Too large – max 25 MB"). */
  error?: ReactNode;
  /** When failed: offer Retry (not for a file that can never go up, like one too large). */
  retry?: boolean;
}

export interface DropzoneLabels {
  /** "Drop files here or " before the browse button. */
  drop: string;
  browse: string;
  /** While files hang over it: "Drop to upload 2 files". */
  dropping: (count: number) => string;
  waiting: string;
  uploading: (percent: number, secondsLeft?: number) => string;
  /** The footer: "2 of 4 uploaded". */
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

export interface DropzoneProps {
  /** The uploads, in the order they were added. */
  files?: DropzoneFile[];
  /** Files dropped or picked (filter them with `fileProblem` from ds-core, then start their upload). */
  onFiles?: (files: File[]) => void;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  /** The footer's Cancel while anything runs. */
  onCancel?: () => void;
  /** The footer's Clear once nothing runs. */
  onClear?: () => void;
  /** The line under the drop text: the types and the limit ("PDF, PNG, JPG and more · up to 25 MB each"). */
  hint?: ReactNode;
  /** The file picker's `accept` (".pdf,.png,image/*"). */
  accept?: string;
  /** Figma "Dragging over", for a still picture: the names of the files hanging over it. */
  dragging?: string[];
  labels?: Partial<DropzoneLabels>;
  className?: string;
}

/**
 * An area to drop files on or browse for them, with the types and the size limit under it. It lights up while files
 * hang over it; every file gets a row (Attachment) with its type, size and a bar while it uploads; a failed one says
 * why and offers Retry; the footer counts what is done.
 */
export function Dropzone({ files = [], onFiles, onRemove, onRetry, onCancel, onClear, hint, accept, dragging, labels = {}, className }: DropzoneProps) {
  const t = { ...LABELS, ...labels };
  const inputRef = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [over, setOver] = useState<number | null>(null);
  const depth = useRef(0);
  const hanging = dragging !== undefined ? dragging.length : over;
  const counts = uploadCounts(files);

  const onDragEnter = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    depth.current += 1;
    setOver(e.dataTransfer.items.length);
  };
  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setOver(null);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setOver(null);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) onFiles?.(dropped);
  };

  return (
    <div className={['ds-dropzone', className].filter(Boolean).join(' ')}>
      <div className="ds-dropzone__top">
        <div
          className={['ds-dropzone__area', hanging !== null && 'ds-dropzone__area--over'].filter(Boolean).join(' ')}
          onDragEnter={onDragEnter}
          onDragOver={(e) => e.dataTransfer.types.includes('Files') && e.preventDefault()}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          <span className="ds-dropzone__icon" aria-hidden>
            <RiUploadCloud2Line />
          </span>
          {hanging !== null ? (
            <>
              <p className="ds-dropzone__title" aria-live="polite">
                {t.dropping(hanging)}
              </p>
              {dragging !== undefined && <p className="ds-dropzone__hint">{dragging.join(', ')}</p>}
            </>
          ) : (
            <>
              <p className="ds-dropzone__title">
                {t.drop}
                <button type="button" className="ds-dropzone__browse" aria-describedby={hint !== undefined ? hintId : undefined} onClick={() => inputRef.current?.click()}>
                  {t.browse}
                </button>
              </p>
              {hint !== undefined && (
                <p className="ds-dropzone__hint" id={hintId}>
                  {hint}
                </p>
              )}
            </>
          )}
          <input
            ref={inputRef}
            className="ds-dropzone__input"
            type="file"
            multiple
            accept={accept}
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const picked = Array.from(e.currentTarget.files ?? []);
              if (picked.length) onFiles?.(picked);
              e.currentTarget.value = '';
            }}
          />
        </div>
      </div>
      {files.length > 0 && (
        <>
          <ul className="ds-dropzone__files">
            {files.map((file) => {
              const running = file.status === 'uploading' || file.status === 'waiting';
              const pct = file.progress ?? 0;
              return (
                <li key={file.id} className="ds-dropzone__file">
                  <Attachment
                    title={file.name}
                    state={running ? 'uploading' : file.status === 'failed' ? 'error' : 'done'}
                    description={formatFileSize(file.size)}
                    uploadingLabel={file.status === 'waiting' ? t.waiting : t.uploading(pct, file.secondsLeft)}
                    error={file.error}
                    actions={
                      <>
                        {file.status === 'failed' && file.retry && <Button variant="ghost" size="xs" icon={<RiRefreshLine />} aria-label={t.retry(file.name)} onClick={() => onRetry?.(file.id)} />}
                        <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.remove(file.name)} onClick={() => onRemove?.(file.id)} />
                      </>
                    }
                  />
                  {running && (
                    <div className="ds-dropzone__progress">
                      <Progress value={file.status === 'waiting' ? 0 : pct} valueLabel={false} aria-label={file.name} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="ds-dropzone__separator" />
          <div className="ds-dropzone__footer">
            {counts.running > 0 ? (
              <Spinner size="sm" decorative className="ds-dropzone__status ds-dropzone__status--running" />
            ) : counts.failed > 0 ? (
              <span className="ds-dropzone__status ds-dropzone__status--failed" aria-hidden />
            ) : (
              <span className="ds-dropzone__status ds-dropzone__status--done" aria-hidden>
                <RiCheckLine />
              </span>
            )}
            <p className="ds-dropzone__count" aria-live="polite">
              {t.count(counts.done, counts.total)}
            </p>
            <span className="ds-dropzone__spacer" />
            {counts.running > 0 ? (
              <Button variant="outline" size="sm" onClick={onCancel}>
                {t.cancel}
              </Button>
            ) : (
              <Button variant="outline" size="sm" onClick={onClear}>
                {t.clear}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
