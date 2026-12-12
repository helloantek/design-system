import { DECISION_OTHER as OTHER, measureDecisionLinks, sameDecisionLinks, type DecisionLinks } from '@helloantek/ds-core';
import { RiArrowRightSLine, RiErrorWarningLine, RiGitForkLine } from '@remixicon/react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';

// Styles live in @helloantek/ds-css (classes ds-decision-tree*); this component only renders the markup.

/** Where an option leads. */
export interface DecisionTreeOutcome {
  id: string;
  title: string;
  /** What it means: "$71.4k a year until 2028". */
  detail?: string;
  /** The agent would pick it. */
  pick?: boolean;
  /** Why it is risky: the outcome turns amber, and choosing it asks someone to sign it off. */
  risk?: string;
  /** Who signs a risky outcome off: the button's label ("Ask finance"). */
  escalate?: string;
  /** What happens once it is chosen: "The agent offers 15% tied to a 2-year contract…". */
  result?: string;
}

/** An answer to the question. */
export interface DecisionTreeOption {
  id: string;
  title: string;
  /** Its icon, in `currentColor`. */
  icon?: ReactNode;
  /** The agent would pick it. */
  pick?: boolean;
  /** The follow-up question its outcomes answer: "Tie it to a longer contract?". */
  then?: string;
  outcomes?: DecisionTreeOutcome[];
  /** What happens once it is chosen, when it has no outcomes. */
  result?: string;
}

/** The agent asking, and what it asks. */
export interface DecisionTreeQuestion {
  /** "Medium risk". */
  risk?: string;
  agent: string;
  /** The agent's model: "GPT-6 Sol". */
  model?: string;
  /** The agent's logo, in `currentColor`. */
  icon?: ReactNode;
  ask: string;
  /** What the person should know: "Renewal in 9 days · …". */
  context?: string;
}

/** What the person chose: an option, and one of its outcomes; or their own answer (`option: 'other'`). */
export interface DecisionTreeChoice {
  option: string;
  outcome?: string;
}

export interface DecisionTreeLabels {
  title: string;
  waiting: (count: number) => string;
  position: (index: number, count: number) => string;
  next: string;
  other: string;
  pick: string;
  hint: string;
  writeOwn: string;
  goWithPick: string;
  undo: string;
  nextDecision: string;
  pickAnother: string;
  ownNote: string;
  cancel: string;
  send: string;
  ownLabel: string;
}

const LABELS: DecisionTreeLabels = {
  title: 'Decisions',
  waiting: (count) => `${count} waiting for you`,
  position: (index, count) => `${index} of ${count}`,
  next: 'Next decision',
  other: 'Other…',
  pick: "Agent's pick",
  hint: 'Pick a branch, or the outcome you want.',
  writeOwn: 'Write my own',
  goWithPick: "Go with the agent's pick",
  undo: 'Undo',
  nextDecision: 'Next decision',
  pickAnother: 'Pick another',
  ownNote: 'Your answer goes to the agent as a new branch.',
  cancel: 'Cancel',
  send: 'Send to agent',
  ownLabel: 'Your answer',
};

export interface DecisionTreeProps {
  question: DecisionTreeQuestion;
  options: DecisionTreeOption[];
  /** Decisions waiting for the person, and which one this is. */
  waiting?: number;
  index?: number;
  count?: number;
  choice?: DecisionTreeChoice | null;
  defaultChoice?: DecisionTreeChoice | null;
  onChoiceChange?: (choice: DecisionTreeChoice | null) => void;
  /** The person's own answer, while they write it. */
  defaultDraft?: string;
  /** Send the person's own answer to the agent. */
  onSend?: (text: string) => void;
  /** Ask someone to sign a risky outcome off. */
  onEscalate?: (outcome: string) => void;
  /** Go on to the next decision (the header's arrow shows while there is one). */
  onNext?: () => void;
  labels?: Partial<DecisionTreeLabels>;
  className?: string;
}

/** The agent's pick: the option it picked, and its picked outcome. */
export function decisionPick(options: DecisionTreeOption[]): DecisionTreeChoice | null {
  const option = options.find((o) => o.pick);
  return option ? { option: option.id, outcome: option.outcomes?.find((o) => o.pick)?.id } : null;
}

