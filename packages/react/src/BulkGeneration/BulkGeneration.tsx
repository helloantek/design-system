import { bulkAppliedNote, bulkProgress, bulkReview, insertColumn, instructionSegments, type BulkGenerationStatus, type BulkRowStatus } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiArrowRightLine, RiCheckLine, RiErrorWarningLine, RiPauseLine, RiPlayLine, RiQuillPenAiLine, RiRefreshLine } from '@remixicon/react';
import { useId, useRef, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Select, type SelectOption } from '../Select';
import { Spinner } from '../Spinner';
import { useControlled } from '../internal/useControlled';
import { withRef } from '../internal/withRef';

// Styles live in @helloantek/ds-css (classes ds-bulk-generation*). The component shows a bulk run; writing the rows is
// yours: pass each row's status and new text as they change.

export type { BulkGenerationStatus, BulkRowStatus };

export interface BulkGenerationRow {
  id: string;
  /** "Oak shelf unit"; its first letter fills the thumbnail. */
  name: string;
  /** Muted text after the name: "SKU 1042 · Furniture". */
  meta?: string;
  /** The current text. */
  before?: string;
  /** The new text (while running, what is written so far). */
  after?: string;
  status: BulkRowStatus;
  /** Why it failed: "No answer in 60 s". */
  error?: string;
}

export interface BulkGenerationLabels {
  rows: string;
  target: string;
  instruction: string;
  insertColumn: string;
  preview: (count: number) => string;
  tryAgain: string;
  generate: (count: number) => string;
  pause: string;
  resume: string;
  cancel: string;
  paused: string;
  applied: string;
  retry: string;
  retryFailed: (count: number) => string;
  done: (count: number) => string;
  failed: (count: number) => string;
  legend: Record<BulkRowStatus, string>;
  keepAll: string;
  keep: (name: string) => string;
  reviewNote: string;
  discard: string;
  apply: (count: number) => string;
  undo: string;
  saved: (count: number) => string;
  live: (progress: { done: number; failed: number; total: number }) => string;
}

const LABELS: BulkGenerationLabels = {
  rows: 'Rows',
  target: 'Write into',
  instruction: 'Instruction for every row',
  insertColumn: 'Insert a column:',
  preview: (n) => `Preview on ${n} ${n === 1 ? 'row' : 'rows'} · nothing is saved yet`,
  tryAgain: 'Try again',
  generate: (n) => `Generate ${n}`,
  pause: 'Pause',
  resume: 'Resume',
  cancel: 'Cancel',
  paused: 'Paused',
  applied: 'Applied',
  retry: 'Retry',
  retryFailed: (n) => `Retry ${n} failed`,
  done: (n) => `${n} done`,
  failed: (n) => `${n} failed`,
  legend: { done: 'Done', running: 'Running', failed: 'Failed', queued: 'Waiting' },
  keepAll: 'Keep all',
  keep: (name) => `Keep ${name}`,
  reviewNote: 'Old text stays until you apply',
  discard: 'Discard all',
  apply: (n) => `Apply ${n}`,
  undo: 'Undo',
  saved: (n) => `${n} ${n === 1 ? 'row' : 'rows'} saved`,
  live: ({ done, failed, total }) => `${done} of ${total} done${failed ? `, ${failed} failed` : ''}`,
};

