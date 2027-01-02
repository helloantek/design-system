import { editChanged } from '@helloantek/ds-core';
import { RiArrowLeftSLine, RiArrowRightSLine, RiCheckLine, RiCornerDownLeftLine, RiFileCopyLine, RiPencilLine, RiRefreshLine, RiThumbDownLine, RiThumbUpLine } from '@remixicon/react';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '../Button';
import { Kbd } from '../Kbd';
import { Spinner } from '../Spinner';
import { Textarea } from '../Textarea';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-branch-switcher*); this component renders one exchange and its
// versions. The versions are yours: Send and Retry ask for a new one, which you add (writing) and then answer.

export type BranchRating = 'up' | 'down' | null;

export interface BranchVersion {
  id: string;
  /** What was asked in this version. A string, as it can be edited. */
  message: string;
  /** When it was sent: "2:14 PM", "now". */
  time?: ReactNode;
  /** The message was edited (not the first wording): the time reads "Edited · 2:14 PM". */
  edited?: boolean;
  /** The answer it got. */
  answer?: ReactNode;
  /** The answer as text, for Copy. */
  answerText?: string;
  /** The answer is still being written: a spinner and "Writing a new answer". */
  writing?: boolean;
}

export interface BranchSwitcherLabels {
  region: string;
  previous: string;
  next: string;
  /** "2 / 3". */
  counter: (current: number, total: number) => string;
  /** "Version 2 of 3", for screen readers. */
  versionName: (current: number, total: number) => string;
  /** "Edited · 2:14 PM". */
  edited: (time: ReactNode) => ReactNode;
  copyMessage: string;
  copyAnswer: string;
  answerActions: string;
  copied: string;
  edit: string;
  retry: string;
  good: string;
  bad: string;
  writing: string;
  field: string;
  cancel: string;
  send: string;
}

const LABELS: BranchSwitcherLabels = {
  region: 'Conversation',
  previous: 'Previous version',
  next: 'Next version',
  counter: (c, n) => `${c} / ${n}`,
  versionName: (c, n) => `Version ${c} of ${n}`,
  edited: (time) => <>Edited · {time}</>,
  copyMessage: 'Copy message',
  copyAnswer: 'Copy answer',
  answerActions: 'Answer actions',
  copied: 'Copied',
  edit: 'Edit message',
  retry: 'Retry',
  good: 'Good answer',
  bad: 'Bad answer',
  writing: 'Writing a new answer',
  field: 'Your message',
  cancel: 'Cancel',
  send: 'Send',
};

export interface BranchSwitcherProps {
  /** Every version of the exchange, oldest first. */
  versions: BranchVersion[];
  /** The version shown (0-based); leave out for uncontrolled (the latest). A new version is shown when it arrives. */
  current?: number;
  defaultCurrent?: number;
  onCurrentChange?: (index: number) => void;
  /** The assistant's name above the answer: "Claude". */
  assistant: ReactNode;
  /** Its logo, 16 px. */
  assistantIcon?: ReactNode;
  /** Send an edited message: add a version with it (writing) and answer it. */
  onSend?: (message: string) => void;
  /** Retry the shown version's answer: add a version with the same message. */
  onRetry?: (index: number) => void;
  /** Thumbs up or down on a version's answer. */
  onRate?: (id: string, rating: BranchRating) => void;
  /** The message is a field (Message Edit). */
  defaultEditing?: boolean;
  /** The field's text when it opens (the shown message by default). */
  defaultDraft?: string;
  labels?: Partial<BranchSwitcherLabels>;
  className?: string;
}

/**
 * Figma pattern "Branch Switcher" (with Message Edit): every edit or retry of a message keeps its own answer; ‹ 2 / 3 ›
 * steps between the versions, the message and its answer change together. Edit turns the sent message into a field:
 * Send (or Enter) makes a new version, Esc cancels, and Send stays off until the text changes.
 */
