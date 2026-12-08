// Graphs the multi-agent patterns share (Agent Tree, Agent Graph, Tool Access Map): orthogonal links with rounded
// corners, a bus that joins one node to many, links routed like a circuit between placed nodes, where a short pulse
// runs along a link, which node an arrow key moves to, and measuring anchors in a rendered layout.

/** A point in a drawing's own coordinates (CSS pixels from its top left corner). */
export type Point = readonly [x: number, y: number];

/** The corner radius of every link (Sort UI 2.0 draws connectors with radius 8). */
export const LINK_RADIUS = 8;

const half = (value: number) => Math.round(value * 2) / 2;
const num = (value: number) => String(Math.round(value * 100) / 100);
const same = (a: Point, b: Point) => Math.abs(a[0] - b[0]) < 0.01 && Math.abs(a[1] - b[1]) < 0.01;

/** Drops repeated points and points in the middle of a straight run, so every point left is a real corner. */
export function simplifyRoute(points: readonly Point[]): Point[] {
  const out: Point[] = [];
  for (const point of points) {
    if (out.length > 0 && same(out[out.length - 1], point)) continue;
    if (out.length >= 2) {
      const a = out[out.length - 2];
      const b = out[out.length - 1];
      const straight = (Math.abs(a[0] - b[0]) < 0.01 && Math.abs(b[0] - point[0]) < 0.01) || (Math.abs(a[1] - b[1]) < 0.01 && Math.abs(b[1] - point[1]) < 0.01);
      if (straight) out[out.length - 1] = point;
      else out.push(point);
    } else out.push(point);
  }
  return out;
}

/**
 * An orthogonal polyline as an SVG path with every corner rounded. A corner never takes more than half of a segment it
 * shares with another corner, nor more than a whole end segment, so short jogs stay smooth.
 */
export function roundedPath(points: readonly Point[], radius = LINK_RADIUS): string {
  const route = simplifyRoute(points);
  if (route.length < 2) return '';
  let d = `M${num(route[0][0])} ${num(route[0][1])}`;
  for (let i = 1; i < route.length - 1; i++) {
    const [px, py] = route[i - 1];
    const [cx, cy] = route[i];
    const [nx, ny] = route[i + 1];
    const lenIn = Math.hypot(cx - px, cy - py);
    const lenOut = Math.hypot(nx - cx, ny - cy);
    const r = Math.min(radius, i === 1 ? lenIn : lenIn / 2, i === route.length - 2 ? lenOut : lenOut / 2);
    const ax = cx - ((cx - px) / lenIn) * r;
    const ay = cy - ((cy - py) / lenIn) * r;
    const bx = cx + ((nx - cx) / lenOut) * r;
    const by = cy + ((ny - cy) / lenOut) * r;
    d += `L${num(ax)} ${num(ay)}Q${num(cx)} ${num(cy)} ${num(bx)} ${num(by)}`;
  }
  const [lx, ly] = route[route.length - 1];
  return `${d}L${num(lx)} ${num(ly)}`;
}

/** The length of a polyline (its rounded corners make it a few pixels shorter; a pulse does not notice). */
export function routeLength(points: readonly Point[]): number {
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return length;
}

/** A tap on a bus: a node's anchor, and whether its stub is drawn on its own (a dashed link to a tool it cannot use). */
export interface BusTap {
  at: Point;
  detached?: boolean;
}

export interface BusOptions {
  /** Where the trunk runs: its x for a vertical bus, its y for a horizontal one. */
  trunk: number;
  /** `'y'`: the trunk runs down (taps to its left and right); `'x'`: it runs across (taps above and below). */
  axis?: 'x' | 'y';
  radius?: number;
}

/** A bus as SVG paths: the trunk with the outermost taps turned into it, and a straight stub for every other tap. */
export interface BusPaths {
  trunk: string;
  /** One per tap, in the order given: the stub's path, or null when the trunk already reaches the tap. */
  stubs: (string | null)[];
}

/**
 * One node joined to many by a single trunk, like Sort UI 2.0's connectors: the outermost attached taps turn into the
 * trunk with rounded corners, the others meet it in straight stubs. The trunk spans every tap; a detached tap gets its
 * stub on its own (so it can be dashed) and only stretches the trunk.
 */