/**
 * Figma pattern "Decision Tree": an agent asking a person to decide. The question sits on the left with the agent,
 * its risk and the context; the options branch out from it, each with a follow-up question and the outcomes it leads
 * to. The agent's pick is lit violet until the person chooses; then the chosen way is lit blue and everything else
 * fades. A risky outcome is amber and needs someone to sign it off; "Other…" lets the person write their own answer,
 * which goes back to the agent as a new branch.
 */
export function DecisionTree({
  question,
  options,
  waiting,
  index,
  count,
  choice: choiceProp,
  defaultChoice = null,
  onChoiceChange,
  defaultDraft = '',
  onSend,
  onEscalate,
  onNext,
  labels,
  className,
}: DecisionTreeProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [choiceState, setChoiceState] = useState<DecisionTreeChoice | null>(defaultChoice);
  const [draft, setDraft] = useState(defaultDraft);
  const choice = choiceProp !== undefined ? choiceProp : choiceState;
  const choose = (next: DecisionTreeChoice | null) => {
    if (choiceProp === undefined) setChoiceState(next);
    onChoiceChange?.(next);
  };

  const writing = choice?.option === OTHER;
  const option = options.find((o) => o.id === choice?.option);
  const outcome = option?.outcomes?.find((o) => o.id === choice?.outcome);
  const risky = !!outcome?.risk;
  const state = writing ? 'writing' : risky ? 'risky' : choice ? 'chosen' : null;
  const lit = choice ?? decisionPick(options);

  const tree = useRef<HTMLDivElement>(null);
  const [links, setLinks] = useState<DecisionLinks | null>(null);
  useLayoutEffect(() => {
    const el = tree.current;
    if (!el) return;
    const measure = () => {
      const next = measureDecisionLinks(el, lit);
      setLinks((now) => (sameDecisionLinks(now, next) ? now : next));
    };
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    // The nodes change size when fonts load, the tree may not: watch both.
    observer?.observe(el);
    el.querySelectorAll('.ds-decision-tree__question, .ds-decision-tree__option, .ds-decision-tree__outcome, .ds-decision-tree__then').forEach((node) => observer?.observe(node));
    return () => observer?.disconnect();
  });

  const faded = (on: boolean) => state !== null && !on;
  const optionClass = (o: DecisionTreeOption | null) => {
    const idOf = o ? o.id : OTHER;
    const chosen = choice?.option === idOf;
    return [
      'ds-decision-tree__option',
      !o && 'ds-decision-tree__option--other',
      o?.pick && !choice && 'ds-decision-tree__option--pick',
      chosen && 'ds-decision-tree__option--chosen',
      faded(chosen) && 'ds-decision-tree__option--faded',
    ]
      .filter(Boolean)
      .join(' ');
  };

  return (
    <section className={['ds-decision-tree', state && `ds-decision-tree--${state}`, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title ${id}-ask`}>
      <header className="ds-decision-tree__header">
        <RiGitForkLine aria-hidden />
        <h3 className="ds-decision-tree__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <span className="ds-decision-tree__waiting">{waiting !== undefined ? t.waiting(waiting) : ''}</span>
        {index !== undefined && count !== undefined && <span className="ds-decision-tree__count">{t.position(index, count)}</span>}
        {index !== undefined && count !== undefined && index < count && <Button variant="ghost" size="sm" icon={<RiArrowRightSLine />} aria-label={t.next} onClick={onNext} />}
      </header>
      <div className="ds-decision-tree__body">
        <div className="ds-decision-tree__tree" ref={tree}>
          <svg className="ds-decision-tree__links" aria-hidden="true">
            {links && <path className="ds-decision-tree__link" d={links.base} />}
            {links?.lit && <path className={`ds-decision-tree__lit ds-decision-tree__lit--${choice ? 'chosen' : 'pick'}`} d={links.lit} />}
          </svg>
          <div className="ds-decision-tree__question">
            {question.risk && (
              <Badge variant="tint" color="amber" className="ds-decision-tree__risk">
                {question.risk}
              </Badge>
            )}
            <div className="ds-decision-tree__agent">
              <span className="ds-decision-tree__tile" aria-hidden="true">
                {question.icon}
              </span>
              <span className="ds-decision-tree__agent-name">
                <strong>{question.agent}</strong>
                {question.model && <span>{question.model}</span>}
              </span>
            </div>
            <p className="ds-decision-tree__ask" id={`${id}-ask`}>
              {question.ask}
            </p>
            {question.context && <p className="ds-decision-tree__context">{question.context}</p>}
          </div>
          <ol className="ds-decision-tree__branches">
            {[...options, null].map((o, i) => {
              const optionId = o ? o.id : OTHER;
              const chosen = choice?.option === optionId;
              return (
                <li key={optionId} className="ds-decision-tree__branch" data-option={optionId}>
                  <button
                    type="button"
                    className={optionClass(o)}
                    aria-pressed={chosen}
                    onClick={() =>
                      choose(chosen ? null : o ? { option: o.id, outcome: o.outcomes?.length === 1 ? o.outcomes[0].id : o.outcomes?.find((x) => x.pick)?.id } : { option: OTHER })
                    }
                  >
                    <span className="ds-decision-tree__number">{i + 1}</span>
                    <span className="ds-decision-tree__option-text">
                      <span className="ds-decision-tree__option-top">
                        {o?.icon}
                        <span>{o ? o.title : t.other}</span>
                      </span>
                      {o?.pick && <span className="ds-decision-tree__pick">{t.pick}</span>}
                    </span>
                  </button>
                  {o?.outcomes?.length ? (
                    <div className="ds-decision-tree__outcomes">
                      {o.then && <span className={['ds-decision-tree__then', faded(chosen) && 'ds-decision-tree__then--faded'].filter(Boolean).join(' ')}>{o.then}</span>}
                      <ul className={['ds-decision-tree__list', o.then && 'ds-decision-tree__list--then'].filter(Boolean).join(' ')}>
                        {o.outcomes.map((x) => {
                          const on = chosen && choice?.outcome === x.id;
                          return (
                            <li key={x.id}>
                              <button
                                type="button"
                                className={[
                                  'ds-decision-tree__outcome',
                                  x.risk && 'ds-decision-tree__outcome--risk',
                                  x.pick && o.pick && !choice && 'ds-decision-tree__outcome--pick',
                                  on && 'ds-decision-tree__outcome--chosen',
                                  faded(on) && 'ds-decision-tree__outcome--faded',
                                ]
                                  .filter(Boolean)
                                  .join(' ')}
                                aria-pressed={on}
                                data-outcome={x.id}
                                onClick={() => choose(on ? null : { option: o.id, outcome: x.id })}
                              >
                                <span className="ds-decision-tree__outcome-title">{x.title}</span>
                                {x.detail && (
                                  <span className="ds-decision-tree__detail">
                                    {x.risk && <RiErrorWarningLine aria-hidden />}
                                    <span>{x.detail}</span>
                                  </span>
                                )}
                                {x.pick && <span className="ds-decision-tree__pick">{t.pick}</span>}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}
                  {!o && writing && <textarea className="ds-decision-tree__own" aria-label={t.ownLabel} value={draft} onChange={(e) => setDraft(e.target.value)} />}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <footer className={['ds-decision-tree__footer', (state === 'chosen' || state === 'risky') && `ds-decision-tree__footer--${state}`].filter(Boolean).join(' ')}>
        {state === 'writing' ? (
          <>
            <p>{t.ownNote}</p>
            <Button variant="ghost" size="sm" onClick={() => choose(null)}>
              {t.cancel}
            </Button>
            <Button size="sm" onClick={() => onSend?.(draft)}>
              {t.send}
            </Button>
          </>
        ) : state === 'risky' ? (
          <>
            <p>{outcome!.risk}</p>
            <Button variant="ghost" size="sm" onClick={() => choose(null)}>
              {t.pickAnother}
            </Button>
            {outcome!.escalate && (
              <Button size="sm" onClick={() => onEscalate?.(outcome!.id)}>
                {outcome!.escalate}
              </Button>
            )}
          </>
        ) : state === 'chosen' ? (
          <>
            <p>{outcome?.result ?? option?.result}</p>
            <Button variant="ghost" size="sm" onClick={() => choose(null)}>
              {t.undo}
            </Button>
            <Button variant="outline" size="sm" onClick={onNext}>
              {t.nextDecision}
            </Button>
          </>
        ) : (
          <>
            <p>{t.hint}</p>
            <Button variant="outline" size="sm" onClick={() => choose({ option: OTHER })}>
              {t.writeOwn}
            </Button>
            <Button size="sm" disabled={!decisionPick(options)} onClick={() => choose(decisionPick(options))}>
              {t.goWithPick}
            </Button>
          </>
        )}
      </footer>
    </section>
  );
}
