// Context Map maths shared by the adapters: a treemap of what fills an agent's context window. Parts sit in columns
// by group (in the order the groups first come), each column as wide as its share of the window; inside a column the
// parts are laid out as a squarified treemap (Bruls, Huizing, van Wijk), and the free space is the last column.

export interface MapRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Squarified treemap of `values` (largest first works best) in `box`; returns one rectangle per value, in order. */
export function squarify(values: number[], box: MapRect): MapRect[] {
  const out: MapRect[] = new Array(values.length);
  const total = values.reduce((a, b) => a + b, 0);
  if (total <= 0 || box.w <= 0 || box.h <= 0) return values.map(() => ({ x: box.x, y: box.y, w: 0, h: 0 }));
  const scale = (box.w * box.h) / total;
  let rest = { ...box };
  let i = 0;
  const worst = (row: number[], side: number) => {
    const sum = row.reduce((a, b) => a + b, 0);
    const max = Math.max(...row);
    const min = Math.min(...row);
    return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
  };
  while (i < values.length) {
    // Lay a row along the shorter side of what is left.
    const horizontal = rest.w >= rest.h;
    const side = horizontal ? rest.h : rest.w;
    const row = [values[i] * scale];
    let j = i + 1;
    while (j < values.length && worst([...row, values[j] * scale], side) <= worst(row, side)) row.push(values[j++] * scale);
    const sum = row.reduce((a, b) => a + b, 0);
    const thick = sum / side;
    let at = 0;
    row.forEach((area, k) => {
      const length = area / thick;
      out[i + k] = horizontal ? { x: rest.x, y: rest.y + at, w: thick, h: length } : { x: rest.x + at, y: rest.y, w: length, h: thick };
      at += length;
    });
    rest = horizontal ? { x: rest.x + thick, y: rest.y, w: rest.w - thick, h: rest.h } : { x: rest.x, y: rest.y + thick, w: rest.w, h: rest.h - thick };
    i = j;
  }
  return out;
}

export interface ContextPartLike {
  id: string;
  tokens: number;
  /** The column it sits in. */
  group: string;
}

/**
 * Where every part of the window sits in a `width` × `height` map: columns by group (as wide as their share of
 * `window`), the free space last and at least `minFree` px wide, `gap` px between tiles and `inset` px around them.
 * Rectangles are rounded to 0.1 px.
 */
export function contextLayout(parts: ContextPartLike[], window: number, width: number, height: number, gap = 4, inset = 2, minFree = 44) {
  const used = parts.reduce((sum, part) => sum + part.tokens, 0);
  const total = Math.max(window, used);
  const groups: { id: string; parts: ContextPartLike[]; tokens: number }[] = [];
  for (const part of parts) {
    let group = groups.find((g) => g.id === part.group);
    if (!group) groups.push((group = { id: part.group, parts: [], tokens: 0 }));
    group.parts.push(part);
    group.tokens += part.tokens;
  }
  const free = total - used;
  const columns = [...groups.map((g) => g.tokens), ...(free > 0 ? [free] : [])];
  // Lay out with room for one more gap, then take the gap off every tile.
  const round = (r: MapRect): MapRect => ({ x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.max(0, Math.round((r.w - gap) * 10) / 10), h: Math.max(0, Math.round((r.h - gap) * 10) / 10) });
  const inner = { x: inset, y: inset, w: width - 2 * inset + gap, h: height - 2 * inset + gap };
  // The free space keeps room for its label; the parts share what is left.
  const freeWidth = free > 0 ? Math.max((free / total) * inner.w, minFree + gap) : 0;
  let x = inner.x;
  const cols = columns.map((tokens, index) => {
    const w = index === groups.length ? freeWidth : used > 0 ? (tokens / used) * (inner.w - freeWidth) : 0;
    const col = { x, y: inner.y, w, h: inner.h };
    x += w;
    return col;
  });
  const tiles: Record<string, MapRect> = {};
  groups.forEach((group, index) => {
    const order = group.parts.map((part, k) => ({ part, k })).sort((a, b) => b.part.tokens - a.part.tokens || a.k - b.k);
    const rects = squarify(
      order.map(({ part }) => part.tokens),
      cols[index],
    );
    order.forEach(({ part }, k) => (tiles[part.id] = round(rects[k])));
  });
  return { tiles, free: free > 0 ? round(cols[cols.length - 1]) : undefined, used, total };
}

/** How full the window is: `ok` under 80%, `warn` from 80%, `full` from the compaction threshold. */
export function contextLevel(used: number, window: number, compactAt = 0.95): 'ok' | 'warn' | 'full' {
  const share = window > 0 ? used / window : 1;
  return share >= compactAt ? 'full' : share >= 0.8 ? 'warn' : 'ok';
}
