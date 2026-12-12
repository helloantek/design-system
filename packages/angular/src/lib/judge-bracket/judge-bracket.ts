import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChildren, inject, input, model, output } from '@angular/core';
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
import { DsBadge } from '../badge/badge';
import { DsButton } from '../button/button';
import { uniqueId } from '../internal/ids';
import { riCheckLineHidden, riMergeCellsHorizontalHidden, riQuestionAnswerLineHidden } from '../internal/remix';
import { DsSpinner } from '../spinner/spinner';

// Styles live in @helloantek/ds-css (classes ds-judge-bracket*); this component renders ds-react's JudgeBracket markup.

export type { BracketMatchStatus as JudgeMatchStatus };

/** An answer in the bracket: one way to do the task. */
export interface JudgeAnswer {
  id: string;
  /** What it does, in a few words: "Idempotency key". */
  name: string;
  /** The logo of the model that wrote it: the name of an `<ng-template dsJudgeBracketIcon>`. */
  icon?: string;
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

const score = (value: number | undefined) => (value === undefined ? '' : value.toFixed(1));

/** A logo, in `currentColor`: `<ng-template dsJudgeBracketIcon="claude"><svg …></svg></ng-template>`. */
@Directive({ selector: 'ng-template[dsJudgeBracketIcon]' })
export class DsJudgeBracketIcon {
  /** The name answers give as `icon`. */
  readonly name = input.required<string>({ alias: 'dsJudgeBracketIcon' });
  readonly template = inject(TemplateRef);
}

/**
 * Figma pattern "Judge Bracket" (`<section dsJudgeBracket>`): a judge model picking the best of several answers in
 * knock-out matches. The winner of each match runs on along a solid elbow, the loser greys out; a match being judged
 * leaves its next slot empty, and a match the judge can't call turns amber and waits for a person to pick. Any match
 * opens below the bracket with both answers, their scores and why; once the final is done, the winner's way turns
 * green and a result offers to use it. Logos are named templates.
 *
 *     <section dsJudgeBracket task="Fix: …" judge="Opus 5.5" [answers]="answers" [matches]="matches" (pick)="pick($event)">
 *       <ng-template dsJudgeBracketIcon="claude"><svg …></svg></ng-template>
 *     </section>
 */
@Component({
  selector: 'section[dsJudgeBracket]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, DsBadge, DsButton, DsSpinner],
  host: {
    '[class]': "'ds-judge-bracket ds-judge-bracket--' + state()",
    '[attr.aria-labelledby]': 'id + "-title " + id + "-task"',
    '[attr.task]': 'null',
    '[attr.answers]': 'null',
    '[attr.matches]': 'null',
    '[attr.judge]': 'null',
    '[attr.open]': 'null',
    '[attr.labels]': 'null',
  },
  template: `
    <header class="ds-judge-bracket__header">
      ${riMergeCellsHorizontalHidden}
      <h3 class="ds-judge-bracket__title" [id]="id + '-title'">{{ t().title }}</h3>
      <span class="ds-judge-bracket__task" [id]="id + '-task'">{{ task() }}</span>
      <span dsBadge variant="tint" [color]="state() === 'done' ? 'green' : state() === 'tie' ? 'amber' : 'blue'" class="ds-judge-bracket__state">{{
        state() === 'done' ? t().done : state() === 'tie' ? t().tie : t().judging
      }}</span>
      <span class="ds-judge-bracket__progress">{{ progress() }}</span>
    </header>
    <div class="ds-judge-bracket__body">
      <div class="ds-judge-bracket__bracket">
        <div class="ds-judge-bracket__board" [style.height.px]="layout().height">
          <svg class="ds-judge-bracket__links" aria-hidden="true">
            @for (link of links(); track $index) {
              <path [attr.d]="link.d" [attr.class]="link.className" />
            }
          </svg>
          @for (round of layout().positions; track r; let r = $index; let last = $last) {
            <div class="ds-judge-bracket__round" [style.left.px]="round[0].x" role="group" [attr.aria-label]="roundNames()[r]">
              <h4 class="ds-judge-bracket__heading">{{ roundNames()[r] }}</h4>
              @for (position of round; track s; let s = $index) {
                @if (answerAt(r, s); as answer) {
                  <button
                    type="button"
                    [class]="entryClass(r, s, answer.id)"
                    [attr.data-answer]="answer.id"
                    [style.top.px]="position.y"
                    [attr.aria-pressed]="open() === matchAt(r, s)"
                    (click)="toggle(matchAt(r, s))"
                  >
                    <span class="ds-judge-bracket__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(answer.icon ?? '') ?? null" /></span>
                    <span class="ds-judge-bracket__name">{{ answer.name }}</span>
                    @if (slotScore(r, s); as value) {
                      <span class="ds-judge-bracket__score">{{ value }}</span>
                    }
                  </button>
                } @else {
                  <div class="ds-judge-bracket__entry ds-judge-bracket__entry--empty" [style.top.px]="position.y">
                    @if (feedingJudged(r, s)) {
                      <span dsSpinner size="sm" decorative></span>
                    }
                    <span class="ds-judge-bracket__name">{{ feedingJudged(r, s) ? t().judgingSlot : t().waitingSlot }}</span>
                  </div>
                }
              }
              @if (last && champion(); as winner) {
                <div class="ds-judge-bracket__winner" [style.top.px]="layout().winner.y - 18">
                  <span class="ds-judge-bracket__winner-label">{{ t().winner }}</span>
                  <div class="ds-judge-bracket__entry ds-judge-bracket__entry--winner">
                    <span class="ds-judge-bracket__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(byId().get(winner)?.icon ?? '') ?? null" /></span>
                    <span class="ds-judge-bracket__name">{{ byId().get(winner)?.name }}</span>
                    <span class="ds-judge-bracket__mark" aria-hidden="true">${riCheckLineHidden}</span>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>
      @if (panel(); as p) {
        <div class="ds-judge-bracket__match">
          <div class="ds-judge-bracket__match-head">
            <h4 class="ds-judge-bracket__match-title">{{ p.title }}</h4>
            <span [class]="p.match.status === 'tie' ? 'ds-judge-bracket__verdict ds-judge-bracket__verdict--tie' : 'ds-judge-bracket__verdict'" role="status">
              @if (p.match.status === 'judging') {
                <span dsSpinner size="sm" decorative></span>
              }
              <span>{{ p.verdict }}</span>
            </span>
          </div>
          <div class="ds-judge-bracket__answers">
            @for (side of p.sides; track side.answer.id) {
              <div [class]="side.won ? 'ds-judge-bracket__answer ds-judge-bracket__answer--winner' : 'ds-judge-bracket__answer'" [attr.data-answer]="side.answer.id">
                <div class="ds-judge-bracket__answer-head">
                  <span class="ds-judge-bracket__icon" aria-hidden="true"><ng-container [ngTemplateOutlet]="icons().get(side.answer.icon ?? '') ?? null" /></span>
                  <span class="ds-judge-bracket__answer-name">{{ side.answer.name }}</span>
                  @if (side.score) {
                    <span class="ds-judge-bracket__answer-score">{{ side.score }}</span>
                  }
                </div>
                <span class="ds-judge-bracket__meta">{{ t().meta(side.answer) }}</span>
                @if (side.answer.summary) {
                  <p class="ds-judge-bracket__summary">{{ side.answer.summary }}</p>
                }
                @if (side.answer.code) {
                  <code class="ds-judge-bracket__code">{{ side.answer.code }}</code>
                }
                @if (p.match.status === 'tie') {
                  <button dsButton variant="outline" size="sm" (click)="pick.emit({ match: p.index, answer: side.answer.id })">{{ t().pick(side.answer.name) }}</button>
                }
              </div>
            }
          </div>
          @if (p.match.why) {
            <div class="ds-judge-bracket__why">
              ${riQuestionAnswerLineHidden}
              <p>{{ p.match.why }}</p>
            </div>
          }
        </div>
      } @else if (result(); as r) {
        <div class="ds-judge-bracket__result">
          <span class="ds-judge-bracket__mark" aria-hidden="true">${riCheckLineHidden}</span>
          <span class="ds-judge-bracket__result-text">
            <strong>{{ r.title }}</strong>
            <span>{{ r.note }}</span>
          </span>
          <button dsButton size="sm" (click)="use.emit(r.id)">{{ t().use }}</button>
        </div>
      }
    </div>
  `,
})
export class DsJudgeBracket {
  /** The task the answers do: "Fix: customers charged twice on retry". */
  readonly task = input.required<string>();
  /** The answers in bracket order: the first two meet in the first match. A power of two. */
  readonly answers = input.required<JudgeAnswer[]>();
  /** The matches, round by round (answers − 1 of them). */
  readonly matches = input.required<JudgeMatch[]>();
  /** The judge model: "Opus 5.5". */
  readonly judge = input.required<string>();
  /** The match shown below the bracket (its index in `matches`); null shows the one being judged, or the result. */
  readonly open = model<number | null>(null);
  readonly labels = input<Partial<JudgeBracketLabels>>({});

