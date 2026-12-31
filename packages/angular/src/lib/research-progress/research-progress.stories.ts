import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { formatElapsed, researchPagesProgress, type ResearchPageState } from '@helloantek/ds-core';
import { DsDeepResearch, DsWebSearch, type DeepResearchSection, type WebSearchPage } from './research-progress';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8376-18600';

// Figma's Research Progress sample (8376:18600): the heat pump question.
const QUESTION = 'Can a 1900s terraced house run on a heat pump?';
const QUERIES = ['heat pump terraced house UK', 'heat pump grant 2026', 'air source heat pump noise neighbours'];
const PAGES: Omit<WebSearchPage, 'state'>[] = [
  { id: 'gov', site: 'gov.uk', title: 'Heat pump grants: Boiler Upgrade Scheme' },
  { id: 'which', site: 'which.co.uk', title: 'Air source heat pumps in older homes' },
  { id: 'est', site: 'energysavingtrust.org.uk', title: 'Heat pumps for terraced houses' },
  { id: 'ofgem', site: 'ofgem.gov.uk', title: 'Heat pump running costs explained' },
  { id: 'guardian', site: 'theguardian.com', title: 'What a heat pump costs to run in winter' },
  { id: 'nesta', site: 'nesta.org.uk', title: 'How much space a heat pump needs' },
];
const ANSWER = 'Yes, most terraced houses can take an air source heat pump. The outdoor unit needs about 1 m² of wall or yard, and the £7,500 Boiler Upgrade Scheme grant covers…';
const PLAN = ['Find recent grant and cost figures', 'Read surveys of heat pumps in older homes', 'Check insulation and space needs', 'Write the report with sources'];
const SOURCES = ['G', 'W', 'E', 'O', 'T'];
const SECTIONS: DeepResearchSection[] = [
  { id: 'needs', title: 'What the house needs first', summary: 'Loft and wall insulation matter more than the pump size.', cites: ['E', 'W'] },
  { id: 'space', title: 'Space and noise', summary: 'The outdoor unit needs about 1 m²; most fit in a back yard.', cites: ['G', 'N'] },
  { id: 'costs', title: 'Costs and the grant', summary: '£7,500 off a typical £11,000 install; running costs near gas.', cites: ['O', 'G', 'T'] },
];
const REPORT = { title: 'Heat pumps in pre-1919 terraced houses', meta: '2,400 words · 41 sources', sections: SECTIONS };
const pagesAt = (states: ResearchPageState[]): WebSearchPage[] => PAGES.map((p, i) => ({ ...p, state: states[i] }));
const ANSWER_STYLE = 'color: var(--ds-foreground); font-family: var(--ds-font-sans); font-size: var(--ds-text-sm); letter-spacing: -0.005em; line-height: var(--ds-text-sm--line-height); margin: 0px;';
const props = {
  queries: QUERIES,
  reading: pagesAt(['done', 'done', 'done', 'reading', 'queued', 'queued']),
  read: pagesAt(Array(6).fill('done')),
  plan: PLAN,
  sources: SOURCES,
  report: REPORT,
};

type SearchMoment = 'searching' | 'reading' | 'done';
type ResearchMoment = 'running' | 'stopped' | 'done';
const search = (m: SearchMoment) =>
  ({
    searching: `<section dsWebSearch state="searching" [queries]="queries"></section>`,
    reading: `<section dsWebSearch state="reading" [queries]="queries" [pages]="reading"></section>`,
    done: `<div style="display: flex; flex-direction: column; gap: 12px;"><section dsWebSearch state="done" [queries]="queries" [pages]="read" elapsed="14 s"></section><p style="${ANSWER_STYLE}">${ANSWER}</p></div>`,
  })[m];
