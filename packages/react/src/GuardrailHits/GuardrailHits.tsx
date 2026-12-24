import { guardrailHitsShown, type GuardrailAction, type GuardrailFilter } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowRightSLine, RiShieldCheckLine } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';

// Styles live in @helloantek/ds-css (classes ds-guardrail-hits*); this component renders the markup. The hits, the
// counts and the filter are yours: the buttons report what was pressed (`onNotHit`, `onUndo`, `onOpenChat`, `onShowAll`).

export type { GuardrailAction, GuardrailFilter };

export interface GuardrailHit {
  id: string;
  /** The guardrail that caught it: "Personal data". */
  guardrail: string;
  /** Blocked the whole message, or hid (redacted) a part of it. */
  action: GuardrailAction;
  /** Where it happened: "Chat 4821". */
  where: ReactNode;
  /** When: "14:32". */
  time: ReactNode;
  /** Marked "Not a hit" by a person: it no longer counts and can be undone. */
  notHit?: boolean;
  /** What the person wrote, with the words that set the guardrail off in `<GuardrailMatch>`. */
  input?: ReactNode;
  /** What the model was shown instead (for a redaction). */
  shown?: ReactNode;
}

export interface GuardrailHitsLabels {
  title: string;
  filter: string;
  filters: Record<GuardrailFilter, string>;
  action: Record<GuardrailAction, string>;
  notHitBadge: string;
  input: string;
  shown: string;
  notHit: string;
  undo: string;
  openChat: string;
  showAll: string;
  /** The footer: "5 of 37". */
  shownCount: (shown: number, total: number) => string;
  emptyTitle: (period: string) => string;
  emptyText: (checked: string) => string;
}

const LABELS: GuardrailHitsLabels = {
  title: 'Guardrail hits',
  filter: 'Show',
  filters: { all: 'All', blocked: 'Blocked', redacted: 'Redacted' },
  action: { blocked: 'Blocked', redacted: 'Redacted' },
  notHitBadge: 'Not a hit',
  input: 'The customer wrote',
  shown: 'The model was shown',
  notHit: 'Not a hit',
  undo: 'Undo',
  openChat: 'Open chat',
  showAll: 'Show all',
  shownCount: (shown, total) => `${shown} of ${total}`,
  emptyTitle: (period) => `No hits in the ${period.toLowerCase()}`,
  emptyText: (checked) => `The guardrails checked ${checked} messages.`,
};

export interface GuardrailHitsProps {
  /** The AI feature the guardrails watch: "Support bot". */
  subject?: ReactNode;
  /** The time the log covers: "Last 24 h". */
  period?: string;
  /** The latest hits (the card lists these, not every hit of the period). */
  hits: GuardrailHit[];
  /** The counts on the filter, for the whole period; marked hits no longer count. */
  counts: Record<GuardrailFilter, number>;
  /** Messages checked in the period, for the empty state: "1,204". */
  checked?: string;
  filter?: GuardrailFilter;
  onFilterChange?: (filter: GuardrailFilter) => void;
  /** The open hit; leave it out to let the card keep it. */
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  onNotHit?: (id: string) => void;
  onUndo?: (id: string) => void;
  onOpenChat?: (id: string) => void;
  onShowAll?: () => void;
  labels?: Partial<GuardrailHitsLabels>;
  className?: string;
}

/** The words that set a guardrail off, inside `GuardrailHit.input`: red on the light red tint. */
export function GuardrailMatch({ children }: { children: ReactNode }) {
  return <mark className="ds-guardrail-hits__match">{children}</mark>;
}

/**
 * The log of what an AI feature's safety filters caught: each hit names the guardrail, what it did, where and when.
 * A hit opens to the words behind it and what the model was shown, and can be marked "Not a hit" (with Undo).
 */
