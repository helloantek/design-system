import { TRUST_LEVELS, trustLevelChanges, trustLevelEnabled, trustLevelKeyTarget, trustLevelWarns, type TrustActionLike, type TrustLevel, type TrustRisk } from '@helloantek/ds-core';
import { RiCheckLine, RiErrorWarningLine, RiLockLine, RiRobotLine } from '@remixicon/react';
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-trust-levels*, and ds-tabs-list--primary for the levels); this
// component renders the markup. The saved levels are yours: Save reports the new ones (`onSave`).

export type { TrustLevel, TrustRisk };

/** One action the agent can take. */
export interface TrustAction extends TrustActionLike {
  /** What it does: "Give refunds". */
  label: ReactNode;
  /** The tool it uses (16 px, `currentColor`). */
  icon?: ReactNode;
  /** What makes it ask at If risky: its name then opens the rules. */
  riskyWhen?: {
    /** One line each: "The amount is over" and an outline Badge (`<Badge border>€50</Badge>`). */
    rules: ReactNode[];
    /** What it does otherwise: "Otherwise it gives the refund and tells you after." */
    otherwise?: ReactNode;
  };
  /** Said under the row while a risky action is newly set to Just do it: what runs unseen. */
  warning?: ReactNode;
}

export interface TrustLevelsLabels {
  title: string;
  /** The header's count: "6 actions". */
  count: (n: number) => string;
  levels: Record<TrustLevel, string>;
  riskyBadge: string;
  destructiveBadge: string;
  locked: string;
  /** The rules' heading. */
  riskyTitle: string;
  unsaved: (n: number) => string;
  discard: string;
  save: string;
}

const LABELS: TrustLevelsLabels = {
  title: 'Trust levels',
  count: (n) => `${n} ${n === 1 ? 'action' : 'actions'}`,
  levels: { ask: 'Ask first', risky: 'If risky', auto: 'Just do it' },
  riskyBadge: 'Risky',
  destructiveBadge: 'Destructive',
  locked: 'Locked',
  riskyTitle: 'Asks you first when',
  unsaved: (n) => `${n} unsaved ${n === 1 ? 'change' : 'changes'}`,
  discard: 'Discard',
  save: 'Save',
};

export interface TrustLevelsProps {
  /** The agent: "Support agent", and its mark (default a robot). */
  agent: ReactNode;
  agentIcon?: ReactNode;
  actions: TrustAction[];
  /** The levels as saved, by action id. */
  saved: Record<string, TrustLevel>;
  /** The levels being edited: controlled (`value`, `onValueChange`) or not (starting from `defaultValue`, else `saved`). */
  value?: Record<string, TrustLevel>;
  defaultValue?: Record<string, TrustLevel>;
  onValueChange?: (levels: Record<string, TrustLevel>) => void;
  /** The action whose rules are open: controlled (`open`, `onOpenChange`) or not (`defaultOpen`). */
  open?: string | null;
  defaultOpen?: string | null;
  onOpenChange?: (id: string | null) => void;
  /** Save gets every level; Discard goes back to `saved` (and tells you). */
  onSave?: (levels: Record<string, TrustLevel>) => void;
  onDiscard?: () => void;
  /** Under the actions while nothing is unsaved: why an action is locked. */
  note?: ReactNode;
  labels?: Partial<TrustLevelsLabels>;
  className?: string;
}

/**
 * How far one agent may go, set per action: each action asks first, runs on its own unless it is risky, or just
 * runs. The level is a Primary Tabs List working as a radio group. An action can show what makes it risky; one locked
 * by an admin always asks. A risky action newly set to Just do it warns, and changes wait for Save.
 */