const research = (m: ResearchMoment) =>
  ({
    running: `<section dsDeepResearch question="${QUESTION}" status="running" [phase]="1" [plan]="plan" [step]="1" [sources]="sources" summary="34 sources found · 12 read · 0 sections written" elapsed="2:41"></section>`,
    stopped: `<section dsDeepResearch question="${QUESTION}" status="stopped" [phase]="1" [plan]="plan" [step]="1" [sources]="sources" summary="34 sources found · 15 read · 0 sections written" elapsed="3:05" footer="Stopped while reading · 15 of 34 sources read"></section>`,
    done: `<section dsDeepResearch question="${QUESTION}" status="done" [plan]="plan" [report]="report" activeSection="space" footer="Finished in 6:12"></section>`,
  })[m];

/** The web search live: queries go out one by one, the pages are read one at a time, then it folds above the answer. */
@Component({
  selector: 'ds-live-web-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsWebSearch],
  styles: ':host { display: contents; }',
  template: `
    <div style="display: flex; flex-direction: column; gap: 12px;">
      @if (state() === 'done') {
        <section dsWebSearch state="done" [queries]="sent()" [pages]="pages()" elapsed="14 s"></section>
        <p style="${ANSWER_STYLE}">${ANSWER}</p>
      } @else {
        <section dsWebSearch [state]="state()" [queries]="sent()" [pages]="pages()" elapsed="14 s"></section>
      }
    </div>
  `,
})
class LiveWebSearch {
  private readonly tick = signal(0);
  protected readonly sent = computed(() => QUERIES.slice(0, Math.min(this.tick() + 1, QUERIES.length)));
  private readonly states = computed(() => PAGES.map((_, i): ResearchPageState => (i < this.tick() - QUERIES.length ? 'done' : i === this.tick() - QUERIES.length ? 'reading' : 'queued')));
  protected readonly pages = computed(() => pagesAt(this.states()));
  protected readonly state = computed(() => (this.tick() < QUERIES.length ? 'searching' : researchPagesProgress(this.states()).done < PAGES.length ? 'reading' : 'done'));
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.next();
  }

  private next() {
    if (this.tick() >= QUERIES.length + PAGES.length + 1) return;
    this.timer = setTimeout(() => (this.tick.update((n) => n + 1), this.next()), 900);
  }
}

/** Deep research live: it goes through its plan and counts sources and time; Stop keeps its place, Resume goes on. */
@Component({
  selector: 'ds-live-deep-research',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsDeepResearch],
  styles: ':host { display: contents; }',
  template: `
    @if (finished()) {
      <section dsDeepResearch question="${QUESTION}" status="done" [plan]="plan" [report]="report" [footer]="'Finished in ' + elapsed()"></section>
    } @else {
      <section dsDeepResearch question="${QUESTION}" [status]="stopped() ? 'stopped' : 'running'" [phase]="phase()" [plan]="plan" [step]="step()" [sources]="sources()"
        [summary]="found() + ' sources found · ' + read() + ' read · ' + written() + ' sections written'" [elapsed]="elapsed()" [footer]="footer()"
        (stop)="halt()" (resume)="go()"></section>
    }
  `,
})
class LiveDeepResearch {
  protected readonly plan = PLAN;
  protected readonly report = REPORT;
  private readonly seconds = signal(0);
  protected readonly stopped = signal(false);
  protected readonly finished = computed(() => this.seconds() >= 16);
  protected readonly step = computed(() => Math.min(Math.floor(this.seconds() / 4), PLAN.length));
  protected readonly phase = computed(() => (this.step() === 0 ? 0 : this.step() < 3 ? 1 : 2));
  protected readonly found = computed(() => Math.min(this.seconds() * 3, 41));
  protected readonly read = computed(() => Math.max(0, Math.min((this.seconds() - 3) * 3, this.found())));
  protected readonly written = computed(() => Math.max(0, this.seconds() - 12));
  protected readonly sources = computed(() => SOURCES.slice(0, Math.min(5, Math.ceil(this.found() / 6))));
  protected readonly elapsed = computed(() => formatElapsed(this.seconds() * 23));
  protected readonly footer = computed(() => (this.stopped() ? `Stopped while ${['searching', 'reading', 'reading', 'writing'][this.step()]} · ${this.read()} of ${this.found()} sources read` : undefined));
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    this.go();
  }

  protected go() {
    this.stopped.set(false);
    clearTimeout(this.timer);
    const tick = () => {
      if (this.stopped() || this.finished()) return;
      this.timer = setTimeout(() => (this.seconds.update((s) => s + 1), tick()), 500);
    };
    tick();
  }

  protected halt() {
    this.stopped.set(true);
    clearTimeout(this.timer);
  }
}

