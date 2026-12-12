// Decision Tree links shared by the adapters, measured from the rendered nodes: the question branches out to every
// option on one bus, each option to its follow-up question and outcomes on another, and the way to the chosen (or
// the agent's picked) option and outcome is drawn again on top, lit.

import { busPaths, roundedPath, type Point } from './graph.ts';

export interface DecisionLinks {
  /** Every link, one path. */
  base: string;
  /** The lit way, one path ('' when nothing is lit). */
  lit: string;
}

/** The branch of a person's own answer ("Other…"). */
export const DECISION_OTHER = 'other';

const round = (v: number) => Math.round(v * 2) / 2;

/**
 * Measures the links of a `.ds-decision-tree__tree`: the question's right edge joins every option's left edge on a bus
 * 15 px out; an option's right edge joins its follow-up chip and outcomes (or the person's own answer) on a bus 16 px
 * out. `lit` is the option (and outcome) whose way is drawn again on top.
 */
export function measureDecisionLinks(tree: Element | null, lit: { option: string; outcome?: string } | null): DecisionLinks | null {
  if (!tree) return null;
  const origin = tree.getBoundingClientRect();
  const edge = (node: Element | null, side: 'left' | 'right'): Point | null => {
    if (!node) return null;
    const r = node.getBoundingClientRect();
    return [round((side === 'left' ? r.left : r.right) - origin.left), round(r.top + r.height / 2 - origin.top)];
  };
  const q = edge(tree.querySelector('.ds-decision-tree__question'), 'right');
  if (!q) return null;
  const paths = (bus: { trunk: string; stubs: (string | null)[] }) => [bus.trunk, ...bus.stubs.filter((s): s is string => !!s)];
  const base: string[] = [];
  const on: string[] = [];
  const branches = [...tree.querySelectorAll<HTMLElement>('.ds-decision-tree__branch')];
  const trunk = q[0] + 15;
  base.push(...paths(busPaths([q, ...branches.map((b) => edge(b.querySelector('.ds-decision-tree__option'), 'left')!)], { trunk })));
  for (const branch of branches) {
    const option = branch.querySelector('.ds-decision-tree__option');
    const from = edge(option, 'right')!;
    const taps = [...branch.querySelectorAll('.ds-decision-tree__then, .ds-decision-tree__outcome, .ds-decision-tree__own')].map((node) => edge(node, 'left')!);
    if (taps.length) base.push(...paths(busPaths([from, ...taps], { trunk: from[0] + 16 })));
    if (!lit || branch.dataset.option !== lit.option) continue;
    const to = edge(option, 'left')!;
    on.push(roundedPath([q, [trunk, q[1]], [trunk, to[1]], to]));
    const end = edge(branch.querySelector(lit.option === DECISION_OTHER ? '.ds-decision-tree__own' : `.ds-decision-tree__outcome[data-outcome="${lit.outcome}"]`), 'left');
    if (!end) continue;
    const then = edge(branch.querySelector('.ds-decision-tree__then'), 'left');
    on.push(...paths(busPaths(then ? [from, then, end] : [from, end], { trunk: from[0] + 16 })));
  }
  return { base: base.join(''), lit: on.join('') };
}

export const sameDecisionLinks = (a: DecisionLinks | null, b: DecisionLinks | null) => a === b || (!!a && !!b && a.base === b.base && a.lit === b.lit);