export function busPaths(taps: readonly (BusTap | Point)[], { trunk, axis = 'y', radius = LINK_RADIUS }: BusOptions): BusPaths {
  // Work with the trunk running down: `along` is the position on the trunk, `cross` the distance across it.
  const list = taps.map((tap): BusTap => (Array.isArray(tap) ? { at: tap as Point } : (tap as BusTap))).map((tap) => {
    const [x, y] = tap.at;
    return { along: axis === 'y' ? y : x, cross: axis === 'y' ? x : y, detached: tap.detached ?? false };
  });
  const flip = (points: Point[]): Point[] => (axis === 'y' ? points : points.map(([cross, along]) => [along, cross] as Point));
  const stubs: (string | null)[] = list.map(() => null);
  if (list.length === 0) return { trunk: '', stubs };
  const alongs = list.map((tap) => tap.along);
  const start = Math.min(...alongs);
  const end = Math.max(...alongs);
  const attached = list.map((tap, index) => ({ ...tap, index })).filter((tap) => !tap.detached);
  const first = attached.find((tap) => tap.along === start);
  const last = [...attached].reverse().find((tap) => tap.along === end && tap !== first);
  const points: Point[] = [];
  if (first) points.push([first.cross, start]);
  points.push([trunk, start], [trunk, end]);
  if (last) points.push([last.cross, end]);
  list.forEach((tap, index) => {
    if (index === first?.index || index === last?.index || Math.abs(tap.cross - trunk) < 0.01) return;
    stubs[index] = roundedPath(flip([[tap.cross, tap.along], [trunk, tap.along]]), radius);
  });
  return { trunk: roundedPath(flip(points), radius), stubs };
}

/** A node placed in a graph: its centre and the half size of its tile. */
export interface PlacedNode {
  x: number;
  y: number;
  /** Half the tile's side (15 for a 30 px tool). */
  half: number;
  /** Room under the tile its labels take: a link leaving the node's bottom starts below them. */
  below?: number;
}

export type RouteKind = 'elbow' | 'corner';

type Side = 'left' | 'right' | 'top' | 'bottom';

/** The side of `a` a link to `b` leaves from: top or bottom when they line up vertically, else left or right. */
function sideTowards(a: PlacedNode, b: PlacedNode): Side {
  if (Math.abs(b.x - a.x) < 1) return b.y > a.y ? 'bottom' : 'top';
  return b.x > a.x ? 'right' : 'left';
}

/** The side of `b` a link from `a` arrives at: a corner route comes in from above or below. */
function sideFrom(a: PlacedNode, b: PlacedNode, kind: RouteKind): Side {
  if (Math.abs(a.x - b.x) < 1 || (kind === 'corner' && Math.abs(a.y - b.y) >= 1)) return a.y > b.y ? 'bottom' : 'top';
  return a.x > b.x ? 'right' : 'left';
}

const anchor = (node: PlacedNode, side: Side, offset: number): Point => {
  switch (side) {
    case 'left':
      return [node.x - node.half, node.y + offset];
    case 'right':
      return [node.x + node.half, node.y + offset];
    case 'top':
      return [node.x + offset, node.y - node.half];
    default:
      return [node.x + offset, node.y + node.half + (node.below ?? 0)];
  }
};

export interface GraphLinkLike {
  from: string;
  to: string;
  /** `'elbow'` (default): across, down or up halfway, across again. `'corner'`: across, then down or up into the node. */
  route?: RouteKind;
}

/** Links that leave one side of a node side by side, this far apart. */
export const LINK_SPREAD = 16;

/**
 * Routes every link between placed nodes like a circuit: straight when the nodes line up, else across, along and
 * across again with rounded corners (or across and into the node from above or below). Links that share a side of a
 * node leave it side by side, ordered so they do not cross. Returns each link's points, in the order given; a link to a
 * node that is not placed gets none.
 */
