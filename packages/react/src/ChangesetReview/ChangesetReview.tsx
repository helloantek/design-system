import { changesetCount, changesetFileCount, type ChangesetCount, type ChangesetFileCount, type HunkVerdict } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowGoBackLine, RiArrowRightSLine, RiCheckLine, RiCloseLine, RiFileCodeLine, RiFileTextLine, RiGitBranchLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';

// Styles live in @helloantek/ds-css (classes ds-changeset*); this component renders the markup. The files and their
// verdicts are yours: `onDecide` reports Accept, Reject and Undo, `onReasonChange` a rejected hunk's reason, and
// `onApply`, `onRejectRest`, `onSendBack` and `onUndo` the footer and the applied line.

export type { ChangesetCount, ChangesetFileCount, HunkVerdict };

export type ChangesetReviewStatus = 'reviewing' | 'applied';

/** A line of a hunk: unchanged, added or removed. */
export interface ChangesetLine {
  type: 'context' | 'added' | 'removed';
  text: string;
}

export interface ChangesetHunk {
  id: string;
  /** Its range and context: "@@ -12,6 +12,7 @@ export function lineVat". */
  range: string;
  lines: ChangesetLine[];
  verdict?: HunkVerdict;
  /** Rejected only: why, for the agent. */
  reason?: string;
}

export interface ChangesetFile {
  id: string;
  /** "src/invoice/vat.ts". */
  path: string;
  added: number;
  removed: number;
  hunks: ChangesetHunk[];
  /** The file's icon (16 px, `currentColor`); a text file for .md and .txt, else a code file. */
  icon?: ReactNode;
}

