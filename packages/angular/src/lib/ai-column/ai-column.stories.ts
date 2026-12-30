import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { aiColumnAdvance, aiColumnRetry, aiColumnStart, aiColumnStop, type AiCellState } from '@helloantek/ds-core';
import { DsAIColumn, type AIColumnCell, type AIColumnRow } from './ai-column';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8374-18006';

// Figma's AI Column sample (8374:18006): eight leads, and a column that says what each company does.
const COLUMNS = [
  { id: 'company', label: 'Company', width: 150 },
  { id: 'contact', label: 'Contact', width: 120 },
];
const LEADS = [
  { id: 'northwind', company: 'Northwind', contact: 'Mia Chen', answer: 'Wholesale food and drink for independent cafés.', site: 'northwind.com' },
  { id: 'fabrikam', company: 'Fabrikam', contact: 'Leo Park', answer: 'Payroll software for small manufacturers.', site: 'fabrikam.com' },
  { id: 'contoso', company: 'Contoso', contact: 'Ana Silva', answer: 'Cloud backup for law firms.', site: 'contoso.com' },
  { id: 'tailspin', company: 'Tailspin', contact: 'Noah Berg', answer: 'Flight-school scheduling and billing.', site: 'tailspin.aero' },
  { id: 'wingtip', company: 'Wingtip', contact: 'Ivy Ross', answer: 'Booking software for small hotels.', site: 'wingtip.travel' },
  { id: 'litware', company: 'Litware', contact: 'Omar Haddad', answer: 'Learning platform for retail staff training.', site: 'litware.io' },
  { id: 'proseware', company: 'Proseware', contact: 'Eva Novak', answer: 'Translation tools for support teams.', site: 'proseware.com' },
  { id: 'adatum', company: 'Adatum', contact: 'Sam Ortiz', answer: 'Fleet tracking for delivery vans.', site: 'adatum.com' },
];
const PROMPT = 'In one short sentence, what does this company sell and to whom? Use their website.';

const cellFor = (i: number, state: AiCellState): AIColumnCell =>
  state === 'done' ? { state, value: LEADS[i].answer, detail: `High confidence · ${LEADS[i].site}` } : state === 'failed' ? { state, error: "Site didn't load" } : { state };
const leadRows = (states: readonly AiCellState[]): AIColumnRow[] => LEADS.map((l, i) => ({ id: l.id, values: { company: l.company, contact: l.contact }, cell: cellFor(i, states[i]) }));

type Moment = 'ready' | 'filling' | 'done' | 'prompt';
const STATES: Record<Moment, AiCellState[]> = {
  ready: Array(8).fill('empty'),
  filling: ['done', 'done', 'done', 'filling', 'queued', 'queued', 'queued', 'queued'],
  done: ['done', 'done', 'done', 'done', 'failed', 'done', 'done', 'done'],
  prompt: Array(8).fill('done'),
};
const NAME = `name="Leads · January outreach" meta="8 rows · Company, Contact" [columns]="columns" column="What they do" [prompt]="prompt" promptUses="Reads Company · Searches the web"`;
const leads = (m: Moment) => `<section dsAIColumn ${NAME} [rows]="rows.${m}" ${m === 'prompt' ? '[promptOpen]="true"' : ''} ${m === 'done' ? 'detail="fabrikam"' : ''}></section>`;
const props = { columns: COLUMNS, prompt: PROMPT, rows: { ready: leadRows(STATES.ready), filling: leadRows(STATES.filling), done: leadRows(STATES.done), prompt: leadRows(STATES.prompt) } };

/**
 * The column live: Run fills the cells from the top, one at a time; Wingtip's site does not load the first time,
 * and Retry fills it. Stop lets the cell that fills finish and clears the queue.
 */
@Component({
  selector: 'ds-live-ai-column',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsAIColumn],
  styles: ':host { display: contents; }',
  template: `<section dsAIColumn ${NAME} [rows]="rows()" (run)="start()" (stop)="halt()" (retry)="again($event)"></section>`,
})
class LiveAIColumn {
  protected readonly columns = COLUMNS;
  protected readonly prompt = PROMPT;
  private readonly states = signal<AiCellState[]>(STATES.ready);
  protected readonly rows = signal(leadRows(STATES.ready));
  private readonly tries = new Set<number>();
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  private set(states: AiCellState[]) {
    this.states.set(states);
    this.rows.set(leadRows(states));
    clearTimeout(this.timer);
    const filling = states.indexOf('filling');
    if (filling === -1) return;
    this.timer = setTimeout(() => {
      const fails = filling === 4 && !this.tries.has(filling);
      this.tries.add(filling);
      this.set(aiColumnAdvance(this.states(), filling, fails ? 'failed' : 'done'));
    }, 700);
  }

  protected start() {
    this.tries.clear();
    this.set(aiColumnStart(LEADS.length));
  }

  protected halt() {
    this.set(aiColumnStop(this.states()));
  }

  protected again(id: string) {
    this.set(aiColumnRetry(this.states(), LEADS.findIndex((l) => l.id === id)));
  }
}

const meta: Meta = {
  title: 'Patterns/AI Column',
  decorators: [moduleMetadata({ imports: [DsAIColumn, LiveAIColumn] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **AI Column** ([open in Figma](${FIGMA_URL})): a table column the AI fills row by row from one \`prompt\`, on a native \`<section dsAIColumn>\`.

Pass the other \`columns\` and the \`rows\`, each with its AI \`cell\`: \`empty\` (not run), \`queued\`, \`filling\` (placeholder bars), \`done\` with its \`value\` (and a \`detail\` shown on hover: its source and how sure it is), or \`failed\` with its \`error\` and Retry (\`(retry)\`). The head shows how far the column got, with a line under it while it fills, and its button turns Run (\`(run)\`) into Stop (\`(stop)\`) and then Run again; hovering or focusing the head shows the prompt. Running the prompt is yours; \`aiColumnStart\`, \`aiColumnAdvance\`, \`aiColumnStop\` and \`aiColumnRetry\` (ds-core) move the cells along.

**When to use:** adding the same researched or generated fact to every row of a table (what a company does, a category, a summary), where people watch it fill and fix the rows that fail.
**When not to use:** writing long text per row for people to review before it is saved (use Bulk Generation), or a single answer (use a chat).`,
      },
    },
  },
};

export default meta;

const story = (m: Moment): StoryObj => ({
  render: () => ({ props, template: `<div style="width: 640px;">${leads(m)}</div>` }),
});

/** Run fills the column from the top; Wingtip fails the first time, Retry it; Stop clears the queue. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 640px;"><ds-live-ai-column /></div>` }),
};

/** Figma's Ready: the column has a prompt, Run fills it. */
export const Ready = story('ready');

/** Figma's Filling: row by row from the top, Stop cancels the rest. */
export const Filling = story('filling');

/** Figma's Done: a failed cell says why, Retry; hover shows the source. */
export const Done = story('done');

/** Figma's Prompt: hovering the head shows what the column asks. */
export const Prompt = story('prompt');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
        ${leads('filling')}
        ${leads('done')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
