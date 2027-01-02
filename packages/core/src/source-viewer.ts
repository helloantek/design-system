// Source Viewer (Sort UI 2.0 Patterns, stage 13): which pages of a cited document are drawn, whether a citation is
// still there, and where the pane scrolls.

/** A paragraph of a page; with `citation` it is the passage that citation points at. */
export interface SourcePassage {
  text: string;
  citation?: string;
}

export interface SourcePage {
  page: number;
  passages: SourcePassage[];
}

/** One citation of the answer. Its number is its place in the list. */
export interface SourceCitation {
  id: string;
  /** The page it was on when the answer was written. */
  page: number;
}

/** A page to draw, or the pages folded between two of them. */
export type SourceRow = { type: 'page'; page: SourcePage } | { type: 'gap'; from: number; to: number };

/** The pages with a cited passage (or that a citation points at), in order, with a gap where pages between two of them are left out. */
export function sourceRows(pages: readonly SourcePage[], citations: readonly SourceCitation[]): SourceRow[] {
  const ids = new Set(citations.map((c) => c.id));
  const at = new Set(citations.map((c) => c.page));
  const cited = pages.filter((p) => at.has(p.page) || p.passages.some((x) => x.citation !== undefined && ids.has(x.citation))).sort((a, b) => a.page - b.page);
  const rows: SourceRow[] = [];
  cited.forEach((page, i) => {
    const before = cited[i - 1]?.page;
    if (before !== undefined && page.page - before > 1) rows.push({ type: 'gap', from: before + 1, to: page.page - 1 });
    rows.push({ type: 'page', page });
  });
  return rows;
}

/** The page a citation's passage is on now, or `null` when the document no longer holds it. */
export function citedPage(pages: readonly SourcePage[], id: string | undefined): number | null {
  return pages.find((p) => p.passages.some((x) => x.citation !== undefined && x.citation === id))?.page ?? null;
}

/** Scrolls the pane (not the page around it) so that the passage is in its middle. At once with reduced motion. */
export function scrollToPassage(pane: HTMLElement, passage: HTMLElement, smooth: boolean): void {
  const box = pane.getBoundingClientRect();
  const rect = passage.getBoundingClientRect();
  const top = pane.scrollTop + rect.top - box.top - Math.max(0, (box.height - rect.height) / 2);
  pane.scrollTo({ top, behavior: smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' });
}

/**
 * The page in view: the open passage's own while that passage shows, else the page in the middle of the pane (the last
 * one that starts above it). Pages carry `data-page`.
 */
export function pageInView(pane: HTMLElement, passage: HTMLElement | null): number | null {
  const box = pane.getBoundingClientRect();
  const own = passage?.closest<HTMLElement>('[data-page]');
  if (passage && own) {
    const rect = passage.getBoundingClientRect();
    if (rect.bottom > box.top && rect.top < box.bottom) return Number(own.dataset.page);
  }
  let page: number | null = null;
  for (const el of pane.querySelectorAll<HTMLElement>('[data-page]')) if (page === null || el.getBoundingClientRect().top <= box.top + box.height / 2) page = Number(el.dataset.page);
  return page;
}