export function BranchSwitcher({ versions, current: currentProp, defaultCurrent, onCurrentChange, assistant, assistantIcon, onSend, onRetry, onRate, defaultEditing = false, defaultDraft, labels, className }: BranchSwitcherProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const last = versions.length - 1;
  const [current, setCurrent] = useControlled(currentProp, defaultCurrent ?? last, onCurrentChange);
  const index = Math.min(Math.max(current, 0), last);
  const shown = versions[index];
  const [editing, setEditing] = useState(defaultEditing);
  const [draft, setDraft] = useState(defaultDraft ?? shown?.message ?? '');
  const [ratings, setRatings] = useState<Record<string, BranchRating>>({});
  const [copied, setCopied] = useState<'message' | 'answer' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const root = useRef<HTMLElement>(null);
  const refocus = useRef<string | null>(null);
  const count = useRef(versions.length);
  useEffect(() => () => clearTimeout(timer.current), []);

  // A new version (Send, Retry) is shown as it arrives.
  useEffect(() => {
    if (versions.length > count.current) setCurrent(versions.length - 1);
    count.current = versions.length;
  }, [versions.length, setCurrent]);

  useEffect(() => {
    const target = refocus.current;
    if (target === null || !root.current) return;
    refocus.current = null;
    root.current.querySelector<HTMLElement>(target)?.focus();
  });

  if (!shown) return null;

  const copy = (what: 'message' | 'answer') => {
    const text = what === 'message' ? shown.message : shown.answerText;
    if (text !== undefined) navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(what);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 2000);
  };

  const rate = (rating: BranchRating) => {
    const next = ratings[shown.id] === rating ? null : rating;
    setRatings((r) => ({ ...r, [shown.id]: next }));
    onRate?.(shown.id, next);
  };

  const startEdit = () => {
    setDraft(shown.message);
    setEditing(true);
    refocus.current = '.ds-branch-switcher__field textarea';
  };

  const stopEdit = () => {
    setEditing(false);
    refocus.current = '.ds-branch-switcher__edit';
  };

  const canSend = editChanged(shown.message, draft);
  const send = () => {
    if (!canSend) return;
    setEditing(false);
    onSend?.(draft.trim());
    refocus.current = '.ds-branch-switcher__edit';
  };

  const fieldKeys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      stopEdit();
    }
  };

  const rating = ratings[shown.id] ?? null;
  const many = versions.length > 1;

  return (
    <section ref={root} aria-label={t.region} className={['ds-branch-switcher', className].filter(Boolean).join(' ')}>
      {editing ? (
        <div className="ds-branch-switcher__message ds-branch-switcher__message--editing">
          <Textarea aria-label={t.field} value={draft} autoFocus={!defaultEditing} className="ds-branch-switcher__field" onChange={(event) => setDraft(event.target.value)} onKeyDown={fieldKeys} />
          <div className="ds-branch-switcher__edit-actions">
            <Button variant="ghost" size="sm" trailingIcon={<Kbd size="sm">Esc</Kbd>} aria-keyshortcuts="Escape" onClick={stopEdit}>
              {t.cancel}
            </Button>
            <Button size="sm" trailingIcon={<Kbd size="sm" variant="inverted" icon={<RiCornerDownLeftLine />} label="Enter" />} aria-keyshortcuts="Enter" disabled={!canSend} onClick={send}>
              {t.send}
            </Button>
          </div>
        </div>
      ) : (
        <div className="ds-branch-switcher__message">
          <p className="ds-branch-switcher__bubble">{shown.message}</p>
          <div className="ds-branch-switcher__meta">
            {shown.time !== undefined && <span className="ds-branch-switcher__time">{shown.edited ? t.edited(shown.time) : shown.time}</span>}
            {many && (
              <span className="ds-branch-switcher__versions" role="group" aria-label={t.versionName(index + 1, versions.length)}>
                <Button variant="ghost" size="xs" icon={<RiArrowLeftSLine />} aria-label={t.previous} className="ds-branch-switcher__previous" disabled={index === 0} onClick={() => {
                  if (index === 1) refocus.current = '.ds-branch-switcher__next';
                  setCurrent(index - 1);
                }} />
                <span className="ds-branch-switcher__counter" aria-live="polite" id={`${id}-counter`}>
                  {t.counter(index + 1, versions.length)}
                </span>
                <Button variant="ghost" size="xs" icon={<RiArrowRightSLine />} aria-label={t.next} className="ds-branch-switcher__next" disabled={index === last} onClick={() => {
                  if (index === last - 1) refocus.current = '.ds-branch-switcher__previous';
                  setCurrent(index + 1);
                }} />
              </span>
            )}
            <Button variant="ghost" size="xs" icon={copied === 'message' ? <RiCheckLine /> : <RiFileCopyLine />} aria-label={copied === 'message' ? t.copied : t.copyMessage} className={copied === 'message' ? 'ds-branch-switcher__copied' : undefined} onClick={() => copy('message')} />
            <Button variant="ghost" size="xs" icon={<RiPencilLine />} aria-label={t.edit} className="ds-branch-switcher__edit" onClick={startEdit} />
          </div>
        </div>
      )}
      <div className="ds-branch-switcher__answer" aria-busy={shown.writing || undefined} inert={editing || undefined}>
        <div className="ds-branch-switcher__assistant">
          {assistantIcon !== undefined && (
            <span className="ds-branch-switcher__icon" aria-hidden="true">
              {assistantIcon}
            </span>
          )}
          {assistant}
        </div>
        {shown.writing ? (
          <div className="ds-branch-switcher__writing">
            <Spinner decorative />
            {t.writing}
          </div>
        ) : (
          <>
            <div className="ds-branch-switcher__text">{shown.answer}</div>
            <div className="ds-branch-switcher__actions" role="group" aria-label={t.answerActions}>
              <Button variant="ghost" size="xs" icon={copied === 'answer' ? <RiCheckLine /> : <RiFileCopyLine />} aria-label={copied === 'answer' ? t.copied : t.copyAnswer} className={copied === 'answer' ? 'ds-branch-switcher__copied' : undefined} onClick={() => copy('answer')} />
              {onRetry && <Button variant="ghost" size="xs" icon={<RiRefreshLine />} aria-label={t.retry} onClick={() => onRetry(index)} />}
              <Button variant="ghost" size="xs" icon={<RiThumbUpLine />} aria-label={t.good} aria-pressed={rating === 'up'} onClick={() => rate('up')} />
              <Button variant="ghost" size="xs" icon={<RiThumbDownLine />} aria-label={t.bad} aria-pressed={rating === 'down'} onClick={() => rate('down')} />
            </div>
          </>
        )}
      </div>
      <span className="ds-branch-switcher__status" role="status">
        {copied ? t.copied : ''}
      </span>
    </section>
  );
}
