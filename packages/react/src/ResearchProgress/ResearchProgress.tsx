import { researchPagesProgress, researchStepStates, type ResearchPageState, type ResearchStepState } from '@helloantek/ds-core';
import { RiArrowDownSLine, RiArrowUpSLine, RiArticleLine, RiCheckLine, RiExternalLinkLine, RiPlayLine, RiSearchLine, RiStopLine, RiTimeLine } from '@remixicon/react';
import { useId, type ReactNode } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Spinner } from '../Spinner';
import { Stepper } from '../Stepper';
import { useControlled } from '../internal/useControlled';

export type { ResearchPageState, ResearchStepState };

const Done = () => (
  <span className="ds-research__done" aria-hidden>
    <RiCheckLine />
  </span>
);

/* Web Search ------------------------------------------------------------------------------------------------------ */

export interface WebSearchPage {
  id: string;
  /** The site: "gov.uk". */
  site: string;
  /** Its round letter (default: the site's first letter). */
  letter?: string;
  title: string;
  state: ResearchPageState;
}

export interface WebSearchLabels {
  label: string;
  searching: string;
  reading: string;
  /** The line it folds to: "Read 6 pages from 3 searches". */
  done: (pages: number, searches: number) => string;
  /** Before the queries while it reads: "3 searches". */
  searches: (count: number) => string;
  queued: string;
  readingPage: string;
}

const WEB_LABELS: WebSearchLabels = {
  label: 'Web search',
  searching: 'Searching the web',
  reading: 'Reading pages',
  done: (p, s) => `Read ${p} pages from ${s} searches`,
  searches: (n) => `${n} searches`,
  queued: 'Queued',
  readingPage: 'Reading',
};