  /** A person picks the answer of a match the judge can't call. */
  readonly pick = output<{ match: number; answer: string }>();
  /** Use the winning answer. */
  readonly use = output<string>();

  protected readonly id = uniqueId('ds-judge-bracket');
  private readonly iconTemplates = contentChildren(DsJudgeBracketIcon);
  protected readonly icons = computed(() => new Map(this.iconTemplates().map((icon) => [icon.name(), icon.template])));
  protected readonly t = computed<JudgeBracketLabels>(() => ({ ...LABELS, ...this.labels() }));

  private readonly ids = computed(() => this.answers().map((a) => a.id));
  protected readonly byId = computed(() => new Map(this.answers().map((a) => [a.id, a])));
  private readonly count = computed(() => this.answers().length);
  private readonly slots = computed(() => bracketSlots(this.ids(), this.matches()));
  protected readonly layout = computed(() => bracketLayout(this.count()));
  protected readonly champion = computed(() => bracketWinner(this.ids(), this.matches()));
  private readonly current = computed(() => bracketCurrent(this.matches()));
  protected readonly roundNames = computed(() => bracketRoundNames(this.count(), this.t().rounds, this.t().round));
  protected readonly state = computed(() => {
    const current = this.current();
    return current >= 0 ? (this.matches()[current].status === 'tie' ? 'tie' : 'judging') : this.champion() ? 'done' : 'judging';
  });
  protected readonly progress = computed(() => {
    const matches = this.matches();
    const judged = bracketJudged(matches);
    const current = this.current();
    return this.state() === 'done'
      ? this.t().progressDone(judged, matches.length)
      : this.t().progress(this.roundNames()[bracketMatchPlace(this.count(), current >= 0 ? current : judged).round], judged, matches.length);
  });
  protected readonly links = computed(() => {
    const champion = this.champion();
    return bracketLinks(this.count(), this.matches(), this.slots()).map((link) => ({
      d: link.d,
      className: [`ds-judge-bracket__link`, `ds-judge-bracket__link--${link.kind}`, link.kind === 'won' && champion && link.answer === champion && 'ds-judge-bracket__link--champion'].filter(Boolean).join(' '),
    }));
  });

