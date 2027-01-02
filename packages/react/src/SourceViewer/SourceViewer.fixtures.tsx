import { useEffect, useState } from 'react';
import { SourceViewer, type SourceCitation, type SourcePage } from './SourceViewer';

// Figma's Source Viewer sample (8476:20205): a research report cited four times, one passage gone since.

export const CITATIONS: SourceCitation[] = [
  { id: 'weekly', page: 3 },
  { id: 'habits', page: 3 },
  { id: 'models', page: 7 },
  { id: 'cost', page: 9 },
];

const P3 = [
  { text: 'Teams that reviewed their own agent runs every week cut failed runs by a third in the first quarter.' },
  { text: 'Most of the gain came from two habits: naming a fallback model up front, and stopping a run once its cost passes the estimate by half.', citation: 'habits' },
  { text: 'Teams that skipped the weekly review saw no change.', citation: 'weekly' },
  { text: 'The effect held across team sizes, from four people to forty.' },
];
const P9 = [{ text: 'Cost per finished task fell from $0.42 to $0.27 once budgets were set per agent.', citation: 'cost' }, { text: 'Budgets set per team did not move it.' }];

/** The whole report, as far as it is cited: what the Playground scrolls through. */
export const PAGES: SourcePage[] = [
  { page: 3, passages: P3 },
  { page: 9, passages: P9 },
];

// What Figma draws of each page: page 3 alone, and its last lines over page 9.
const DRAWN: Record<string, SourcePage[]> = {
  habits: [{ page: 3, passages: P3 }],
  gap: [
    { page: 3, passages: P3.slice(3) },
    { page: 9, passages: P9 },
  ],
  narrow: [{ page: 3, passages: P3.slice(0, 3) }],
};

export type SourceMoment = 'open' | 'gap' | 'opening' | 'narrow' | 'missing';

const nothing = () => {};
const common = { name: 'Q1-research.pdf', meta: 'Market research agent · 12 pages', pageCount: 12, citations: CITATIONS, onClose: nothing, onOpenFile: nothing };

/** Figma's states, as they are drawn. */
export function Source({ moment = 'open' }: { moment?: SourceMoment }) {
  if (moment === 'opening') return <SourceViewer {...common} pages={[]} loading />;
  if (moment === 'missing') return <SourceViewer {...common} pages={PAGES} defaultCitation="models" />;
  if (moment === 'gap') return <SourceViewer {...common} pages={DRAWN.gap} defaultCitation="cost" />;
  return <SourceViewer {...common} pages={moment === 'narrow' ? DRAWN.narrow : DRAWN.habits} defaultCitation="habits" />;
}

/** The document opens for a moment, then the numbers and the arrows jump between its passages. */
export function LiveSource({ openMs = 900 }: { openMs?: number }) {
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), openMs);
    return () => clearTimeout(t);
  }, [openMs]);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <SourceViewer {...common} pages={loading ? [] : PAGES} loading={loading} onClose={undefined} onOpenFile={() => setNote('The file would open here.')} />
      <span role="status" style={{ font: '13px/20px var(--ds-font-sans)', color: 'var(--ds-muted-foreground)' }}>
        {note}
      </span>
    </div>
  );
}