export interface WebSearchProps {
  /** Where it got: sending queries, reading pages, or done (it folds to one line above the answer). */
  state: 'searching' | 'reading' | 'done';
  /** The queries sent so far; the last one is new while it searches. */
  queries: string[];
  /** The pages it reads, one at a time. */
  pages?: WebSearchPage[];
  /** Once done: how long it took ("14 s"). */
  elapsed?: ReactNode;
  /** Whether it shows its queries and pages (default: open until done). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<WebSearchLabels>;
  className?: string;
}

/**
 * Figma pattern "Research Progress", web search: the queries appear as they are sent, then the pages are read one at a
 * time with a meter, and it folds to one line above the answer. The header opens and folds it.
 */
export function WebSearch({ state, queries, pages = [], elapsed, open: openProp, defaultOpen, onOpenChange, labels, className }: WebSearchProps) {
  const t = { ...WEB_LABELS, ...labels };
  const id = useId();
  const [open, setOpen] = useControlled(openProp, defaultOpen ?? state !== 'done', onOpenChange);
  const progress = researchPagesProgress(pages.map((p) => p.state));
  const title = state === 'searching' ? t.searching : state === 'reading' ? t.reading : t.done(pages.length, queries.length);

  return (
    <section aria-label={t.label} aria-busy={state !== 'done' || undefined} className={['ds-web-search', `ds-web-search--${state}`, open && 'ds-web-search--open', className].filter(Boolean).join(' ')}>
      <button type="button" className="ds-web-search__header" aria-expanded={open} aria-controls={`${id}-body`} onClick={() => setOpen(!open)}>
        {state === 'done' ? <Done /> : <Spinner decorative />}
        <span className="ds-web-search__title">{title}</span>
        {state === 'reading' && <span className="ds-web-search__count">{progress.text}</span>}
        {state === 'done' && elapsed !== undefined && <span className="ds-web-search__count">{elapsed}</span>}
        {open ? <RiArrowUpSLine aria-hidden /> : <RiArrowDownSLine aria-hidden />}
      </button>
      {state === 'reading' && open && (
        <div className="ds-web-search__meter" aria-hidden>
          <span className="ds-web-search__meter-fill" style={{ width: `${progress.share * 100}%` }} />
        </div>
      )}
      {open && (
        <div id={`${id}-body`} className="ds-web-search__body">
          {state === 'searching' ? (
            <>
              <ul className="ds-web-search__queries">
                {queries.map((q, i) => (
                  <li key={i} className={['ds-web-search__query', i === queries.length - 1 && 'ds-web-search__query--new'].filter(Boolean).join(' ')}>
                    <RiSearchLine aria-hidden />
                    <span>{q}</span>
                  </li>
                ))}
              </ul>
              <div className="ds-web-search__placeholders" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <span key={i} className="ds-web-search__placeholder">
                    <span />
                    <span />
                  </span>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="ds-web-search__summary">
                <RiSearchLine aria-hidden />
                <span>
                  {t.searches(queries.length)} · {queries.join(', ')}
                </span>
              </p>
              <ul className="ds-web-search__pages">
                {pages.map((p) => (
                  <li key={p.id} className={`ds-web-search__page ds-web-search__page--${p.state}`}>
                    <span className="ds-research__source ds-research__source--square" aria-hidden>
                      {p.letter ?? p.site.charAt(0).toUpperCase()}
                    </span>
                    <span className="ds-web-search__site">{p.site}</span>
                    <span className="ds-web-search__page-title">{p.title}</span>
                    {p.state === 'done' ? <Done /> : p.state === 'reading' ? <Spinner label={t.readingPage} /> : <span className="ds-web-search__queued">{t.queued}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}

/* Deep Research --------------------------------------------------------------------------------------------------- */

export interface DeepResearchSection {
  id: string;
  title: string;
  summary: string;
  /** The letters of the sources it cites. */
  cites: string[];
}

export interface DeepResearchLabels {
  title: string;
  phases: [string, string, string];
  plan: string;
  stop: string;
  resume: string;
  done: string;
  openReport: string;
}

const DEEP_LABELS: DeepResearchLabels = {
  title: 'Deep research',
  phases: ['Search', 'Read', 'Write'],
  plan: 'Plan',
  stop: 'Stop',
  resume: 'Resume',
  done: 'Done',
  openReport: 'Open report',
};

export interface DeepResearchProps {
  /** What it looks into: "Can a 1900s terraced house run on a heat pump?". */
  question: ReactNode;
  /** It works, you stopped it (it keeps its place), or the report is written. */
  status: 'running' | 'stopped' | 'done';
  /** The phase it is in: 0 Search, 1 Read, 2 Write (done: all three). */
  phase?: number;
  /** The plan's steps. */
  plan: string[];
  /** The step it works on (the ones before it are done). */
  step?: number;
  /** Whether the plan's steps show (default: open until done). */
  planOpen?: boolean;
  defaultPlanOpen?: boolean;
  onPlanOpenChange?: (open: boolean) => void;
  /** The sources found so far, as letters (the first five show). */
  sources?: string[];
  /** "34 sources found · 12 read · 0 sections written". */
  summary?: ReactNode;
  /** How long it has run: "2:41". */
  elapsed?: ReactNode;
  /** The line under it: "Stopped while reading · 15 of 34 sources read", "Finished in 6:12". */
  footer?: ReactNode;
  /** Once done: the report's title, its size and its sections. */
  report?: { title: ReactNode; meta?: ReactNode; sections: DeepResearchSection[] };
  /** The section that shows highlighted (as on hover). */
  activeSection?: string | null;
  onStop?: () => void;
  onResume?: () => void;
  onOpenReport?: () => void;
  labels?: Partial<DeepResearchLabels>;
  className?: string;
}

/**
 * Figma pattern "Research Progress", deep research: its phases on a Stepper bar, its plan step by step, the sources it
 * found and how long it has run, Stop and Resume (it keeps its place), and at the end the report's sections with the
 * sources each cites and Open report.
 */
export function DeepResearch({ question, status, phase = 0, plan, step = 0, planOpen: planOpenProp, defaultPlanOpen, onPlanOpenChange, sources = [], summary, elapsed, footer, report, activeSection = null, onStop, onResume, onOpenReport, labels, className }: DeepResearchProps) {
  const t = { ...DEEP_LABELS, ...labels };
  const id = useId();
  const done = status === 'done';
  const [planOpen, setPlanOpen] = useControlled(planOpenProp, defaultPlanOpen ?? !done, onPlanOpenChange);
  const states = researchStepStates(plan.length, done ? plan.length : step, status === 'stopped');
  const current = done ? plan.length : Math.min(step, plan.length);

  return (
    <section aria-labelledby={`${id}-title`} aria-busy={status === 'running' || undefined} className={['ds-deep-research', `ds-deep-research--${status}`, className].filter(Boolean).join(' ')}>
      <div className="ds-deep-research__header">
        <div className="ds-deep-research__name">
          <h3 id={`${id}-title`} className="ds-deep-research__title">
            {t.title}
          </h3>
          <span className="ds-deep-research__question">{question}</span>
        </div>
        {status === 'running' ? (
          <Button variant="outline" size="sm" leadingIcon={<RiStopLine />} onClick={onStop}>
            {t.stop}
          </Button>
        ) : status === 'stopped' ? (
          <Button size="sm" leadingIcon={<RiPlayLine />} onClick={onResume}>
            {t.resume}
          </Button>
        ) : (
          <Badge variant="tint" color="green">
            {t.done}
          </Badge>
        )}
      </div>
      <div className="ds-deep-research__rail">
        <Stepper variant="bar" aria-label={t.title} steps={t.phases.map((label) => ({ label }))} current={done ? 3 : phase} />
      </div>
      <div className="ds-deep-research__plan">
        <button type="button" className="ds-deep-research__toggle" aria-expanded={planOpen} aria-controls={`${id}-plan`} onClick={() => setPlanOpen(!planOpen)}>
          <span className="ds-deep-research__toggle-label">{t.plan}</span>
          <span className="ds-deep-research__toggle-count">
            {current} of {plan.length}
          </span>
          {planOpen ? <RiArrowUpSLine aria-hidden /> : <RiArrowDownSLine aria-hidden />}
        </button>
        {planOpen && (
          <ol id={`${id}-plan`} className="ds-deep-research__steps">
            {plan.map((label, i) => (
              <li key={i} className={`ds-deep-research__step ds-deep-research__step--${states[i]}`}>
                {states[i] === 'done' ? (
                  <Done />
                ) : states[i] === 'running' ? (
                  <Spinner decorative />
                ) : states[i] === 'stopped' ? (
                  <span className="ds-deep-research__stopped" aria-hidden>
                    <RiStopLine />
                  </span>
                ) : (
                  <span className="ds-deep-research__upcoming" aria-hidden />
                )}
                <span>{label}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      {done && report ? (
        <div className="ds-deep-research__report">
          <div className="ds-deep-research__report-title">
            <RiArticleLine aria-hidden />
            <span>{report.title}</span>
            {report.meta !== undefined && <span className="ds-deep-research__report-meta">{report.meta}</span>}
          </div>
          <ol className="ds-deep-research__sections">
            {report.sections.map((s, i) => (
              <li key={s.id} className={['ds-deep-research__section', activeSection === s.id && 'ds-deep-research__section--active'].filter(Boolean).join(' ')}>
                <span className="ds-deep-research__section-number">{i + 1}</span>
                <span className="ds-deep-research__section-text">
                  <span className="ds-deep-research__section-title">{s.title}</span>
                  <span className="ds-deep-research__section-summary">{s.summary}</span>
                </span>
                <span className="ds-deep-research__cites">
                  {s.cites.map((c, j) => (
                    <span key={j} className="ds-research__source ds-research__source--sm">
                      {c}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <div className="ds-deep-research__sources">
          <span className="ds-deep-research__stack" aria-hidden>
            {sources.slice(0, 5).map((s, i) => (
              <span key={i} className="ds-research__source">
                {s}
              </span>
            ))}
          </span>
          <span className="ds-deep-research__summary">{summary}</span>
          {elapsed !== undefined && (
            <span className="ds-deep-research__elapsed">
              <RiTimeLine aria-hidden />
              {elapsed}
            </span>
          )}
        </div>
      )}
      {footer !== undefined && (
        <div className="ds-deep-research__footer">
          <span className="ds-deep-research__footer-text">{footer}</span>
          {done && (
            <Button size="sm" trailingIcon={<RiExternalLinkLine />} onClick={onOpenReport}>
              {t.openReport}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
