import { formatElapsed, researchPagesProgress, type ResearchPageState } from '@helloantek/ds-core';
import { useEffect, useState } from 'react';
import { DeepResearch, WebSearch, type DeepResearchSection, type WebSearchPage } from './ResearchProgress';

// Shared by the stories, the Figma visual renderer and (copied) the Angular stories: Figma's heat pump question.
export const QUESTION = 'Can a 1900s terraced house run on a heat pump?';
export const QUERIES = ['heat pump terraced house UK', 'heat pump grant 2026', 'air source heat pump noise neighbours'];
export const PAGES: Omit<WebSearchPage, 'state'>[] = [
  { id: 'gov', site: 'gov.uk', title: 'Heat pump grants: Boiler Upgrade Scheme' },
  { id: 'which', site: 'which.co.uk', title: 'Air source heat pumps in older homes' },
  { id: 'est', site: 'energysavingtrust.org.uk', title: 'Heat pumps for terraced houses' },
  { id: 'ofgem', site: 'ofgem.gov.uk', title: 'Heat pump running costs explained' },
  { id: 'guardian', site: 'theguardian.com', title: 'What a heat pump costs to run in winter' },
  { id: 'nesta', site: 'nesta.org.uk', title: 'How much space a heat pump needs' },
];
export const ANSWER = 'Yes, most terraced houses can take an air source heat pump. The outdoor unit needs about 1 m² of wall or yard, and the £7,500 Boiler Upgrade Scheme grant covers…';
export const PLAN = ['Find recent grant and cost figures', 'Read surveys of heat pumps in older homes', 'Check insulation and space needs', 'Write the report with sources'];
export const SOURCES = ['G', 'W', 'E', 'O', 'T'];
export const SECTIONS: DeepResearchSection[] = [
  { id: 'needs', title: 'What the house needs first', summary: 'Loft and wall insulation matter more than the pump size.', cites: ['E', 'W'] },
  { id: 'space', title: 'Space and noise', summary: 'The outdoor unit needs about 1 m²; most fit in a back yard.', cites: ['G', 'N'] },
  { id: 'costs', title: 'Costs and the grant', summary: '£7,500 off a typical £11,000 install; running costs near gas.', cites: ['O', 'G', 'T'] },
];
export const REPORT = { title: 'Heat pumps in pre-1919 terraced houses', meta: '2,400 words · 41 sources', sections: SECTIONS };

export const pagesAt = (states: ResearchPageState[]): WebSearchPage[] => PAGES.map((p, i) => ({ ...p, state: states[i] }));
const READING: ResearchPageState[] = ['done', 'done', 'done', 'reading', 'queued', 'queued'];

/** Figma's web search frames, as still moments; Done sits above its answer, as in a reply. */
export function Search({ moment }: { moment: 'searching' | 'reading' | 'done' }) {
  if (moment === 'searching') return <WebSearch state="searching" queries={QUERIES} />;
  if (moment === 'reading') return <WebSearch state="reading" queries={QUERIES} pages={pagesAt(READING)} />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <WebSearch state="done" queries={QUERIES} pages={pagesAt(Array(6).fill('done'))} elapsed="14 s" />
      <p style={{ color: 'var(--ds-foreground)', fontFamily: 'var(--ds-font-sans)', fontSize: 'var(--ds-text-sm)', letterSpacing: '-0.005em', lineHeight: 'var(--ds-text-sm--line-height)', margin: 0 }}>{ANSWER}</p>
    </div>
  );
}

/** Figma's deep research frames, as still moments. */
export function Research({ moment }: { moment: 'running' | 'stopped' | 'done' }) {
  if (moment === 'running') return <DeepResearch question={QUESTION} status="running" phase={1} plan={PLAN} step={1} sources={SOURCES} summary="34 sources found · 12 read · 0 sections written" elapsed="2:41" />;
  if (moment === 'stopped') return <DeepResearch question={QUESTION} status="stopped" phase={1} plan={PLAN} step={1} sources={SOURCES} summary="34 sources found · 15 read · 0 sections written" elapsed="3:05" footer="Stopped while reading · 15 of 34 sources read" />;
  return <DeepResearch question={QUESTION} status="done" plan={PLAN} report={REPORT} activeSection="space" footer="Finished in 6:12" />;
}

/** The web search live: queries go out one by one, the pages are read one at a time, then it folds above the answer. */
export function LiveWebSearch() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (tick >= QUERIES.length + PAGES.length + 1) return;
    const timer = setTimeout(() => setTick((n) => n + 1), 900);
    return () => clearTimeout(timer);
  }, [tick]);
  const sent = Math.min(tick + 1, QUERIES.length);
  const read = tick - QUERIES.length;
  const states = PAGES.map((_, i): ResearchPageState => (i < read ? 'done' : i === read ? 'reading' : 'queued'));
  const state = tick < QUERIES.length ? 'searching' : researchPagesProgress(states).done < PAGES.length ? 'reading' : 'done';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <WebSearch key={state === 'done' ? 'done' : 'busy'} state={state} queries={QUERIES.slice(0, sent)} pages={pagesAt(states)} elapsed="14 s" />
      {state === 'done' && <p style={{ color: 'var(--ds-foreground)', fontFamily: 'var(--ds-font-sans)', fontSize: 'var(--ds-text-sm)', letterSpacing: '-0.005em', lineHeight: 'var(--ds-text-sm--line-height)', margin: 0 }}>{ANSWER}</p>}
    </div>
  );
}

/** Deep research live: it goes through its plan and counts sources and time; Stop keeps its place, Resume goes on. */
export function LiveDeepResearch() {
  const [seconds, setSeconds] = useState(0);
  const [stopped, setStopped] = useState(false);
  const total = 16;
  const done = seconds >= total;
  useEffect(() => {
    if (stopped || done) return;
    const timer = setTimeout(() => setSeconds((s) => s + 1), 500);
    return () => clearTimeout(timer);
  }, [seconds, stopped, done]);
  const step = Math.min(Math.floor(seconds / 4), PLAN.length);
  const phase = step === 0 ? 0 : step < 3 ? 1 : 2;
  const found = Math.min(seconds * 3, 41);
  const read = Math.max(0, Math.min((seconds - 3) * 3, found));
  const written = Math.max(0, seconds - 12);
  if (done) return <DeepResearch question={QUESTION} status="done" plan={PLAN} report={REPORT} footer={`Finished in ${formatElapsed(seconds * 23)}`} />;
  return (
    <DeepResearch
      question={QUESTION}
      status={stopped ? 'stopped' : 'running'}
      phase={phase}
      plan={PLAN}
      step={step}
      sources={SOURCES.slice(0, Math.min(5, Math.ceil(found / 6)))}
      summary={`${found} sources found · ${read} read · ${written} sections written`}
      elapsed={formatElapsed(seconds * 23)}
      footer={stopped ? `Stopped while ${['searching', 'reading', 'reading', 'writing'][step]} · ${read} of ${found} sources read` : undefined}
      onStop={() => setStopped(true)}
      onResume={() => setStopped(false)}
    />
  );
}
