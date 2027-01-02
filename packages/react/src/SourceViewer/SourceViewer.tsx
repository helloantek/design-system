import { citedPage, pageInView, scrollToPassage, sourceRows, type SourceCitation, type SourcePage, type SourcePassage } from '@helloantek/ds-core';
import { RiArrowLeftSLine, RiArrowRightSLine, RiCloseLine, RiErrorWarningLine, RiExternalLinkLine, RiFilePdf2Line } from '@remixicon/react';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { Toggle } from '../Toggle';
import { useControlled } from '../internal/useControlled';

// Styles live in @helloantek/ds-css (classes ds-source-viewer*); this component renders the document behind a citation
// and moves between its passages. The document is yours: pass its pages as text, with the cited passages marked.

export type { SourceCitation, SourcePage, SourcePassage };

export interface SourceViewerLabels {
  citations: string;
  /** "Citation 2". */
  citation: (n: number) => string;
  previous: string;
  next: string;
  close: string;
  /** "p 3", and " of 12" after it where there is room. */
  page: (page: number) => string;
  of: (total: number) => string;
  /** Over a page: "Page 3". */
  pageName: (page: number) => string;
  /** Read out after a jump: "Citation 2, page 3". */
  jumped: (n: number, page: number) => string;
  /** "Pages 4–8". */
  gap: (from: number, to: number) => string;
  opening: (name: string) => string;
  missing: (n: number, page: number) => string;
  missingHint: string;
  openFile: string;
}

const LABELS: SourceViewerLabels = {
  citations: 'Citations',
  citation: (n) => `Citation ${n}`,
  previous: 'Previous citation',
  next: 'Next citation',
  close: 'Close',
  page: (page) => `p ${page}`,
  of: (total) => ` of ${total}`,
  pageName: (page) => `Page ${page}`,
  jumped: (n, page) => `Citation ${n}, page ${page}`,
  gap: (from, to) => (from === to ? `Page ${from}` : `Pages ${from}–${to}`),
  opening: (name) => `Opening ${name}`,
  missing: (n, page) => `Citation ${n} is no longer on page ${page}`,
  missingHint: 'The file changed after the answer was written.',
  openFile: 'Open the file',
};

export interface SourceViewerProps {
  /** The document: "Q1-research.pdf". */
  name: string;
  /** Under its name: "Market research agent · 12 pages". */
  meta?: ReactNode;
  /** The file's icon, 16 px (default a PDF). */
  icon?: ReactNode;
  /** How many pages it has, for "p 3 of 12". */
  pageCount: number;
  /** The pages as text. Those without a cited passage fold into a gap. Leave empty while `loading`. */
  pages: SourcePage[];
  /** The answer's citations of this document, in their order: the first is number 1. */
  citations: SourceCitation[];
  /** The open citation; leave out for uncontrolled (the first). */
  citation?: string;
  defaultCitation?: string;
  onCitationChange?: (id: string) => void;
  /** The document is still opening. */
  loading?: boolean;
  /** How tall the pane is, in px (default 300). */
  height?: number;
  /** Close is offered when this is given. */
  onClose?: () => void;
  /** "Open the file", offered when a passage is missing and this is given. */
  onOpenFile?: () => void;
  labels?: Partial<SourceViewerLabels>;
  className?: string;
}

/**
 * Figma pattern "Source Viewer": opens the document behind a citation on the cited passage, scrolls there and marks
 * it. Numbered buttons, one per citation, and the arrows jump between passages; the header says which page is in view.
 * Pages without a citation fold into a gap. When the passage has left the document, it says so and offers the file.
 */
