// Agent Queue: the queue-depth chart (a smooth step line, its area, the paused stretch) and the latest value's place.

import { niceMax } from './chart.ts';

export interface QueueDepthChart {
  /** The top of the scale; ticks at max, max / 2 and 0. */
  max: number;
  /** The live line and its area, in a `0 0 width height` box. */
  line: string;
  area: string;
  /** From `pausedFrom` on: where the band starts (x) and the paused line and area. */
  paused?: { x: number; line: string; area: string };
  /** The latest value: where its dot sits, in percent of the plot, and whether its label goes under it. */
  now: { value: number; left: number; top: number; below: boolean };
}

const r = (v: number) => Math.round(v * 100) / 100;

/** A line through the points that leaves and enters each one level: half-way between two, it turns. */
export function bumpPath(points: readonly (readonly [number, number])[]): string {
  if (points.length === 0) return '';
  let d = `M${r(points[0]![0])} ${r(points[0]![1])}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]!;
    const [x1, y1] = points[i]!;
    const mx = r((x0 + x1) / 2);
    d += `C${mx} ${r(y0)} ${mx} ${r(y1)} ${r(x1)} ${r(y1)}`;
  }
  return d;
}

/**
 * Lays out how many jobs waited over time (oldest first, evenly spaced) in a `width` × `height` box. The scale is
 * `max` (40 by default) or the next round number above the highest value. Values from `pausedFrom` on (an index)
 * are the paused stretch; the value at that index ends the live line and starts the paused one.
 */
export function queueDepthChart(depth: readonly number[], options: { width?: number; height?: number; max?: number; pausedFrom?: number } = {}): QueueDepthChart | undefined {
  const { width = 572, height = 80, pausedFrom } = options;
  if (depth.length === 0) return undefined;
  const top = Math.max(...depth);
  const max = top > (options.max ?? 40) ? niceMax(top) : (options.max ?? 40);
  const step = depth.length > 1 ? width / (depth.length - 1) : 0;
  const points = depth.map((value, i) => [i * step, height - (Math.max(0, value) / max) * height] as const);
  const area = (pts: readonly (readonly [number, number])[]) => `${bumpPath(pts)}V${height}H${r(pts[0]![0])}Z`;
  const split = pausedFrom !== undefined && pausedFrom >= 0 && pausedFrom < depth.length - 1 ? pausedFrom : undefined;
  const live = split === undefined ? points : points.slice(0, split + 1);
  const last = depth[depth.length - 1]!;
  const [x, y] = points[points.length - 1]!;
  return {
    max,
    line: bumpPath(live),
    area: area(live),
    paused: split === undefined ? undefined : { x: r(points[split]![0]), line: bumpPath(points.slice(split)), area: area(points.slice(split)) },
    now: { value: last, left: r((x / width) * 100), top: r((y / height) * 100), below: y < 24 },
  };
}