export interface BulkGenerationProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  ref?: Ref<HTMLElement>;
  /** Figma State: setup, running, paused, review or applied. */
  status: BulkGenerationStatus;
  /** "Product descriptions". */
  title: string;
  /** Under the title: "40 products · Spring catalogue". */
  meta?: ReactNode;
  /** The tile's icon; Remix quill-pen-ai by default. */
  icon?: ReactNode;
  /** Every row of the run, in order: the map, the counts and review read them all. */
  rows: BulkGenerationRow[];
  /** Ids of the rows listed, in that order (set up: the preview rows); every row by default. */
  visible?: string[];
  /** What a written row costs, for the running cost: 0.02. */
  costPerRow?: number;
  /** After the counts: "about 2 min left", "paused at 11:20". */
  eta?: string;
  /** Set up: the row sets to write (Figma "Rows"). */
  rowSets?: SelectOption[];
  rowSet?: string;
  defaultRowSet?: string;
  onRowSetChange?: (value: string) => void;
  /** Set up: the fields it can write into (Figma "Write into"); a field AI can't write is `disabled`. */
  targets?: SelectOption[];
  target?: string;
  defaultTarget?: string;
  onTargetChange?: (value: string) => void;
  /** The instruction for every row, with {Column} marks. */
  instruction?: string;
  defaultInstruction?: string;
  onInstructionChange?: (value: string) => void;
  /** Set up: the columns Insert a column offers. */
  columns?: string[];
  /** Set up, in the footer: "40 rows · about $0.80 and 3 min". */
  estimate?: string;
  /** Opens the Write into menu (Figma's Write into frame). */
  defaultTargetOpen?: boolean;
  onTryAgain?: () => void;
  onGenerate?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  /** Retry on a failed row. */
  onRetry?: (id: string) => void;
  /** Review: Retry N failed. */
  onRetryFailed?: () => void;
  /** Review: the done rows dropped from Apply. */
  dropped?: string[];
  defaultDropped?: string[];
  onDroppedChange?: (dropped: string[]) => void;
  /** Review: Apply, with the ids of the rows kept. */
  onApply?: (kept: string[]) => void;
  onDiscard?: () => void;
  onUndo?: () => void;
  /** Applied, after the count: "$0.78 · 3 min 40 s". */
  appliedMeta?: string;
  labels?: Partial<BulkGenerationLabels>;
}

/** The instruction with its {column} marks in violet. */
function Marked({ text }: { text: string }) {
  return (
    <>
      {instructionSegments(text).map((s, i) => (
        <span key={i} className={s.column ? 'ds-bulk-generation__mark' : undefined}>
          {s.text}
        </span>
      ))}
    </>
  );
}