export function graphRoutes(nodes: Readonly<Record<string, PlacedNode>>, links: readonly GraphLinkLike[]): (Point[] | null)[] {
  // Which links use each side of each node, to spread them.
  const ends = links.map((link) => {
    const a = nodes[link.from];
    const b = nodes[link.to];
    if (!a || !b) return null;
    const kind = link.route ?? 'elbow';
    return { a, b, out: sideTowards(a, b), in: sideFrom(a, b, kind) };
  });
  const slots = new Map<string, { link: number; end: 'out' | 'in'; key: number }[]>();
  ends.forEach((end, index) => {
    if (!end) return;
    const link = links[index];
    for (const which of ['out', 'in'] as const) {
      const node = which === 'out' ? link.from : link.to;
      const side = end[which];
      const other = which === 'out' ? end.b : end.a;
      const key = side === 'left' || side === 'right' ? other.y : other.x;
      const id = `${node}|${side}`;
      slots.set(id, [...(slots.get(id) ?? []), { link: index, end: which, key }]);
    }
  });
  const offsets = new Map<string, number>();
  for (const list of slots.values()) {
    const sorted = [...list].sort((p, q) => p.key - q.key || p.link - q.link);
    sorted.forEach((slot, i) => offsets.set(`${slot.link}|${slot.end}`, (i - (list.length - 1) / 2) * LINK_SPREAD));
  }
  return ends.map((end, index) => {
    if (!end) return null;
    const start = anchor(end.a, end.out, offsets.get(`${index}|out`) ?? 0);
    const stop = anchor(end.b, end.in, offsets.get(`${index}|in`) ?? 0);
    const horizontalStart = end.out === 'left' || end.out === 'right';
    const horizontalStop = end.in === 'left' || end.in === 'right';
    if (horizontalStart && horizontalStop) {
      if (Math.abs(start[1] - stop[1]) < 0.5) return [start, [stop[0], start[1]] as Point];
      const mid = half((start[0] + stop[0]) / 2);
      return [start, [mid, start[1]] as Point, [mid, stop[1]] as Point, stop];
    }
    if (!horizontalStart && !horizontalStop) {
      if (Math.abs(start[0] - stop[0]) < 0.5) return [start, [start[0], stop[1]] as Point];
      const mid = half((start[1] + stop[1]) / 2);
      return [start, [start[0], mid] as Point, [stop[0], mid] as Point, stop];
    }
    return [start, [stop[0], start[1]] as Point, stop];
  });
}

/**
 * Where a short pulse sits on a link when it does not move: in the middle. Returns the SVG `stroke-dasharray` and
 * `stroke-dashoffset` that draw a dash of `dash` pixels there, and the offsets an animation runs between to carry it
 * from the start of the link to its end.
 */
export function pulseDash(length: number, dash = 16) {
  const gap = Math.max(length, dash);
  return {
    dasharray: `${num(dash)} ${num(gap)}`,
    rest: num(-(length - dash) / 2),
    from: num(dash),
    to: num(-length),
  };
}

export type GraphKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';

/**
 * The node an arrow key moves to: the nearest one in that direction, preferring nodes in line with the current one.
 * Home and End go to the first and last. Null when there is none that way.
 */
export function graphKeyTarget(points: readonly Point[], current: number, key: string): number | null {
  if (points.length === 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return points.length - 1;
  const here = points[current];
  if (!here) return 0;
  const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
  if (!dir) return null;
  let best: number | null = null;
  let bestScore = Infinity;
  points.forEach(([x, y], index) => {
    if (index === current) return;
    const along = (x - here[0]) * dir[0] + (y - here[1]) * dir[1];
    if (along <= 0.5) return;
    const across = Math.abs((x - here[0]) * dir[1] - (y - here[1]) * dir[0]);
    // Off to the side costs twice as much as going further.
    const score = along + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = index;
    }
  });
  return best;
}

export type AnchorSide = 'top' | 'bottom' | 'left' | 'right' | 'center';

/** The anchor of each element (the middle of one of its sides, or its centre) relative to `box`, in half pixels. */
export function measureAnchors(box: Element | null, elements: Iterable<Element>, side: AnchorSide): Point[] {
  if (!box) return [];
  const origin = box.getBoundingClientRect();
  return [...elements].map((el) => {
    const rect = el.getBoundingClientRect();
    const x = side === 'left' ? rect.left : side === 'right' ? rect.right : rect.left + rect.width / 2;
    const y = side === 'top' ? rect.top : side === 'bottom' ? rect.bottom : rect.top + rect.height / 2;
    return [half(x - origin.left), half(y - origin.top)] as Point;
  });
}

/** Two measurements are the same drawing (to skip a re-render). */
export function samePoints(a: readonly Point[] | null, b: readonly Point[] | null): boolean {
  if (a === b) return true;
  if (!a || !b || a.length !== b.length) return false;
  return a.every((point, i) => same(point, b[i]));
}