export function TrustLevels({ agent, agentIcon, actions, saved, value, defaultValue, onValueChange, open, defaultOpen = null, onOpenChange, onSave, onDiscard, note, labels, className }: TrustLevelsProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [ownLevels, setOwnLevels] = useState<Record<string, TrustLevel>>(defaultValue ?? saved);
  const levels = value ?? ownLevels;
  const [ownOpen, setOwnOpen] = useState<string | null>(defaultOpen);
  const opened = open === undefined ? ownOpen : open;
  const radios = useRef(new Map<string, HTMLButtonElement>());

  const setLevels = (next: Record<string, TrustLevel>) => {
    if (value === undefined) setOwnLevels(next);
    onValueChange?.(next);
  };
  const setOpen = (next: string | null) => {
    if (open === undefined) setOwnOpen(next);
    onOpenChange?.(next);
  };
  const levelOf = (a: TrustAction): TrustLevel => levels[a.id] ?? saved[a.id] ?? 'ask';
  const pick = (a: TrustAction, level: TrustLevel) => {
    if (!trustLevelEnabled(a, level) || levelOf(a) === level) return;
    setLevels({ ...levels, [a.id]: level });
    // Picking If risky says what counts as risky.
    if (level === 'risky' && a.riskyWhen && opened !== a.id) setOpen(a.id);
  };
  const onKey = (a: TrustAction, e: KeyboardEvent) => {
    const target = trustLevelKeyTarget(a, levelOf(a), e.key);
    if (!target) return;
    e.preventDefault();
    pick(a, target);
    radios.current.get(`${a.id}:${target}`)?.focus();
  };

  const changes = trustLevelChanges(actions, saved, levels);
  const all = Object.fromEntries(actions.map((a) => [a.id, levelOf(a)]));

  return (
    <section aria-labelledby={`${id}-agent`} className={['ds-trust-levels', className].filter(Boolean).join(' ')}>
      <div className="ds-trust-levels__header">
        <span className="ds-trust-levels__mark" aria-hidden>
          {agentIcon ?? <RiRobotLine />}
        </span>
        <h3 className="ds-trust-levels__agent" id={`${id}-agent`}>
          {agent}
        </h3>
        <span className="ds-trust-levels__title">{t.title}</span>
        <span className="ds-trust-levels__count">{t.count(actions.length)}</span>
      </div>
      <ul className="ds-trust-levels__actions">
        {actions.map((a) => {
          const level = levelOf(a);
          const isOpen = !!a.riskyWhen && opened === a.id;
          const labelId = `${id}-${a.id}-label`;
          const rulesId = `${id}-${a.id}-rules`;
          const warns = trustLevelWarns(a, level) && level !== saved[a.id] && a.warning;
          return (
            <li key={a.id} className={['ds-trust-levels__action', isOpen && 'ds-trust-levels__action--open', a.locked && 'ds-trust-levels__action--locked'].filter(Boolean).join(' ')}>
              <div className="ds-trust-levels__row">
                {a.icon && (
                  <span className="ds-trust-levels__icon" aria-hidden>
                    {a.icon}
                  </span>
                )}
                {a.riskyWhen ? (
                  <button type="button" id={labelId} className="ds-trust-levels__label ds-trust-levels__toggle" aria-expanded={isOpen} aria-controls={isOpen ? rulesId : undefined} onClick={() => setOpen(isOpen ? null : a.id)}>
                    {a.label}
                  </button>
                ) : (
                  <span id={labelId} className="ds-trust-levels__label">
                    {a.label}
                  </span>
                )}
                {a.risk === 'risky' && (
                  <Badge variant="tint" color="orange">
                    {t.riskyBadge}
                  </Badge>
                )}
                {a.risk === 'destructive' && (
                  <Badge variant="tint" color="red">
                    {t.destructiveBadge}
                  </Badge>
                )}
                {a.locked && <RiLockLine className="ds-trust-levels__lock" role="img" aria-label={t.locked} />}
                <div role="radiogroup" aria-labelledby={labelId} className="ds-tabs-list ds-tabs-list--primary ds-trust-levels__levels" onKeyDown={(e) => onKey(a, e)}>
                  {TRUST_LEVELS.map((l) => (
                    <button
                      key={l}
                      ref={(el) => {
                        if (el) radios.current.set(`${a.id}:${l}`, el);
                        else radios.current.delete(`${a.id}:${l}`);
                      }}
                      type="button"
                      role="radio"
                      aria-checked={level === l}
                      tabIndex={level === l ? 0 : -1}
                      disabled={!trustLevelEnabled(a, l)}
                      className="ds-tabs__trigger"
                      onClick={() => pick(a, l)}
                    >
                      <span className="ds-tabs__label">{t.levels[l]}</span>
                    </button>
                  ))}
                </div>
              </div>
              {isOpen && a.riskyWhen && (
                <div className="ds-trust-levels__risky" id={rulesId}>
                  <p className="ds-trust-levels__risky-title">{t.riskyTitle}</p>
                  <ul className="ds-trust-levels__rules">
                    {a.riskyWhen.rules.map((rule, i) => (
                      <li key={i} className="ds-trust-levels__rule">
                        <RiCheckLine aria-hidden />
                        {rule}
                      </li>
                    ))}
                  </ul>
                  {a.riskyWhen.otherwise && <p className="ds-trust-levels__otherwise">{a.riskyWhen.otherwise}</p>}
                </div>
              )}
              {warns && (
                <p className="ds-trust-levels__warning" role="status">
                  <RiErrorWarningLine aria-hidden />
                  {a.warning}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      {changes.length > 0 ? (
        <div className="ds-trust-levels__footer">
          <p className="ds-trust-levels__unsaved" role="status">
            {t.unsaved(changes.length)}
          </p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLevels({ ...saved });
              onDiscard?.();
            }}
          >
            {t.discard}
          </Button>
          <Button size="sm" onClick={() => onSave?.(all)}>
            {t.save}
          </Button>
        </div>
      ) : (
        note && (
          <p className="ds-trust-levels__note">
            <RiLockLine aria-hidden />
            {note}
          </p>
        )
      )}
    </section>
  );
}