  protected readonly panel = computed(() => {
    const matches = this.matches();
    const shown = this.open() ?? (this.current() >= 0 ? this.current() : null);
    const match = shown !== null ? matches[shown] : undefined;
    if (shown === null || !match) return null;
    const t = this.t();
    const place = bracketMatchPlace(this.count(), shown);
    const pair = bracketPair(this.slots(), this.count(), shown);
    const [a, b] = [score(match.scores?.[0]), score(match.scores?.[1])];
    const scored = (match.status === 'done' || match.status === 'tie') && !!match.scores;
    return {
      index: shown,
      match,
      title: t.match(this.roundNames()[place.round], place.index + 1, place.round === this.roundNames().length - 1),
      verdict: match.status === 'judging' ? t.comparing(this.judge()) : match.status === 'tie' ? t.tooClose(a, b) : match.status === 'done' ? t.scored(this.judge(), a, b) : t.notJudged,
      sides: pair.flatMap((answerId, side) => {
        const answer = answerId ? this.byId().get(answerId) : undefined;
        return answer ? [{ answer, won: match.status === 'done' && match.winner === answer.id, score: scored ? score(match.scores![side]) : '' }] : [];
      }),
    };
  });

  protected readonly result = computed(() => {
    const champion = this.champion();
    const answer = champion ? this.byId().get(champion) : undefined;
    if (!champion || !answer) return null;
    const matches = this.matches();
    const slots = this.slots();
    const count = this.count();
    const beaten = matches
      .map((m, index) => ({ m, pair: bracketPair(slots, count, index) }))
      .filter(({ m, pair }) => m.status === 'done' && m.winner === champion && pair.includes(champion))
      .map(({ pair }) => this.byId().get(pair[0] === champion ? pair[1]! : pair[0]!)?.name ?? '');
    const finalScores = matches[count - 2]?.scores;
    const championScore = finalScores ? finalScores[slots[slots.length - 1][0] === champion ? 0 : 1] : undefined;
    return { id: champion, title: this.t().wins(answer.name, score(championScore)), note: this.t().beat(beaten, answer) };
  });

  protected answerAt(round: number, slot: number) {
    const id = this.slots()[round][slot];
    return id ? (this.byId().get(id) ?? null) : null;
  }

  protected matchAt(round: number, slot: number) {
    return bracketMatchIndex(this.count(), round, Math.floor(slot / 2));
  }

  protected slotScore(round: number, slot: number) {
    const m = this.matches()[this.matchAt(round, slot)];
    return m?.status === 'done' && m.scores ? score(m.scores[slot % 2]) : '';
  }

  protected feedingJudged(round: number, slot: number) {
    return round > 0 && this.matches()[bracketMatchIndex(this.count(), round - 1, slot)]?.status === 'judging';
  }

  protected entryClass(round: number, slot: number, answer: string) {
    const index = this.matchAt(round, slot);
    const match = this.matches()[index];
    const kind = match?.status === 'done' ? (match.winner === answer ? 'advanced' : 'out') : match?.status === 'tie' ? 'tie' : 'advanced';
    return ['ds-judge-bracket__entry', `ds-judge-bracket__entry--${kind}`, this.champion() === answer && 'ds-judge-bracket__entry--champion', this.open() === index && 'ds-judge-bracket__entry--open']
      .filter(Boolean)
      .join(' ');
  }

  protected toggle(index: number) {
    this.open.set(this.open() === index ? null : index);
  }
}
