// Judge Bracket maths shared by the adapters: who meets whom in a single-elimination bracket, where each slot sits,
// and the links from a match to the next round.

export type BracketMatchStatus = 'waiting' | 'judging' | 'tie' | 'done';

export interface BracketMatchLike {
  status?: BracketMatchStatus;
  /** The answer that won (when done). */
  winner?: string;
}

/** Rounds in a bracket of `count` answers (a power of two): 8 → 3. */
export const bracketRounds = (count: number) => Math.max(1, Math.round(Math.log2(Math.max(2, count))));

/** Index of match `index` of round `round` in the flat list (round 0 first). */
export function bracketMatchIndex(count: number, round: number, index: number) {
  let offset = 0;
  for (let r = 0; r < round; r++) offset += count / 2 ** (r + 1);
  return offset + index;
}

/**
 * Who stands in each slot of each round: round 0 is the answers in bracket order, a later slot holds the winner of the
 * match that feeds it (or null while that match is not decided). Each round lists its slots; slots 2i and 2i+1 meet.
 */
export function bracketSlots(answers: readonly string[], matches: readonly BracketMatchLike[]): (string | null)[][] {
  const rounds = bracketRounds(answers.length);
  const slots: (string | null)[][] = [answers.slice()];
  for (let r = 0; r < rounds - 1; r++) {
    const prev = slots[r];
    const next: (string | null)[] = [];
    for (let i = 0; i < prev.length / 2; i++) {
      const match = matches[bracketMatchIndex(answers.length, r, i)];
      next.push(match?.status === 'done' && match.winner && (match.winner === prev[2 * i] || match.winner === prev[2 * i + 1]) ? match.winner : null);
    }
    slots.push(next);
  }
  return slots;
}

/** The bracket's winner: the winner of the last match, once it is done. */
export function bracketWinner(answers: readonly string[], matches: readonly BracketMatchLike[]) {
  const last = matches[answers.length - 2];
  return last?.status === 'done' ? (last.winner ?? null) : null;
}

/** The match in progress: the first being judged, else the first the judge could not call. -1 when none. */
export const bracketCurrent = (matches: readonly BracketMatchLike[]) => {
  const judging = matches.findIndex((m) => m.status === 'judging');
  return judging >= 0 ? judging : matches.findIndex((m) => m.status === 'tie');
};

export interface BracketGeometry {
  /** Slot size and gaps, px. */
  slotWidth: number;
  slotHeight: number;
  columnGap: number;
  /** Between the two answers of a first-round match, and between two first-round matches. */
  pairGap: number;
  groupGap: number;
  /** Room above the first slot (the round names). */
  top: number;
}

export const BRACKET_GEOMETRY: BracketGeometry = { slotWidth: 186, slotHeight: 32, columnGap: 25, pairGap: 6, groupGap: 16, top: 22 };

/**
 * Where every slot sits (its top left corner): the first round stacked in pairs, each later slot level with the middle
 * of the two slots that feed it. Also the place of the winner's slot, between the final's two, and the height.
 */
export function bracketLayout(count: number, g: BracketGeometry = BRACKET_GEOMETRY) {
  const rounds = bracketRounds(count);
  const positions: { x: number; y: number }[][] = [];
  const first: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const pair = Math.floor(i / 2);
    first.push({ x: 0, y: g.top + pair * (2 * g.slotHeight + g.pairGap + g.groupGap) + (i % 2) * (g.slotHeight + g.pairGap) });
  }
  positions.push(first);
  for (let r = 1; r < rounds; r++) {
    const prev = positions[r - 1];
    const x = r * (g.slotWidth + g.columnGap);
    const round: { x: number; y: number }[] = [];
    for (let i = 0; i < prev.length / 2; i++) round.push({ x, y: (prev[2 * i].y + prev[2 * i + 1].y) / 2 });
    positions.push(round);
  }
  const final = positions[rounds - 1];
  const height = first[count - 1].y + g.slotHeight;
  return { positions, winner: { x: final[0].x, y: (final[0].y + final[1].y) / 2 }, height, width: rounds * g.slotWidth + (rounds - 1) * g.columnGap };
}

