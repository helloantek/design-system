import {
  bracketCurrent,
  bracketJudged,
  bracketLayout,
  bracketLinks,
  bracketMatchIndex,
  bracketMatchPlace,
  bracketPair,
  bracketRoundNames,
  bracketSlots,
  bracketWinner,
  type BracketMatchStatus,
} from '@helloantek/ds-core';
import { RiCheckLine, RiMergeCellsHorizontal, RiQuestionAnswerLine } from '@remixicon/react';
import { useId, useState, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';

// Styles live in @helloantek/ds-css (classes ds-judge-bracket*); this component only renders the markup.

export type { BracketMatchStatus as JudgeMatchStatus };

/** An answer in the bracket: one way to do the task. */
export interface JudgeAnswer {
  id: string;
  /** What it does, in a few words: "Idempotency key". */
  name: string;
  /** The logo of the model that wrote it, in `currentColor`. */
  icon?: ReactNode;
  /** The model that wrote it: "Opus 5.5". */
  model?: string;
  /** Lines it adds and removes. */
  added?: number;
  removed?: number;
  /** Tests it passes, of how many. */
  passed?: number;
  total?: number;
  /** What it does, in a sentence or two. */
  summary?: string;
  /** A line of its code. */
  code?: string;
}

/** A match: two answers against each other. Matches are listed round by round, the first round's top match first. */
export interface JudgeMatch {
  status: BracketMatchStatus;
  /** The answer that won, once done. */
  winner?: string;
  /** The judge's scores for the two answers, top one first. */
  scores?: [number, number];
  /** Why the judge decided. */
  why?: string;
}

export interface JudgeBracketLabels {
  title: string;
  judging: string;
  done: string;
  tie: string;
  /** The rounds' names, the final first: Final, Semifinal, Quarterfinal. */
  rounds: string[];
  round: (size: number) => string;
  /** "Semifinal · 5 of 7". */
  progress: (round: string, judged: number, count: number) => string;
  /** "7 of 7 matches". */
  progressDone: (judged: number, count: number) => string;
  /** "Semifinal 2": a match's title below the bracket. */
  match: (round: string, index: number, last: boolean) => string;
  judgingSlot: string;
  waitingSlot: string;
  comparing: (judge: string) => string;
  scored: (judge: string, a: string, b: string) => string;
  tooClose: (a: string, b: string) => string;
  notJudged: string;
  meta: (answer: JudgeAnswer) => string;
  pick: (name: string) => string;
  winner: string;
  wins: (name: string, score: string) => string;
  beat: (names: string[], answer: JudgeAnswer) => string;
  use: string;
}

const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

const LABELS: JudgeBracketLabels = {
  title: 'Judge',
  judging: 'Judging',
  done: 'Done',
  tie: 'Needs you',
  rounds: ['Final', 'Semifinal', 'Quarterfinal'],
  round: (size) => `Round of ${size}`,
  progress: (round, judged, count) => `${round} · ${judged} of ${count}`,
  progressDone: (judged, count) => `${judged} of ${count} matches`,
  match: (round, index, last) => (last ? round : `${round} ${index}`),
  judgingSlot: 'Judging…',
  waitingSlot: 'Waiting',
  comparing: (judge) => `${judge} is comparing…`,
  scored: (judge, a, b) => `${judge} · ${a} vs ${b}`,
  tooClose: (a, b) => `${a} vs ${b} · the judge can't tell`,
  notJudged: 'Not judged yet',
  meta: (a) =>
    [a.model, a.added !== undefined || a.removed !== undefined ? `+${a.added ?? 0} −${a.removed ?? 0}` : undefined, a.passed !== undefined && a.total !== undefined ? `${a.passed}/${a.total} tests` : undefined]
      .filter(Boolean)
      .join(' · '),
  pick: (name) => `Pick ${name}`,
  winner: 'Winner',
  wins: (name, score) => `${name} wins, ${score} in the final`,
  beat: (names, a) => `It beat ${list(names)}.${a.passed !== undefined && a.total !== undefined ? ` ${a.passed} of ${a.total} tests pass.` : ''}`,
  use: 'Use this fix',
};

export interface JudgeBracketProps {
  /** The task the answers do: "Fix: customers charged twice on retry". */
  task: ReactNode;
  /** The answers in bracket order: the first two meet in the first match. A power of two. */
  answers: JudgeAnswer[];
  /** The matches, round by round (answers − 1 of them). */
  matches: JudgeMatch[];
  /** The judge model: "Opus 5.5". */
  judge: string;
  /** The match shown below the bracket (its index in `matches`); null shows the one being judged, or the result. */
  open?: number | null;
  defaultOpen?: number | null;
  onOpenChange?: (match: number | null) => void;
  /** A person picks the answer of a match the judge can't call. */
  onPick?: (match: number, answer: string) => void;
  /** Use the winning answer. */
  onUse?: (answer: string) => void;
  labels?: Partial<JudgeBracketLabels>;
  className?: string;
}

const score = (value: number | undefined) => (value === undefined ? '' : value.toFixed(1));

/**
 * Figma pattern "Judge Bracket": a judge model picking the best of several answers in knock-out matches. The winner of
 * each match runs on along a solid elbow, the loser greys out; a match being judged leaves its next slot empty, and a
 * match the judge can't call turns amber and waits for a person to pick. Any match opens below the bracket with both
 * answers, their scores and why; once the final is done, the winner's way turns green and a result offers to use it.
 */
export function JudgeBracket({ task, answers, matches, judge, open: openProp, defaultOpen = null, onOpenChange, onPick, onUse, labels, className }: JudgeBracketProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [openState, setOpenState] = useState<number | null>(defaultOpen);
  const selected = openProp !== undefined ? openProp : openState;
  const setOpen = (match: number | null) => {
    if (openProp === undefined) setOpenState(match);
    onOpenChange?.(match);
  };

  const ids = answers.map((a) => a.id);
  const byId = new Map(answers.map((a) => [a.id, a]));
  const count = answers.length;
  const slots = bracketSlots(ids, matches);
  const layout = bracketLayout(count);
  const champion = bracketWinner(ids, matches);
  const current = bracketCurrent(matches);
  const judged = bracketJudged(matches);
  const roundNames = bracketRoundNames(count, t.rounds, t.round);
  const state = current >= 0 ? (matches[current].status === 'tie' ? 'tie' : 'judging') : champion ? 'done' : 'judging';
  const shown = selected ?? (current >= 0 ? current : null);
  const progress = state === 'done' ? t.progressDone(judged, matches.length) : t.progress(roundNames[bracketMatchPlace(count, current >= 0 ? current : judged).round], judged, matches.length);

  const entryClass = (round: number, slot: number, answer: string) => {
    const match = matches[bracketMatchIndex(count, round, Math.floor(slot / 2))];
    const kind = match?.status === 'done' ? (match.winner === answer ? 'advanced' : 'out') : match?.status === 'tie' ? 'tie' : 'advanced';
    const index = bracketMatchIndex(count, round, Math.floor(slot / 2));
    return [
      'ds-judge-bracket__entry',
      `ds-judge-bracket__entry--${kind}`,
      champion === answer && 'ds-judge-bracket__entry--champion',
      selected === index && 'ds-judge-bracket__entry--open',
    ]
      .filter(Boolean)
      .join(' ');
  };

  const panel = shown !== null && matches[shown] ? shown : null;
  const place = panel !== null ? bracketMatchPlace(count, panel) : null;
  const pair = panel !== null ? bracketPair(slots, count, panel) : null;
  const match = panel !== null ? matches[panel] : null;
  const beaten = champion
    ? matches
        .map((m, index) => ({ m, pair: bracketPair(slots, count, index) }))
        .filter(({ m, pair }) => m.status === 'done' && m.winner === champion && pair.includes(champion))
        .map(({ pair }) => byId.get(pair[0] === champion ? pair[1]! : pair[0]!)?.name ?? '')
    : [];
  const finalScores = matches[count - 2]?.scores;
  const championScore = champion && finalScores ? finalScores[slots[slots.length - 1][0] === champion ? 0 : 1] : undefined;

  const verdict = (m: JudgeMatch) => {
    const [a, b] = [score(m.scores?.[0]), score(m.scores?.[1])];
    if (m.status === 'judging')
      return (
        <>
          <Spinner size="sm" decorative />
          <span>{t.comparing(judge)}</span>
        </>
      );
    if (m.status === 'tie') return <span>{t.tooClose(a, b)}</span>;
    if (m.status === 'done') return <span>{t.scored(judge, a, b)}</span>;
    return <span>{t.notJudged}</span>;
  };

  return (
    <section className={['ds-judge-bracket', `ds-judge-bracket--${state}`, className].filter(Boolean).join(' ')} aria-labelledby={`${id}-title ${id}-task`}>
      <header className="ds-judge-bracket__header">
        <RiMergeCellsHorizontal aria-hidden />
        <h3 className="ds-judge-bracket__title" id={`${id}-title`}>
          {t.title}
        </h3>
        <span className="ds-judge-bracket__task" id={`${id}-task`}>
          {task}
        </span>
        <Badge variant="tint" color={state === 'done' ? 'green' : state === 'tie' ? 'amber' : 'blue'} className="ds-judge-bracket__state">
          {state === 'done' ? t.done : state === 'tie' ? t.tie : t.judging}
        </Badge>
        <span className="ds-judge-bracket__progress">{progress}</span>
      </header>
      <div className="ds-judge-bracket__body">
        <div className="ds-judge-bracket__bracket">
          <div className="ds-judge-bracket__board" style={{ height: layout.height }}>
            <svg className="ds-judge-bracket__links" aria-hidden="true">
              {bracketLinks(count, matches, slots).map((link, index) => (
                <path
                  key={index}
                  d={link.d}
                  className={['ds-judge-bracket__link', `ds-judge-bracket__link--${link.kind}`, link.kind === 'won' && champion && link.answer === champion && 'ds-judge-bracket__link--champion'].filter(Boolean).join(' ')}
                />
              ))}
            </svg>
            {layout.positions.map((round, r) => (
              <div key={r} className="ds-judge-bracket__round" style={{ left: round[0].x }} role="group" aria-label={roundNames[r]}>
                <h4 className="ds-judge-bracket__heading">{roundNames[r]}</h4>
                {round.map((position, s) => {
                  const answerId = slots[r][s];
                  const answer = answerId ? byId.get(answerId) : undefined;
                  const index = bracketMatchIndex(count, r, Math.floor(s / 2));
                  const m = matches[index];
                  if (!answer) {
                    const feeding = r > 0 ? matches[bracketMatchIndex(count, r - 1, s)] : undefined;
                    return (
                      <div key={s} className="ds-judge-bracket__entry ds-judge-bracket__entry--empty" style={{ top: position.y }}>
                        {feeding?.status === 'judging' && <Spinner size="sm" decorative />}
                        <span className="ds-judge-bracket__name">{feeding?.status === 'judging' ? t.judgingSlot : t.waitingSlot}</span>
                      </div>
                    );
                  }
                  return (
                    <button
                      key={s}
                      type="button"
                      className={entryClass(r, s, answer.id)}
                      data-answer={answer.id}
                      style={{ top: position.y }}
                      aria-pressed={selected === index}
                      onClick={() => setOpen(selected === index ? null : index)}
                    >
                      <span className="ds-judge-bracket__icon" aria-hidden="true">
                        {answer.icon}
                      </span>
                      <span className="ds-judge-bracket__name">{answer.name}</span>
                      {m?.status === 'done' && m.scores && <span className="ds-judge-bracket__score">{score(m.scores[s % 2])}</span>}
                    </button>
                  );
                })}
                {r === layout.positions.length - 1 && champion && (
                  <div className="ds-judge-bracket__winner" style={{ top: layout.winner.y - 18 }}>
                    <span className="ds-judge-bracket__winner-label">{t.winner}</span>
                    <div className="ds-judge-bracket__entry ds-judge-bracket__entry--winner">
                      <span className="ds-judge-bracket__icon" aria-hidden="true">
                        {byId.get(champion)?.icon}
                      </span>
                      <span className="ds-judge-bracket__name">{byId.get(champion)?.name}</span>
                      <span className="ds-judge-bracket__mark" aria-hidden="true">
                        <RiCheckLine aria-hidden />
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        {match && place && pair ? (
          <div className="ds-judge-bracket__match">
            <div className="ds-judge-bracket__match-head">
              <h4 className="ds-judge-bracket__match-title">{t.match(roundNames[place.round], place.index + 1, place.round === roundNames.length - 1)}</h4>
              <span className={['ds-judge-bracket__verdict', match.status === 'tie' && 'ds-judge-bracket__verdict--tie'].filter(Boolean).join(' ')} role="status">
                {verdict(match)}
              </span>
            </div>
            <div className="ds-judge-bracket__answers">
              {pair.map((answerId, side) => {
                const answer = answerId ? byId.get(answerId) : undefined;
                if (!answer) return null;
                const won = match.status === 'done' && match.winner === answer.id;
                const scored = (match.status === 'done' || match.status === 'tie') && match.scores;
                return (
                  <div key={answer.id} className={['ds-judge-bracket__answer', won && 'ds-judge-bracket__answer--winner'].filter(Boolean).join(' ')} data-answer={answer.id}>
                    <div className="ds-judge-bracket__answer-head">
                      <span className="ds-judge-bracket__icon" aria-hidden="true">
                        {answer.icon}
                      </span>
                      <span className="ds-judge-bracket__answer-name">{answer.name}</span>
                      {scored && <span className="ds-judge-bracket__answer-score">{score(match.scores![side])}</span>}
                    </div>
                    <span className="ds-judge-bracket__meta">{t.meta(answer)}</span>
                    {answer.summary && <p className="ds-judge-bracket__summary">{answer.summary}</p>}
                    {answer.code && <code className="ds-judge-bracket__code">{answer.code}</code>}
                    {match.status === 'tie' && (
                      <Button variant="outline" size="sm" onClick={() => onPick?.(panel!, answer.id)}>
                        {t.pick(answer.name)}
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
            {match.why && (
              <div className="ds-judge-bracket__why">
                <RiQuestionAnswerLine aria-hidden />
                <p>{match.why}</p>
              </div>
            )}
          </div>
        ) : (
          champion && (
            <div className="ds-judge-bracket__result">
              <span className="ds-judge-bracket__mark" aria-hidden="true">
                <RiCheckLine aria-hidden />
              </span>
              <span className="ds-judge-bracket__result-text">
                <strong>{t.wins(byId.get(champion)?.name ?? '', score(championScore))}</strong>
                <span>{t.beat(beaten, byId.get(champion)!)}</span>
              </span>
              <Button size="sm" onClick={() => onUse?.(champion)}>
                {t.use}
              </Button>
            </div>
          )
        )}
      </div>
    </section>
  );
}
