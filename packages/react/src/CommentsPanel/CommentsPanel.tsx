import { commentsInTab, editsWaiting, type CommentsTab } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiFilterLine, RiPlayLine, RiQuestionAnswerLine, RiSendPlaneLine } from '@remixicon/react';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Input } from '../Input';
import { Spinner } from '../Spinner';
import { Tabs, TabsList, TabsTrigger } from '../Tabs';

// Styles live in @helloantek/ds-css (classes ds-comments-panel*); this component renders the markup. The comments are
// yours: `onRun` asks the assistant to run an /edit, `onUndo` takes it back, `onSend` hands over a new comment.

export type { CommentsTab };

/** One comment of the panel. */
export interface PanelComment {
  id: string;
  /** Who wrote it. */
  author: { name: string; initials?: string };
  /** "2 min ago". */
  time: ReactNode;
  text: ReactNode;
  /** An /edit comment: the assistant can run it (Run edit). */
  edit?: boolean;
  /** The edit runs (a spinner and "Atlas is editing…") or ran (Applied, with Undo). */
  status?: 'running' | 'applied';
  /** How many changes an applied edit made. */
  changes?: number;
  /** Someone resolved it: it fades back and says who ("Resolved by Jonas"). */
  resolvedBy?: string;
}

export interface CommentsPanelLabels {
  title: string;
  close: string;
  filter: string;
  tabs: string;
  all: string;
  questions: string;
  edits: string;
  edit: string;
  run: string;
  running: (assistant: string) => string;
  applied: (changes?: number) => string;
  undo: string;
  resolvedBy: (who: string) => string;
  empty: Record<CommentsTab, { title: string; text: string }>;
  comment: string;
  placeholder: string;
  send: string;
}

const LABELS: CommentsPanelLabels = {
  title: 'Comments',
  close: 'Close',
  filter: 'Filter',
  tabs: 'Show',
  all: 'All',
  questions: 'Questions',
  edits: 'Edits',
  edit: '/edit',
  run: 'Run edit',
  running: (assistant) => `${assistant} is editing…`,
  applied: (changes) => (changes === undefined ? 'Applied' : `Applied · ${changes} ${changes === 1 ? 'change' : 'changes'}`),
  undo: 'Undo',
  resolvedBy: (who) => `Resolved by ${who}`,
  empty: {
    all: { title: 'No comments yet', text: 'Comments on this page show up here.' },
    questions: { title: 'No questions yet', text: 'Questions people ask on this page show up here.' },
    edits: { title: 'No edits yet', text: 'Start a comment with /edit to have it made for you.' },
  },
  comment: 'Comment',
  placeholder: 'Add a comment or /edit…',
  send: 'Send',
};

export interface CommentsPanelProps {
  /** The comments, newest first. */
  comments: PanelComment[];
  /** The tab shown. Controlled. */
  tab?: CommentsTab;
  defaultTab?: CommentsTab;
  onTabChange?: (tab: CommentsTab) => void;
  /** The assistant that runs edits: "Atlas". */
  assistant?: string;
  /** Run edit was pressed on an /edit comment. */
  onRun?: (comment: string) => void;
  /** Undo was pressed on an applied edit. */
  onUndo?: (comment: string) => void;
  /** Shows the filter button next to the tabs. */
  onFilter?: () => void;
  /** Shows Close (×) in the header. */
  onClose?: () => void;
  /** The comment being written. Controlled. */
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (draft: string) => void;
  /** A comment was sent (Enter or Send); the draft empties. `parseEditCommand` tells an /edit apart. */
  onSend?: (text: string) => void;
  labels?: Partial<CommentsPanelLabels>;
  className?: string;
}

const TABS: CommentsTab[] = ['all', 'questions', 'edits'];

/**
 * A sidebar of comments next to a document: tabs for all, questions and edits (the count says how many edits wait),
 * every comment with who and when. An /edit comment can be run by the assistant; it shows that it is running and then
 * what it changed, with Undo. Resolved comments fade back, and a composer sits at the bottom.
 */