export interface BracketLink {
  /** SVG path in the bracket's own px. */
  d: string;
  /** won: the winner's way on (solid); open: a way not decided or lost (dashed). */
  kind: 'won' | 'open';
  /** The round and slot it leaves (slot -1: the stub into the next slot of an undecided match). */
  round: number;
  slot: number;
  /** Who walks it: the answer in that slot. */
  answer: string | null;
}

/**
 * The links from each match to the slot it feeds: the winner's way is one elbow (rounded with `radius`), the loser's
 * and an undecided match's ways are straight dashed lines to the elbow, which an undecided match carries on to the
 * next slot.
 */
export function bracketLinks(count: number, matches: readonly BracketMatchLike[], slots: (string | null)[][], g: BracketGeometry = BRACKET_GEOMETRY, radius = 8): BracketLink[] {
  const { positions } = bracketLayout(count, g);
  const links: BracketLink[] = [];
  const mid = (p: { y: number }) => p.y + g.slotHeight / 2;
  for (let r = 0; r < positions.length - 1; r++) {
    for (let i = 0; i < positions[r].length / 2; i++) {
      const match = matches[bracketMatchIndex(count, r, i)];
      const target = positions[r + 1][i];
      const ty = mid(target);
      const x0 = positions[r][2 * i].x + g.slotWidth;
      const ex = x0 + g.columnGap / 2;
      for (const side of [0, 1]) {
        const slot = 2 * i + side;
        const y = mid(positions[r][slot]);
        const won = match?.status === 'done' && match.winner !== undefined && match.winner === slots[r][slot];
        if (won) {
          const dir = ty > y ? 1 : -1;
          const rad = Math.min(radius, Math.abs(ty - y) / 2, g.columnGap / 2);
          const d = Math.abs(ty - y) < 0.5
            ? `M${x0},${y}H${target.x}`
            : `M${x0},${y}H${ex - rad}Q${ex},${y},${ex},${y + dir * rad}V${ty - dir * rad}Q${ex},${ty},${ex + rad},${ty}H${target.x}`;
          links.push({ d, kind: 'won', round: r, slot, answer: slots[r][slot] });
        } else links.push({ d: `M${x0},${y}H${ex}V${ty}`, kind: 'open', round: r, slot, answer: slots[r][slot] });
      }
      if (match?.status !== 'done') links.push({ d: `M${ex},${ty}H${target.x}`, kind: 'open', round: r, slot: -1, answer: null });
    }
  }
  return links;
}

/** Which round a match is in, and its place in that round: match 5 of an 8-answer bracket is the second semifinal. */
export function bracketMatchPlace(count: number, match: number) {
  let offset = 0;
  for (let round = 0; round < bracketRounds(count); round++) {
    const size = count / 2 ** (round + 1);
    if (match < offset + size) return { round, index: match - offset };
    offset += size;
  }
  return { round: bracketRounds(count) - 1, index: 0 };
}

/** The two slots a match puts against each other. */
export function bracketPair(slots: (string | null)[][], count: number, match: number): [string | null, string | null] {
  const { round, index } = bracketMatchPlace(count, match);
  return [slots[round]?.[2 * index] ?? null, slots[round]?.[2 * index + 1] ?? null];
}

/** Matches the judge has scored: decided, or too close to call. */
export const bracketJudged = (matches: readonly BracketMatchLike[]) => matches.filter((m) => m.status === 'done' || m.status === 'tie').length;

/** Names of the rounds in play order: Quarterfinal, Semifinal, Final; `names` lists them from the last round back, and earlier rounds are "Round of 16"… */
export function bracketRoundNames(count: number, names: readonly string[] = ['Final', 'Semifinal', 'Quarterfinal'], round = (size: number) => `Round of ${size}`) {
  const rounds = bracketRounds(count);
  return Array.from({ length: rounds }, (_, r) => names[rounds - 1 - r] ?? round(count / 2 ** r));
}