export interface ChangesetReviewLabels {
  title: string;
  files: (n: number) => string;
  /** A file's verdicts: "Not decided", "1 of 2 decided", "Accepted", "1 accepted, 1 rejected". */
  verdicts: (count: ChangesetFileCount) => string;
  /** The footer: "1 of 5 hunks decided", or the verdicts once all are decided. */
  progress: (count: ChangesetCount) => string;
  accept: string;
  reject: string;
  accepted: string;
  rejected: string;
  undo: string;
  reason: string;
  rejectRest: string;
  sendBack: string;
  apply: (accepted: number) => string;
  applied: (count: ChangesetCount) => string;
  mark: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const sumUp = (accepted: number, rejected: number) => [accepted && `${accepted} accepted`, rejected && `${rejected} rejected`].filter(Boolean).join(', ');

const LABELS: ChangesetReviewLabels = {
  title: 'Changeset',
  files: (n) => plural(n, 'file', 'files'),
  verdicts: (c) =>
    c.decided === 0 ? 'Not decided' : c.decided < c.hunks ? `${c.decided} of ${c.hunks} decided` : c.rejected === 0 ? 'Accepted' : c.accepted === 0 ? 'Rejected' : sumUp(c.accepted, c.rejected),
  progress: (c) => (c.decided < c.hunks ? `${c.decided} of ${plural(c.hunks, 'hunk', 'hunks')} decided` : sumUp(c.accepted, c.rejected)),
  accept: 'Accept',
  reject: 'Reject',
  accepted: 'Accepted',
  rejected: 'Rejected',
  undo: 'Undo',
  reason: 'Tell the agent why',
  rejectRest: 'Reject the rest',
  sendBack: 'Send back to the agent',
  apply: (n) => `Apply ${n} accepted`,
  applied: (c) => `Applied ${c.accepted} of ${plural(c.hunks, 'hunk', 'hunks')} in ${plural(c.acceptedFiles, 'file', 'files')}`,
  mark: 'Applied',
};

export interface ChangesetReviewProps {
  /** The agent's branch: "fix/vat-rounding". */
  branch?: string;
  files: ChangesetFile[];
  status?: ChangesetReviewStatus;
  /** Applied only: the commit, "a1b2c3d". */
  commit?: string;
  /** The open file's id (controlled); `null` closes them all. */
  openFile?: string | null;
  defaultOpenFile?: string | null;
  onOpenFileChange?: (id: string | null) => void;
  /** Accept, Reject, or Undo (`undefined`) on a hunk. */
  onDecide?: (hunkId: string, verdict: HunkVerdict | undefined) => void;
  onReasonChange?: (hunkId: string, reason: string) => void;
  onApply?: () => void;
  /** While hunks wait: reject them all. */
  onRejectRest?: () => void;
  /** Once all are decided and some rejected: hand the rejected hunks back to the agent. */
  onSendBack?: () => void;
  /** Applied only. */
  onUndo?: () => void;
  labels?: Partial<ChangesetReviewLabels>;
  className?: string;
}

/**
 * Every file an agent changed, with a decision per hunk. The header sums the files and lines, each file its verdicts
 * and lines; an open file lists its hunks as a diff with Reject and Accept, a decided hunk keeps its verdict with Undo,
 * a rejected one takes a reason. Apply takes the accepted hunks and folds the card to a line with the commit.
 */
export function ChangesetReview({
  branch,
  files,
  status = 'reviewing',
  commit,
  openFile,
  defaultOpenFile = null,
  onOpenFileChange,
  onDecide,
  onReasonChange,
  onApply,
  onRejectRest,
  onSendBack,
  onUndo,
  labels,
  className,
}: ChangesetReviewProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const count = changesetCount(files);
  const [ownOpen, setOwnOpen] = useState(defaultOpenFile);
  const open = openFile !== undefined ? openFile : ownOpen;
  const toggle = (fileId: string) => {
    const next = open === fileId ? null : fileId;
    setOwnOpen(next);
    onOpenFileChange?.(next);
  };

  const ref = useRef<HTMLElement>(null);
  // Focus follows a decision to the control that takes its place: Undo after Accept or Reject, Accept after Undo, and
  // between Apply and the applied line's Undo.
  const follow = useRef<string | null>(null);
  useEffect(() => {
    if (follow.current === null) return;
    const target = ref.current?.querySelector<HTMLElement>(follow.current);
    if (target) {
      follow.current = null;
      target.focus();
    }
  });
  const hunkId = (hunk: string) => `${id}-hunk-${hunk}`;
  const decide = (hunk: string, verdict: HunkVerdict | undefined) => {
    follow.current = `[id="${hunkId(hunk)}"] .ds-changeset__hunk-header > .ds-button:last-child`;
    onDecide?.(hunk, verdict);
  };
  const classes = ['ds-changeset', `ds-changeset--${status}`, className].filter(Boolean).join(' ');

  if (status === 'applied') {
    return (
      <section ref={ref} aria-label={t.title} className={classes}>
        <div className="ds-changeset__line-applied">
          <span className="ds-changeset__mark" role="img" aria-label={t.mark}>
            <RiCheckLine aria-hidden />
          </span>
          <p className="ds-changeset__summary" role="status">
            {t.applied(count)}
          </p>
          {commit !== undefined && <code className="ds-changeset__commit">{commit}</code>}
          <Button
            variant="ghost"
            size="xs"
            leadingIcon={<RiArrowGoBackLine />}
            onClick={() => {
              follow.current = '.ds-changeset__footer > .ds-button:last-child';
              onUndo?.();
            }}
          >
            {t.undo}
          </Button>
        </div>
      </section>
    );
  }

  const done = count.decided === count.hunks;
  return (
    <section ref={ref} aria-labelledby={`${id}-title`} className={classes}>
      <div className="ds-changeset__header">
        <RiGitBranchLine aria-hidden />
        <h3 id={`${id}-title`} className="ds-changeset__title">
          {t.title}
        </h3>
        {branch !== undefined && <span className="ds-changeset__branch">{branch}</span>}
        <span className="ds-changeset__count">{t.files(count.files)}</span>
        <span className="ds-changeset__added">+{count.added}</span>
        <span className="ds-changeset__removed">−{count.removed}</span>
      </div>
      <ul className="ds-changeset__files">
        {files.map((file) => {
          const isOpen = open === file.id;
          return (
            <li key={file.id} className={isOpen ? 'ds-changeset__file ds-changeset__file--open' : 'ds-changeset__file'}>
              <button type="button" className="ds-changeset__toggle" aria-expanded={isOpen} aria-controls={isOpen ? `${id}-file-${file.id}` : undefined} onClick={() => toggle(file.id)}>
                {isOpen ? <RiArrowDownSLine aria-hidden /> : <RiArrowRightSLine aria-hidden />}
                {file.icon ?? (/\.(md|txt)$/i.test(file.path) ? <RiFileTextLine aria-hidden /> : <RiFileCodeLine aria-hidden />)}
                <span className="ds-changeset__path">{file.path}</span>
                <span className="ds-changeset__verdicts">{t.verdicts(changesetFileCount(file))}</span>
                <span className="ds-changeset__added">+{file.added}</span>
                <span className="ds-changeset__removed">−{file.removed}</span>
              </button>
              {isOpen && (
                <div className="ds-changeset__hunks" id={`${id}-file-${file.id}`}>
                  {file.hunks.map((hunk) => (
                    <div key={hunk.id} id={hunkId(hunk.id)} className={hunk.verdict ? `ds-changeset__hunk ds-changeset__hunk--${hunk.verdict}` : 'ds-changeset__hunk'} role="group" aria-label={hunk.range}>
                      <div className="ds-changeset__hunk-header">
                        <code className="ds-changeset__range">{hunk.range}</code>
                        {hunk.verdict ? (
                          <>
                            <Badge variant="tint" color={hunk.verdict === 'accepted' ? 'green' : 'red'}>
                              {hunk.verdict === 'accepted' ? t.accepted : t.rejected}
                            </Badge>
                            <Button variant="ghost" size="xs" leadingIcon={<RiArrowGoBackLine />} onClick={() => decide(hunk.id, undefined)}>
                              {t.undo}
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button variant="ghost" size="xs" leadingIcon={<RiCloseLine />} onClick={() => decide(hunk.id, 'rejected')}>
                              {t.reject}
                            </Button>
                            <Button variant="outline" size="xs" leadingIcon={<RiCheckLine />} onClick={() => decide(hunk.id, 'accepted')}>
                              {t.accept}
                            </Button>
                          </>
                        )}
                      </div>
                      <div className="ds-changeset__lines">
                        {hunk.lines.map((line, i) => (
                          <div key={i} className={`ds-changeset__line ds-changeset__line--${line.type}`}>
                            <span className="ds-changeset__sign" aria-hidden>
                              {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                            </span>
                            <code className="ds-changeset__code">
                              {line.type !== 'context' && <span className="ds-changeset__status">{line.type === 'added' ? 'Added: ' : 'Removed: '}</span>}
                              {line.text}
                            </code>
                          </div>
                        ))}
                      </div>
                      {hunk.verdict === 'rejected' && (
                        <div className="ds-changeset__why">
                          <Input aria-label={t.reason} placeholder={t.reason} value={hunk.reason ?? ''} onChange={(event) => onReasonChange?.(hunk.id, event.currentTarget.value)} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <div className="ds-changeset__footer">
        <p className="ds-changeset__progress">{t.progress(count)}</p>
        {!done ? (
          <Button variant="ghost" size="sm" onClick={onRejectRest}>
            {t.rejectRest}
          </Button>
        ) : (
          count.rejected > 0 && (
            <Button variant="ghost" size="sm" onClick={onSendBack}>
              {t.sendBack}
            </Button>
          )
        )}
        <Button
          size="sm"
          disabled={count.accepted === 0}
          onClick={() => {
            follow.current = '.ds-changeset__line-applied .ds-button';
            onApply?.();
          }}
        >
          {t.apply(count.accepted)}
        </Button>
      </div>
    </section>
  );
}
