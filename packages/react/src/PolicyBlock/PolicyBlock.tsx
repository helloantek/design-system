import type { PolicyBlockStatus } from '@helloantek/ds-core';
import { RiCheckLine, RiCloseLine, RiForbidLine } from '@remixicon/react';
import { useId, type ReactNode } from 'react';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-policy-block*); this component renders the markup. The status is
// yours: the buttons report what was pressed (`onAsk`, `onCancel`, `onKeepDraft`, `onProceed`).

export type { PolicyBlockStatus };

export interface PolicyBlockLabels {
  title: string;
  viewPolicy: string;
  keepDraft: string;
  ask: string;
  cancel: string;
  /** The status line while the exception waits: "Waiting for Dana Kim (Marketing)". */
  waiting: (approver: string) => string;
  approved: (approver: string) => string;
  declined: (approver: string) => string;
  /** The marks' names for screen readers. */
  mark: Record<'asked' | 'approved' | 'declined', string>;
}

const LABELS: PolicyBlockLabels = {
  title: 'Blocked by a policy',
  viewPolicy: 'View policy',
  keepDraft: 'Keep as draft',
  ask: 'Ask for an exception',
  cancel: 'Cancel request',
  waiting: (approver) => `Waiting for ${approver}`,
  approved: (approver) => `${approver} approved it for this run only`,
  declined: (approver) => `${approver} declined`,
  mark: { asked: 'Waiting', approved: 'Approved', declined: 'Declined' },
};

export interface PolicyBlockProps {
  /** What the agent was about to do. */
  action: ReactNode;
  /** The action's tool icon (16 px, `currentColor`). */
  actionIcon?: ReactNode;
  /** The rule that stopped it, quoted. */
  rule: ReactNode;
  /** Where the rule comes from and who set it: "Outbound email, rule 3 · set by Dana Kim". */
  source: ReactNode;
  /** Stopped (default), an exception asked for, approved for this run, or declined. */
  status?: PolicyBlockStatus;
  /** Who decides the exception: "Dana Kim (Marketing)" while asked, "Dana Kim" once they answered. */
  approver?: string;
  /** How long ago the ask went out or the answer came: "4 min". */
  time?: ReactNode;
  /** The decline's words and what the agent does instead. */
  reason?: ReactNode;
  /** The button that goes on once approved ("Send now") or declined ("Send to 180 beta users"). */
  proceedLabel?: ReactNode;
  onViewPolicy?: () => void;
  onAsk?: () => void;
  onCancel?: () => void;
  onKeepDraft?: () => void;
  onProceed?: () => void;
  labels?: Partial<PolicyBlockLabels>;
  className?: string;
}

/**
 * A rule stopped the agent's action: the action, the rule quoted with who set it, and a way on: ask for an exception
 * (who has it, for how long), go on once approved for this run, or take the agent's other way after a decline.
 */
export function PolicyBlock({ action, actionIcon, rule, source, status = 'blocked', approver = '', time, reason, proceedLabel, onViewPolicy, onAsk, onCancel, onKeepDraft, onProceed, labels, className }: PolicyBlockProps) {
  const t = { ...LABELS, ...labels };
  const titleId = useId();
  const statusText = status === 'asked' ? t.waiting(approver) : status === 'approved' ? t.approved(approver) : status === 'declined' ? t.declined(approver) : null;
  return (
    <section aria-labelledby={titleId} className={['ds-policy-block', `ds-policy-block--${status}`, className].filter(Boolean).join(' ')}>
      <div className="ds-policy-block__header">
        <RiForbidLine className="ds-policy-block__icon" aria-hidden />
        <h3 id={titleId} className="ds-policy-block__title">
          {t.title}
        </h3>
        <Button variant="ghost" size="xs" onClick={onViewPolicy}>
          {t.viewPolicy}
        </Button>
      </div>
      <div className="ds-policy-block__body">
        <p className="ds-policy-block__action">
          {actionIcon}
          {action}
        </p>
        <blockquote className="ds-policy-block__rule">
          <p className="ds-policy-block__rule-text">{rule}</p>
          <p className="ds-policy-block__source">{source}</p>
        </blockquote>
      </div>
      {statusText !== null && status !== 'blocked' && (
        <p className="ds-policy-block__status" role="status">
          <span className="ds-policy-block__mark" role="img" aria-label={t.mark[status]}>
            {status === 'asked' && (
              <svg viewBox="0 0 14 14" aria-hidden>
                <circle cx="7" cy="7" r="6.25" />
              </svg>
            )}
            {status === 'approved' && <RiCheckLine aria-hidden />}
            {status === 'declined' && <RiCloseLine aria-hidden />}
          </span>
          <span className="ds-policy-block__status-text">{statusText}</span>
          {time !== undefined && <span className="ds-policy-block__time">{time}</span>}
        </p>
      )}
      {status === 'declined' && reason !== undefined && <p className="ds-policy-block__reason">{reason}</p>}
      <div className="ds-policy-block__footer">
        {status === 'asked' ? (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            {t.cancel}
          </Button>
        ) : (
          <>
            <Button variant="ghost" size="sm" onClick={onKeepDraft}>
              {t.keepDraft}
            </Button>
            {status === 'blocked' ? (
              <Button size="sm" onClick={onAsk}>
                {t.ask}
              </Button>
            ) : (
              proceedLabel !== undefined && (
                <Button size="sm" onClick={onProceed}>
                  {proceedLabel}
                </Button>
              )
            )}
          </>
        )}
      </div>
    </section>
  );
}