export function GuardrailHits({ subject, period = 'Last 24 h', hits, counts, checked = '0', filter = 'all', onFilterChange, openId, defaultOpenId = null, onOpenChange, onNotHit, onUndo, onOpenChat, onShowAll, labels, className }: GuardrailHitsProps) {
  const t = { ...LABELS, ...labels };
  const titleId = useId();
  const detailsId = useId();
  const [ownOpen, setOwnOpen] = useState<string | null>(defaultOpenId);
  const open = openId !== undefined ? openId : ownOpen;
  const setOpen = (id: string | null) => {
    if (openId === undefined) setOwnOpen(id);
    onOpenChange?.(id);
  };
  const shown = guardrailHitsShown(hits, filter);
  const empty = counts.all === 0 && shown.length === 0;
  return (
    <section aria-labelledby={titleId} className={['ds-guardrail-hits', className].filter(Boolean).join(' ')}>
      <div className="ds-guardrail-hits__header">
        <RiShieldCheckLine aria-hidden />
        <h3 id={titleId} className="ds-guardrail-hits__title">
          {t.title}
        </h3>
        <span className="ds-guardrail-hits__subject">{subject}</span>
        <span className="ds-guardrail-hits__period">{period}</span>
      </div>
      <div className="ds-guardrail-hits__filter">
        <ToggleGroup type="single" size="sm" aria-label={t.filter} value={filter} onValueChange={(v) => v && onFilterChange?.(v as GuardrailFilter)}>
          {(['all', 'blocked', 'redacted'] as const).map((f) => (
            <ToggleGroupItem key={f} value={f}>
              {`${t.filters[f]} ${counts[f]}`}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {empty ? (
        <div className="ds-guardrail-hits__empty">
          <RiShieldCheckLine aria-hidden />
          <p className="ds-guardrail-hits__empty-title">{t.emptyTitle(period)}</p>
          <p className="ds-guardrail-hits__empty-text">{t.emptyText(checked)}</p>
        </div>
      ) : (
        <>
          <ul className="ds-guardrail-hits__list">
            {shown.map((hit) => {
              const isOpen = open === hit.id;
              const panelId = `${detailsId}-${hit.id}`;
              return (
                <li key={hit.id} className={['ds-guardrail-hits__hit', isOpen && 'ds-guardrail-hits__hit--open', hit.notHit && 'ds-guardrail-hits__hit--not-hit'].filter(Boolean).join(' ')}>
                  <div className="ds-guardrail-hits__row">
                    <button type="button" className="ds-guardrail-hits__toggle" aria-expanded={isOpen} aria-controls={isOpen ? panelId : undefined} onClick={() => setOpen(isOpen ? null : hit.id)}>
                      {isOpen ? <RiArrowDownSLine aria-hidden /> : <RiArrowRightSLine aria-hidden />}
                      <span className="ds-guardrail-hits__name">{hit.guardrail}</span>
                      {hit.notHit ? (
                        <Badge border>{t.notHitBadge}</Badge>
                      ) : hit.action === 'blocked' ? (
                        <Badge variant="tint" color="red">
                          {t.action.blocked}
                        </Badge>
                      ) : (
                        <Badge variant="tint" color="neutral">
                          {t.action.redacted}
                        </Badge>
                      )}
                      <span className="ds-guardrail-hits__where">{hit.where}</span>
                    </button>
                    {hit.notHit && (
                      <Button variant="ghost" size="xs" onClick={() => onUndo?.(hit.id)}>
                        {t.undo}
                      </Button>
                    )}
                    <span className="ds-guardrail-hits__time">{hit.time}</span>
                  </div>
                  {isOpen && (
                    <div id={panelId} className="ds-guardrail-hits__details">
                      {hit.input !== undefined && (
                        <>
                          <p className="ds-guardrail-hits__label">{t.input}</p>
                          <p className="ds-guardrail-hits__line">{hit.input}</p>
                        </>
                      )}
                      {hit.shown !== undefined && (
                        <>
                          <p className="ds-guardrail-hits__label">{t.shown}</p>
                          <p className="ds-guardrail-hits__line">{hit.shown}</p>
                        </>
                      )}
                      <div className="ds-guardrail-hits__actions">
                        {!hit.notHit && (
                          <Button variant="outline" size="sm" onClick={() => onNotHit?.(hit.id)}>
                            {t.notHit}
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" onClick={() => onOpenChat?.(hit.id)}>
                          {t.openChat}
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!empty && (
        <div className="ds-guardrail-hits__footer">
          <span className="ds-guardrail-hits__shown">{t.shownCount(shown.length, counts[filter])}</span>
          <Button variant="ghost" size="sm" onClick={onShowAll}>
            {t.showAll}
          </Button>
        </div>
      )}
    </section>
  );
}
