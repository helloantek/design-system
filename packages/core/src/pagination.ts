/**
 * The pages a Pagination shows: the first and last `boundaryCount`, `siblingCount` on each side of the current one, and
 * an 'ellipsis' for each gap (a gap of a single page shows that page instead). Figma's sample: page 2 of 12 → 1 2 3 … 12.
 */
export function paginationRange(page: number, pageCount: number, siblingCount = 1, boundaryCount = 1): (number | 'ellipsis')[] {
  const shown = new Set<number>();
  const add = (from: number, to: number) => {
    for (let p = Math.max(1, from); p <= Math.min(pageCount, to); p++) shown.add(p);
  };
  add(1, boundaryCount);
  add(page - siblingCount, page + siblingCount);
  add(pageCount - boundaryCount + 1, pageCount);
  const pages = [...shown].sort((x, y) => x - y);
  const out: (number | 'ellipsis')[] = [];
  pages.forEach((p, i) => {
    const prev = pages[i - 1];
    if (prev !== undefined && p - prev === 2) out.push(prev + 1);
    else if (prev !== undefined && p - prev > 2) out.push('ellipsis');
    out.push(p);
  });
  return out;
}