export function CommentsPanel({
  comments,
  tab: tabProp,
  defaultTab = 'all',
  onTabChange,
  assistant = 'Atlas',
  onRun,
  onUndo,
  onFilter,
  onClose,
  draft: draftProp,
  defaultDraft = '',
  onDraftChange,
  onSend,
  labels,
  className,
}: CommentsPanelProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [ownTab, setOwnTab] = useState(defaultTab);
  const tab = tabProp ?? ownTab;
  const [ownDraft, setOwnDraft] = useState(defaultDraft);
  const draft = draftProp ?? ownDraft;
  const shown = commentsInTab(comments, tab);
  const waiting = editsWaiting(comments);

  const setTab = (next: string) => {
    const value = next as CommentsTab;
    if (tabProp === undefined) setOwnTab(value);
    onTabChange?.(value);
  };
  const setDraft = (next: string) => {
    if (draftProp === undefined) setOwnDraft(next);
    onDraftChange?.(next);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSend?.(text);
    setDraft('');
  };

  return (
    <section className={['ds-comments-panel', className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title`}>
      <div className="ds-comments-panel__header">
        <h3 className="ds-comments-panel__title" id={`${id}-title`}>
          {t.title}
        </h3>
        {onClose && <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.close} onClick={onClose} />}
      </div>
      <div className="ds-comments-panel__tabs">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label={t.tabs}>
            {TABS.map((value) => (
              <TabsTrigger key={value} value={value} count={value === 'edits' && waiting > 0 ? waiting : undefined}>
                {t[value]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {onFilter && <Button variant="ghost" size="xs" icon={<RiFilterLine />} aria-label={t.filter} onClick={onFilter} />}
      </div>
      {shown.length ? (
        <ol className="ds-comments-panel__feed" aria-label={t[tab]}>
          {shown.map((comment) => (
            <li key={comment.id} className={['ds-comments-panel__comment', comment.resolvedBy !== undefined && 'ds-comments-panel__comment--resolved'].filter(Boolean).join(' ')}>
              <Avatar size="sm" initials={comment.author.initials} />
              <div className="ds-comments-panel__body">
                <div className="ds-comments-panel__head">
                  <span className="ds-comments-panel__author">{comment.author.name}</span>
                  {comment.edit && (
                    <Badge variant="tint" color="neutral">
                      {t.edit}
                    </Badge>
                  )}
                  <span className="ds-comments-panel__time">{comment.time}</span>
                </div>
                <p className="ds-comments-panel__text">{comment.text}</p>
                {comment.edit && comment.status === undefined && onRun && (
                  <Button variant="outline" size="xs" leadingIcon={<RiPlayLine />} onClick={() => onRun(comment.id)}>
                    {t.run}
                  </Button>
                )}
                {comment.edit && comment.status === 'running' && (
                  <p className="ds-comments-panel__status" role="status">
                    <Spinner size="sm" decorative />
                    {t.running(assistant)}
                  </p>
                )}
                {comment.edit && comment.status === 'applied' && (
                  <div className="ds-comments-panel__status">
                    <span className="ds-comments-panel__done" aria-hidden>
                      <RiCheckLine />
                    </span>
                    <span role="status">{t.applied(comment.changes)}</span>
                    {onUndo && (
                      <Button variant="ghost" size="xs" onClick={() => onUndo(comment.id)}>
                        {t.undo}
                      </Button>
                    )}
                  </div>
                )}
                {comment.resolvedBy !== undefined && (
                  <p className="ds-comments-panel__resolved">
                    <RiCheckLine aria-hidden />
                    {t.resolvedBy(comment.resolvedBy)}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="ds-comments-panel__feed">
          <div className="ds-comments-panel__empty">
            <RiQuestionAnswerLine aria-hidden />
            <p className="ds-comments-panel__empty-title">{t.empty[tab].title}</p>
            <p>{t.empty[tab].text}</p>
          </div>
        </div>
      )}
      <form className="ds-comments-panel__composer" onSubmit={submit}>
        <Input aria-label={t.comment} placeholder={t.placeholder} value={draft} autoComplete="off" onChange={(event) => setDraft(event.target.value)} />
        <Button type="submit" size="sm" icon={<RiSendPlaneLine />} aria-label={t.send} />
      </form>
    </section>
  );
}