export function SourceViewer({ name, meta, icon, pageCount, pages, citations, citation: citationProp, defaultCitation, onCitationChange, loading = false, height = 300, onClose, onOpenFile, labels, className }: SourceViewerProps) {
  const t = { ...LABELS, ...labels };
  const id = useId();
  const [open, setOpen] = useControlled(citationProp, defaultCitation ?? citations[0]?.id ?? '', onCitationChange);
  const index = Math.max(0, citations.findIndex((c) => c.id === open));
  const current = citations[index];
  const found = citedPage(pages, current?.id);
  const missing = !loading && current !== undefined && found === null;
  const home = found ?? current?.page ?? null;
  const [inView, setInView] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const settled = useRef(false);
  const refocus = useRef<string | null>(null);

  useEffect(() => {
    const target = refocus.current;
    if (target === null) return;
    refocus.current = null;
    root.current?.querySelector<HTMLElement>(target)?.focus();
  });

  const passage = () => pane.current?.querySelector<HTMLElement>('.ds-source-viewer__passage--open') ?? null;

  // Opens on the passage at once; later jumps glide there.
  useLayoutEffect(() => {
    setInView(null);
    const mark = passage();
    if (pane.current && mark) scrollToPassage(pane.current, mark, settled.current);
    settled.current = mark !== null;
  }, [current?.id, loading, found]);

  const jump = (to: number) => {
    if (to === index) return;
    setOpen(citations[to].id);
  };

  const page = inView ?? home;

  return (
    <section ref={root} aria-labelledby={`${id}-name`} className={['ds-source-viewer', className].filter(Boolean).join(' ')}>
      <div className="ds-source-viewer__header">
        <span className="ds-source-viewer__tile" aria-hidden="true">
          {icon ?? <RiFilePdf2Line />}
        </span>
        <div className="ds-source-viewer__title">
          <h2 id={`${id}-name`} className="ds-source-viewer__name">
            {name}
          </h2>
          {meta !== undefined && <p className="ds-source-viewer__meta">{meta}</p>}
        </div>
        {!loading && page !== null && (
          <span className="ds-source-viewer__page">
            {t.page(page)}
            <span className="ds-source-viewer__of">{t.of(pageCount)}</span>
          </span>
        )}
        <span className="ds-source-viewer__arrows">
          <Button
            variant="ghost"
            size="xs"
            icon={<RiArrowLeftSLine />}
            aria-label={t.previous}
            className="ds-source-viewer__previous"
            disabled={index === 0}
            onClick={() => {
              if (index === 1) refocus.current = '.ds-source-viewer__next';
              jump(index - 1);
            }}
          />
          <Button
            variant="ghost"
            size="xs"
            icon={<RiArrowRightSLine />}
            aria-label={t.next}
            className="ds-source-viewer__next"
            disabled={index >= citations.length - 1}
            onClick={() => {
              if (index === citations.length - 2) refocus.current = '.ds-source-viewer__previous';
              jump(index + 1);
            }}
          />
        </span>
        {onClose && <Button variant="ghost" size="xs" icon={<RiCloseLine />} aria-label={t.close} onClick={onClose} />}
      </div>
      <div className="ds-source-viewer__citations" role="group" aria-label={t.citations}>
        {citations.map((c, i) => (
          <Toggle key={c.id} size="sm" aria-label={t.citation(i + 1)} pressed={i === index} onPressedChange={() => jump(i)}>
            {i + 1}
          </Toggle>
        ))}
      </div>
      <div className="ds-source-viewer__pane">
        <div
          ref={pane}
          role="region"
          aria-label={name}
          aria-busy={loading || undefined}
          tabIndex={0}
          className={['ds-source-viewer__document', (loading || missing) && 'ds-source-viewer__document--message'].filter(Boolean).join(' ')}
          style={{ height }}
          onScroll={(event) => setInView(pageInView(event.currentTarget, passage()))}
        >
          {loading ? (
            <p className="ds-source-viewer__loading">
              <Spinner decorative />
              {t.opening(name)}
            </p>
          ) : missing ? (
            <>
              <p className="ds-source-viewer__missing">
                <RiErrorWarningLine aria-hidden />
                {t.missing(index + 1, current.page)}
              </p>
              <p className="ds-source-viewer__hint">{t.missingHint}</p>
              {onOpenFile && (
                <Button variant="outline" size="xs" trailingIcon={<RiExternalLinkLine />} onClick={onOpenFile}>
                  {t.openFile}
                </Button>
              )}
            </>
          ) : (
            sourceRows(pages, citations).map((row) =>
              row.type === 'gap' ? (
                <p key={`gap-${row.from}`} className="ds-source-viewer__gap">
                  {t.gap(row.from, row.to)}
                </p>
              ) : (
                <div key={row.page.page} className="ds-source-viewer__sheet" data-page={row.page.page}>
                  <h3 className="ds-source-viewer__sheet-name">{t.pageName(row.page.page)}</h3>
                  {row.page.passages.map((p, i) => (
                    <p key={i} className="ds-source-viewer__text">
                      {p.citation !== undefined ? (
                        <mark className={['ds-source-viewer__passage', p.citation === current?.id && 'ds-source-viewer__passage--open'].filter(Boolean).join(' ')} data-citation={p.citation}>
                          {p.text}
                        </mark>
                      ) : (
                        p.text
                      )}
                    </p>
                  ))}
                </div>
              ),
            )
          )}
        </div>
      </div>
      <span className="ds-source-viewer__status" role="status">
        {loading ? t.opening(name) : missing ? t.missing(index + 1, current.page) : home !== null ? t.jumped(index + 1, home) : ''}
      </span>
    </section>
  );
}