export const BulkGeneration = withRef(function BulkGeneration({
  ref,
  status,
  title,
  meta,
  icon,
  rows,
  visible,
  costPerRow = 0,
  eta,
  rowSets = [],
  rowSet,
  defaultRowSet,
  onRowSetChange,
  targets = [],
  target,
  defaultTarget,
  onTargetChange,
  instruction: instructionProp,
  defaultInstruction = '',
  onInstructionChange,
  columns = [],
  estimate,
  defaultTargetOpen,
  onTryAgain,
  onGenerate,
  onPause,
  onResume,
  onCancel,
  onRetry,
  onRetryFailed,
  dropped: droppedProp,
  defaultDropped = [],
  onDroppedChange,
  onApply,
  onDiscard,
  onUndo,
  appliedMeta,
  labels,
  className,
  ...rest
}: BulkGenerationProps) {
  const t = { ...LABELS, ...labels, legend: { ...LABELS.legend, ...labels?.legend } };
  const titleId = useId();
  const keepId = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [instruction, setInstruction] = useControlled(instructionProp, defaultInstruction, onInstructionChange);
  const [dropped, setDropped] = useControlled(droppedProp, defaultDropped, onDroppedChange);
  const progress = bulkProgress(
    rows.map((r) => r.status),
    costPerRow,
  );
  const review = bulkReview(rows, dropped);
  const shown = visible ? visible.flatMap((id) => rows.filter((r) => r.id === id)) : rows;
  const setup = status === 'setup';
  const run = status === 'running' || status === 'paused';

  const insert = (column: string) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? instruction.length;
    const end = el?.selectionEnd ?? instruction.length;
    const next = insertColumn(instruction, start, end, column);
    setInstruction(next.text);
    // The caret goes after the mark once the new text is in.
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(next.caret, next.caret);
    });
  };

  const keepAll = (keep: boolean) => setDropped(keep ? [] : rows.filter((r) => r.status === 'done').map((r) => r.id));
  const keep = (id: string, on: boolean) => setDropped(on ? dropped.filter((d) => d !== id) : [...dropped, id]);

  const header = (
    <div className="ds-bulk-generation__header">
      <span className="ds-bulk-generation__icon" aria-hidden>
        {icon ?? <RiQuillPenAiLine />}
      </span>
      <div className="ds-bulk-generation__name">
        <div className="ds-bulk-generation__title">
          <h3 className="ds-bulk-generation__heading" id={titleId}>
            {title}
          </h3>
          {status === 'paused' && <Badge>{t.paused}</Badge>}
          {status === 'applied' && (
            <Badge variant="tint" color="green">
              {t.applied}
            </Badge>
          )}
        </div>
        {meta !== undefined && <p className="ds-bulk-generation__meta">{meta}</p>}
      </div>
      {status === 'running' && onPause && (
        <Button variant="outline" size="sm" leadingIcon={<RiPauseLine />} onClick={onPause}>
          {t.pause}
        </Button>
      )}
      {status === 'paused' && onResume && (
        <Button size="sm" leadingIcon={<RiPlayLine />} onClick={onResume}>
          {t.resume}
        </Button>
      )}
      {run && onCancel && (
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t.cancel}
        </Button>
      )}
      {status === 'review' && review.failed > 0 && onRetryFailed && (
        <Button variant="outline" size="sm" leadingIcon={<RiRefreshLine />} onClick={onRetryFailed}>
          {t.retryFailed(review.failed)}
        </Button>
      )}
      {status === 'applied' && onUndo && (
        <Button variant="outline" size="sm" leadingIcon={<RiArrowGoBackLine />} onClick={onUndo}>
          {t.undo}
        </Button>
      )}
    </div>
  );

  const list = shown.length > 0 && status !== 'applied' && (
    <ul className="ds-bulk-generation__rows">
      {shown.map((row) => {
        const isDropped = dropped.includes(row.id);
        const streaming = run && row.status === 'running';
        return (
          <li key={row.id} className={streaming ? 'ds-bulk-generation__row ds-bulk-generation__row--running' : 'ds-bulk-generation__row'}>
            {status === 'review' && (
              <span className="ds-bulk-generation__check">
                {row.status === 'done' && <Checkbox checked={!isDropped} onCheckedChange={(on) => keep(row.id, on)} aria-label={t.keep(row.name)} />}
              </span>
            )}
            <span className="ds-bulk-generation__thumb" aria-hidden>
              {row.name.charAt(0).toUpperCase()}
            </span>
            <div className="ds-bulk-generation__text">
              <div className="ds-bulk-generation__top">
                <span className="ds-bulk-generation__row-name">{row.name}</span>
                {row.meta !== undefined && <span className="ds-bulk-generation__row-meta">{row.meta}</span>}
                {!setup && row.status === 'done' && (
                  <span className="ds-bulk-generation__status">
                    <RiCheckLine aria-hidden />
                    <span className="ds-bulk-generation__live">{t.legend.done}</span>
                  </span>
                )}
                {streaming && (
                  <span className="ds-bulk-generation__status">
                    <Spinner label={t.legend.running} />
                  </span>
                )}
              </div>
              {row.before !== undefined && <p className="ds-bulk-generation__before">{row.before}</p>}
              {row.status === 'failed' && !setup ? (
                <p className="ds-bulk-generation__error">
                  <RiErrorWarningLine aria-hidden />
                  <span>{row.error ?? t.legend.failed}</span>
                  {onRetry && (
                    <Button variant="ghost" size="xs" leadingIcon={<RiRefreshLine />} onClick={() => onRetry(row.id)}>
                      {t.retry}
                    </Button>
                  )}
                </p>
              ) : (
                row.after !== undefined && (
                  <p className={streaming ? 'ds-bulk-generation__new ds-bulk-generation__new--streaming' : 'ds-bulk-generation__new'}>
                    <RiArrowRightLine aria-hidden />
                    <span className={['ds-bulk-generation__after', status === 'review' && isDropped && 'ds-bulk-generation__after--dropped', streaming && 'ds-bulk-generation__after--shimmer'].filter(Boolean).join(' ')}>{row.after}</span>
                  </p>
                )
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );

  const note = status === 'applied' ? bulkAppliedNote(rows, dropped) : null;

  return (
    <section {...rest} ref={ref} aria-labelledby={titleId} className={['ds-bulk-generation', `ds-bulk-generation--${status}`, className].filter(Boolean).join(' ')}>
      {header}
      {setup && (
        <>
          <div className="ds-bulk-generation__form">
            <Select label={t.rows} options={rowSets} value={rowSet} defaultValue={defaultRowSet} onValueChange={onRowSetChange} />
            <Select label={t.target} options={targets} value={target} defaultValue={defaultTarget} onValueChange={onTargetChange} defaultOpen={defaultTargetOpen} />
            <div className="ds-field">
              <label className="ds-field__label" htmlFor={`${titleId}-instruction`}>
                {t.instruction}
              </label>
              <div className="ds-bulk-generation__instruction">
                <textarea ref={inputRef} id={`${titleId}-instruction`} className="ds-textarea ds-bulk-generation__input" value={instruction} onChange={(e) => setInstruction(e.currentTarget.value)} />
                <div className="ds-textarea ds-bulk-generation__marks" aria-hidden>
                  <Marked text={instruction} />
                  {/* A trailing new line still takes a line in the textarea. */}
                  {instruction.endsWith('\n') && ' '}
                </div>
              </div>
              {columns.length > 0 && (
                <div className="ds-bulk-generation__columns">
                  <span>{t.insertColumn}</span>
                  {columns.map((c) => (
                    <button key={c} type="button" className="ds-bulk-generation__column" onClick={() => insert(c)}>
                      <Badge variant="tint" color="violet">{`{${c}}`}</Badge>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          {shown.length > 0 && <p className="ds-bulk-generation__preview">{t.preview(shown.length)}</p>}
        </>
      )}
      {run && (
        <>
          {instruction && (
            <div className="ds-bulk-generation__brief">
              <div className="ds-bulk-generation__well">
                <span className="ds-bulk-generation__well-label">{t.instruction}</span>
                <p>
                  <Marked text={instruction} />
                </p>
              </div>
            </div>
          )}
          <div className="ds-bulk-generation__progress">
            <p className="ds-bulk-generation__stats">
              <span>{t.done(progress.done)}</span>
              {progress.failed > 0 && <span className="ds-bulk-generation__failed">{t.failed(progress.failed)}</span>}
              {costPerRow > 0 && <span>{progress.cost}</span>}
              <span>{progress.percent}%</span>
              {eta && <span>{eta}</span>}
            </p>
            <div className="ds-bulk-generation__map" aria-hidden>
              {rows.map((r) => (
                <span key={r.id} className={`ds-bulk-generation__cell ds-bulk-generation__cell--${r.status}`} />
              ))}
            </div>
            <ul className="ds-bulk-generation__legend" aria-hidden>
              {(['done', 'running', 'failed', 'queued'] as const).map((s) => (
                <li key={s} className="ds-bulk-generation__key">
                  <span className={`ds-bulk-generation__swatch ds-bulk-generation__swatch--${s}`} />
                  {t.legend[s]}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      {status === 'review' && (
        <div className="ds-bulk-generation__keep">
          <Checkbox id={keepId} checked={review.keepAll === true} indeterminate={review.keepAll === 'mixed'} onCheckedChange={keepAll} aria-label={t.keepAll} />
          <label className="ds-bulk-generation__keep-label" htmlFor={keepId}>
            {t.keepAll}
          </label>
          <span className="ds-bulk-generation__keep-count">{review.label}</span>
        </div>
      )}
      {list}
      {status === 'applied' && (
        <div className="ds-bulk-generation__summary">
          <p className="ds-bulk-generation__saved">
            <span className="ds-bulk-generation__done" aria-hidden>
              <RiCheckLine />
            </span>
            <span className="ds-bulk-generation__saved-text">{t.saved(review.kept.length)}</span>
            {appliedMeta && <span className="ds-bulk-generation__saved-meta">{appliedMeta}</span>}
          </p>
          {note && <p>{note}</p>}
        </div>
      )}
      {setup && (
        <div className="ds-bulk-generation__footer">
          <p className="ds-bulk-generation__note">{estimate}</p>
          {onTryAgain && (
            <Button variant="ghost" size="sm" onClick={onTryAgain}>
              {t.tryAgain}
            </Button>
          )}
          {onGenerate && (
            <Button size="sm" onClick={onGenerate}>
              {t.generate(rows.length)}
            </Button>
          )}
        </div>
      )}
      {status === 'review' && (
        <div className="ds-bulk-generation__footer">
          <p className="ds-bulk-generation__note">{t.reviewNote}</p>
          {onDiscard && (
            <Button variant="ghost" size="sm" onClick={onDiscard}>
              {t.discard}
            </Button>
          )}
          {onApply && (
            <Button size="sm" onClick={() => onApply(review.kept)} disabled={review.kept.length === 0}>
              {t.apply(review.kept.length)}
            </Button>
          )}
        </div>
      )}
      <span className="ds-bulk-generation__live" role="status">
        {run ? `${t.live(progress)}${status === 'paused' ? ` · ${t.paused}` : ''}` : ''}
      </span>
    </section>
  );
});
