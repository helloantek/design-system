import { changePreviewCount, type ChangePreviewCount } from '@helloantek/ds-core';
import { RiArrowGoBackLine, RiArrowRightSLine, RiCheckLine, RiDatabase2Line } from '@remixicon/react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-change-preview*); this component renders the markup. The records and
// the status are yours: `onLeave` reports a checkbox, `onApply`, `onCancel` and `onUndo` the buttons.

export type ChangePreviewStatus = 'running' | 'ready' | 'applied';

/** One field the action changes. */
export interface ChangeField {
  name: string;
  before: ReactNode;
  after: ReactNode;
}

/** One record the action changes. */
export interface ChangeRecord {
  id: string;
  /** "Acme GmbH". */
  name: string;
  /** Its number or key, muted after the name: "#1042". */
  reference?: string;
  fields: ChangeField[];
  /** Left out of the change. */
  left?: boolean;
}

export interface ChangePreviewLabels {
  dryRun: string;
  /** The header count: "4 changes", "3 of 4 changes". */
  count: (count: ChangePreviewCount) => string;
  running: string;
  note: string;
  cancel: string;
  apply: (changes: number) => string;
  /** Apply while the dry run works, disabled. */
  applyWaiting: string;
  fields: (n: number) => string;
  leftOut: string;
  /** The checkbox's name. */
  include: (name: string) => string;
  /** The folded line once applied. */
  applied: (count: ChangePreviewCount) => string;
  undo: string;
  mark: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const LABELS: ChangePreviewLabels = {
  dryRun: 'Dry run',
  count: (c) => (c.kept === c.total ? plural(c.total, 'change', 'changes') : `${c.kept} of ${plural(c.total, 'change', 'changes')}`),
  running: 'Working out what would change…',
  note: 'Nothing has changed yet',
  cancel: 'Cancel',
  apply: (n) => `Apply ${plural(n, 'change', 'changes')}`,
  applyWaiting: 'Apply',
  fields: (n) => plural(n, 'field', 'fields'),
  leftOut: 'Left out',
  include: (name) => `Include ${name}`,
  applied: (c) => `Updated ${plural(c.records, 'record', 'records')}, ${plural(c.kept, 'change', 'changes')}`,
  undo: 'Undo',
  mark: 'Applied',
};

export interface ChangePreviewProps {
  /** What the action does: "Update 3 customer records". */
  title: ReactNode;
  /** The action's icon (16 px, `currentColor`); a database by default. */
  icon?: ReactNode;
  records: ChangeRecord[];
  /** The dry run still works (default `ready`), the records listed, or the change applied. */
  status?: ChangePreviewStatus;
  /** A record's checkbox: leave it out (`true`) or put it back. */
  onLeave?: (id: string, left: boolean) => void;
  onApply?: () => void;
  onCancel?: () => void;
  onUndo?: () => void;
  labels?: Partial<ChangePreviewLabels>;
  className?: string;
}

/**
 * A dry run of what an agent's action would change: each record's fields from before to after, with a checkbox to
 * leave the record out. Apply names how many changes it makes; once applied the card folds to a line with Undo.
 */
export function ChangePreview({ title, icon, records, status = 'ready', onLeave, onApply, onCancel, onUndo, labels, className }: ChangePreviewProps) {
  const t = { ...LABELS, ...labels };
  const titleId = useId();
  const count = changePreviewCount(records);
  const ref = useRef<HTMLElement>(null);
  const movedFrom = useRef<ChangePreviewStatus | null>(null);
  // Focus follows the card as it folds and unfolds, so the keyboard is never left on a button that is gone.
  useEffect(() => {
    if (movedFrom.current === null || movedFrom.current === status) return;
    movedFrom.current = null;
    ref.current?.querySelector<HTMLElement>(status === 'applied' ? '.ds-change-preview__line .ds-button' : '.ds-change-preview__footer > .ds-button:last-child')?.focus();
  }, [status]);
  const press = (callback?: () => void) => () => {
    movedFrom.current = status;
    callback?.();
  };
  const classes = ['ds-change-preview', `ds-change-preview--${status}`, className].filter(Boolean).join(' ');

  if (status === 'applied') {
    return (
      <section ref={ref} aria-label={typeof title === 'string' ? title : undefined} className={classes}>
        <div className="ds-change-preview__line">
          <span className="ds-change-preview__mark" role="img" aria-label={t.mark}>
            <RiCheckLine aria-hidden />
          </span>
          <p className="ds-change-preview__summary" role="status">
            {t.applied(count)}
          </p>
          <Button variant="ghost" size="xs" leadingIcon={<RiArrowGoBackLine />} onClick={press(onUndo)}>
            {t.undo}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} aria-labelledby={titleId} aria-busy={status === 'running'} className={classes}>
      <div className="ds-change-preview__header">
        {icon ?? <RiDatabase2Line aria-hidden />}
        <h3 id={titleId} className="ds-change-preview__title">
          {title}
        </h3>
        <Badge variant="tint" color="neutral">
          {t.dryRun}
        </Badge>
        {status === 'ready' && <span className="ds-change-preview__count">{t.count(count)}</span>}
      </div>
      {status === 'running' ? (
        <div className="ds-change-preview__running">
          <Spinner size="sm" decorative />
          <span>{t.running}</span>
        </div>
      ) : (
        <ul className="ds-change-preview__records">
          {records.map((record) => (
            <li key={record.id} className={['ds-change-preview__record', record.left && 'ds-change-preview__record--left'].filter(Boolean).join(' ')}>
              <div className="ds-change-preview__record-header">
                <Checkbox aria-label={t.include(record.name)} checked={!record.left} onCheckedChange={(on) => onLeave?.(record.id, !on)} />
                <span className="ds-change-preview__name">{record.name}</span>
                {record.reference !== undefined && <span className="ds-change-preview__id">{record.reference}</span>}
                <span className="ds-change-preview__fields-count">{record.left ? t.leftOut : t.fields(record.fields.length)}</span>
              </div>
              {!record.left &&
                record.fields.map((field) => (
                  <p key={field.name} className="ds-change-preview__field">
                    <span className="ds-change-preview__field-name">{field.name}</span>
                    <del className="ds-change-preview__before">{field.before}</del>
                    <RiArrowRightSLine aria-hidden />
                    <ins className="ds-change-preview__after">{field.after}</ins>
                  </p>
                ))}
            </li>
          ))}
        </ul>
      )}
      <div className="ds-change-preview__footer">
        <p className="ds-change-preview__note">{t.note}</p>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t.cancel}
        </Button>
        <Button size="sm" disabled={status === 'running' || count.kept === 0} onClick={press(onApply)}>
          {status === 'running' ? t.applyWaiting : t.apply(count.kept)}
        </Button>
      </div>
    </section>
  );
}
