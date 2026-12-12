// Root Cause Tree maths shared by the adapters: where each hypothesis sits under the failure, the dashed links of the
// tree with its AND / OR gates, and the lit way down to the hypotheses still in play.

import { roundedPath } from './graph.ts';

export type CauseStatus = 'failed' | 'checking' | 'confirmed' | 'cause' | 'ruled-out' | 'untested';

export interface CauseNodeLike {
  id: string;
  status: CauseStatus;
  children?: readonly CauseNodeLike[];
}

/** Every hypothesis under the failure, depth first. */
export function causeHypotheses<T extends CauseNodeLike>(root: T): T[] {
  const out: T[] = [];
  const walk = (node: T) => (node.children ?? []).forEach((child) => (out.push(child as T), walk(child as T)));
  walk(root);
  return out;
}

/** Where the investigation stands: found a cause, still investigating, or stuck with every hypothesis ruled out. */
export function causeState(root: CauseNodeLike): 'found' | 'investigating' | 'stuck' {
  const all = causeHypotheses(root);
  if (all.some((n) => n.status === 'cause')) return 'found';
  if (all.length > 0 && all.every((n) => n.status === 'ruled-out')) return 'stuck';
  return 'investigating';
}

/** Hypotheses, and how many are ruled out. */
export function causeTotals(root: CauseNodeLike) {
  const all = causeHypotheses(root);
  return { hypotheses: all.length, ruledOut: all.filter((n) => n.status === 'ruled-out').length };
}

/** A hypothesis still in play lights the way down to it. */
export const causeLit = (status: CauseStatus) => status === 'checking' || status === 'confirmed' || status === 'cause';

export interface CauseGeometry {
  nodeWidth: number;
  /** The failure on top is wider. */
  rootWidth: number;
  nodeHeight: number;
  /** Column pitch, and the gap from a node's bottom to its children's tops. */
  pitch: number;
  gap: number;
  /** A link starts this far under its node; the bus runs this far under it. */
  start: number;
  bus: number;
  /** Room under the last row. */
  bottom: number;
}

export const CAUSE_GEOMETRY: CauseGeometry = { nodeWidth: 188, rootWidth: 236, nodeHeight: 88, pitch: 210, gap: 52, start: 8, bus: 32, bottom: 8 };

export interface CausePlace {
  x: number;
  y: number;
  w: number;
}

export interface CauseLayout {
  places: Record<string, CausePlace>;
  /** A gate per node with children: centred on the bus, under its node. */
  gates: { id: string; x: number; y: number }[];
  /** The tree's dashed links, one path. */
  links: string;
  /** The lit way down: one path per hypothesis in play. */
  lit: { id: string; d: string }[];
  width: number;
  height: number;
}

/**
 * Lays the tree out in columns: each row packs its nodes left to right, a node no further left than its parent, and
 * the failure on top is centred over its hypotheses. Each parent drops a line to a bus its children hang from.
 */
export function causeLayout(root: CauseNodeLike, g: CauseGeometry = CAUSE_GEOMETRY): CauseLayout {
  const columns: Record<string, number> = {};
  const rows: CauseNodeLike[][] = [];
  const depth: Record<string, number> = {};
  const visit = (node: CauseNodeLike, d: number) => {
    depth[node.id] = d;
    (rows[d] ??= []).push(node);
    (node.children ?? []).forEach((child) => visit(child, d + 1));
  };
  visit(root, 0);
  const parent: Record<string, string> = {};
  const link = (node: CauseNodeLike) => (node.children ?? []).forEach((child) => ((parent[child.id] = node.id), link(child)));
  link(root);
  columns[root.id] = 0;
  for (let d = 1; d < rows.length; d++) {
    let next = 0;
    for (const node of rows[d]) {
      const col = Math.max(next, d === 1 ? 0 : columns[parent[node.id]]);
      columns[node.id] = col;
      next = col + 1;
    }
  }
  const count = Math.max(1, ...Object.entries(columns).filter(([id]) => id !== root.id).map(([, c]) => c + 1));
  const width = Math.max(count * g.pitch - (g.pitch - g.nodeWidth), g.rootWidth);
  const rowY = (d: number) => d * (g.nodeHeight + g.gap);
  const places: Record<string, CausePlace> = {};
  places[root.id] = { x: width / 2 - g.rootWidth / 2, y: 0, w: g.rootWidth };
  for (let d = 1; d < rows.length; d++) for (const node of rows[d]) places[node.id] = { x: columns[node.id] * g.pitch, y: rowY(d), w: g.nodeWidth };

  const centre = (id: string) => places[id].x + places[id].w / 2;
  const gates: CauseLayout['gates'] = [];
  const dashed: string[] = [];
  const lit: CauseLayout['lit'] = [];
  const walk = (node: CauseNodeLike, litAbove: boolean) => {
    const kids = node.children ?? [];
    if (!kids.length) return;
    const px = centre(node.id);
    const bottom = places[node.id].y + g.nodeHeight;
    const start = bottom + g.start;
    const bus = bottom + g.bus;
    const top = bottom + g.gap;
    const xs = [px, ...kids.map((k) => centre(k.id))];
    dashed.push(`M${px} ${start}V${bus}`, `M${Math.min(...xs)} ${bus}H${Math.max(...xs)}`);
    gates.push({ id: node.id, x: px, y: bus });
    for (const kid of kids) {
      const cx = centre(kid.id);
      dashed.push(`M${cx} ${bus}V${top}`);
      const on = litAbove && causeLit(kid.status);
      if (on) lit.push({ id: kid.id, d: roundedPath([[px, start], [px, bus], [cx, bus], [cx, top]]) });
      walk(kid, on);
    }
  };
  walk(root, true);
  const last = rows.length - 1;
  return { places, gates, links: dashed.join(''), lit, width, height: rowY(last) + g.nodeHeight + g.bottom };
}