const meta: Meta = {
  title: 'Patterns/Research Progress',
  decorators: [moduleMetadata({ imports: [DsWebSearch, DsDeepResearch, LiveWebSearch, LiveDeepResearch] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Research Progress** ([open in Figma](${FIGMA_URL})): an assistant looking things up, as a quick web search or a deep research run, on native \`<section dsWebSearch>\` and \`<section dsDeepResearch>\`.

**dsWebSearch** shows where a search got (\`state\`): \`searching\` lists the \`queries\` as they are sent (the newest on a blue tint) over placeholders; \`reading\` reads the \`pages\` one at a time (\`done\`, \`reading\`, \`queued\`) with a meter and a count; \`done\` folds to one line (Read 6 pages from 3 searches, \`elapsed\`) above the answer. The header opens and folds it (\`[(open)]\`).

**dsDeepResearch** shows a longer run (\`status\` running, stopped or done) for one \`question\`: its \`phase\` on a Stepper bar (Search, Read, Write), its \`plan\` with the \`step\` it works on (the plan folds: \`[(planOpen)]\`), the \`sources\` it found with a \`summary\` and the \`elapsed\` time, Stop (\`(stop)\`) and Resume (\`(resume)\`: it keeps its place, the \`footer\` says where it stopped), and once done the \`report\`'s sections with the sources each cites and Open report (\`(openReport)\`). \`researchPagesProgress\`, \`researchStepStates\` and \`formatElapsed\` (ds-core) work out the counts.

**When to use:** showing what an assistant searched and read before it answers (web search), or a research run that takes minutes and ends in a report (deep research).
**When not to use:** a single tool call (use a tool call row in the chat), or background work with no sources (use Agent Dock).`,
      },
    },
  },
};

export default meta;

const box = (width: number, html: string) => `<div style="width: ${width}px;">${html}</div>`;

/** The web search live: queries go out, pages are read one at a time, then it folds above the answer. */
export const WebSearchPlayground: StoryObj = {
  name: 'Web search · Playground',
  render: () => ({ template: box(480, '<ds-live-web-search />') }),
};

/** Figma's Web search · Searching: queries appear as they are sent. */
export const WebSearchSearching: StoryObj = {
  name: 'Web search · Searching',
  render: () => ({ props, template: box(480, search('searching')) }),
};

/** Figma's Web search · Reading: one page at a time, with a meter. */
export const WebSearchReading: StoryObj = {
  name: 'Web search · Reading',
  render: () => ({ props, template: box(480, search('reading')) }),
};

/** Figma's Web search · Done: folds to one line above the answer; the header opens it. */
export const WebSearchDone: StoryObj = {
  name: 'Web search · Done',
  render: () => ({ props, template: box(480, search('done')) }),
};

/** Deep research live: through the plan, counting sources and time; Stop keeps its place, Resume goes on. */
export const DeepResearchPlayground: StoryObj = {
  name: 'Deep research · Playground',
  render: () => ({ template: box(560, '<ds-live-deep-research />') }),
};

/** Figma's Deep research · Running: plan, phase, sources, Stop. */
export const DeepResearchRunning: StoryObj = {
  name: 'Deep research · Running',
  render: () => ({ props, template: box(560, research('running')) }),
};

/** Figma's Deep research · Stopped: keeps its place, Resume. */
export const DeepResearchStopped: StoryObj = {
  name: 'Deep research · Stopped',
  render: () => ({ props, template: box(560, research('stopped')) }),
};

/** Figma's Deep research · Done: the report's sections with cited sources. */
export const DeepResearchDone: StoryObj = {
  name: 'Deep research · Done',
  render: () => ({ props, template: box(560, research('done')) }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: 480px 560px; gap: 40px; align-items: start;">
        ${search('reading')}
        ${research('running')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
