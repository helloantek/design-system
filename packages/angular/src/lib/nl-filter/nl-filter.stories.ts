import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DEALS, DEAL_COLUMNS, DEAL_FIELDS, NAMED, READ, SENTENCE, dealRows, matches, readSentence } from './nl-filter.fixtures';
import { DsNLFilter, DsNLFilterList, type NLFilterCondition } from './nl-filter';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8379-18943';

const LABELS = { placeholder: 'Describe the deals you want, e.g. over $10k closing this month', input: 'Describe the deals you want' };
const EDITED = READ.conditions.map((c) => (c.id === 'close' ? { ...c, value: 'Next 14 days' } : c));

type Moment = 'empty' | 'reading' | 'read' | 'edit';
const ATTRS: Record<Moment, string> = {
  empty: '',
  reading: '[value]="sentence" [reading]="true"',
  read: '[value]="sentence" [read]="sentence" [conditions]="read" [count]="14" [before]="128" [unread]="unread"',
  edit: '[value]="sentence" [read]="sentence" [conditions]="edited" [count]="11" [before]="14" editing="close"',
};
const LIST = `<ds-nl-filter-list [rows]="rows" [columns]="columns" aria-label="Deals" />`;
const deals = (m: Moment) => `<section dsNLFilter name="Deals" [total]="128" noun="deals" [fields]="fields" [labels]="labels" ${ATTRS[m]}>${LIST}</section>`;
const props = { sentence: SENTENCE, read: READ.conditions, edited: EDITED, unread: { words: 'hot', suggestion: 'Stage is Negotiation' }, fields: DEAL_FIELDS, labels: LABELS, rows: dealRows(NAMED), columns: DEAL_COLUMNS };

/**
 * The filter live: type a sentence and press Enter; it reads for a moment, the chips drop in and the count rolls.
 * "hot" is not a field: Add takes the suggestion. Open a chip to change it, × or Clear to take it away.
 */
@Component({
  selector: 'ds-live-nl-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsNLFilter, DsNLFilterList],
  styles: ':host { display: contents; }',
  template: `
    <section dsNLFilter name="Deals" [total]="total" noun="deals" [fields]="fields" [labels]="labels" [(value)]="value" [reading]="reading()" [read]="read()" [conditions]="conditions()" [count]="filtered() ? matching().length : undefined" [unread]="note()" [addable]="!!unread()"
      (submitted)="submit($event)" (conditionChange)="change($event)" (remove)="remove($event)" (add)="add()" (clear)="clear()">
      <ds-nl-filter-list [rows]="rows()" [columns]="columns" aria-label="Deals" empty="No deals match." />
    </section>
  `,
})
class LiveNLFilter {
  protected readonly total = DEALS.length;
  protected readonly fields = DEAL_FIELDS;
  protected readonly labels = LABELS;
  protected readonly columns = DEAL_COLUMNS;
  protected readonly value = signal(SENTENCE);
  protected readonly reading = signal(false);
  protected readonly read = signal<string | undefined>(undefined);
  protected readonly conditions = signal<NLFilterCondition[]>([]);
  protected readonly unread = signal<{ words: string; suggestion: NLFilterCondition } | undefined>(undefined);
  protected readonly filtered = computed(() => this.read() !== undefined);
  protected readonly matching = computed(() => DEALS.filter((d) => this.conditions().every((c) => matches(d, c))));
  protected readonly rows = computed(() => dealRows(this.filtered() ? this.matching() : DEALS));
  protected readonly note = computed(() => {
    const u = this.unread();
    return u && { words: u.words, suggestion: `${u.suggestion.field} ${u.suggestion.operator} ${u.suggestion.value}` };
  });
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected submit(sentence: string) {
    this.reading.set(true);
    this.timer = setTimeout(() => {
      const result = readSentence(sentence);
      this.conditions.set(result.conditions);
      this.unread.set(result.unread);
      this.read.set(sentence);
      this.reading.set(false);
    }, 900);
  }

  protected change(c: NLFilterCondition) {
    this.conditions.update((cs) => cs.map((x) => (x.id === c.id ? c : x)));
  }

  protected remove(id: string) {
    this.conditions.update((cs) => cs.filter((c) => c.id !== id));
  }

  protected add() {
    const u = this.unread();
    if (!u) return;
    this.conditions.update((cs) => [...cs, u.suggestion]);
    this.unread.set(undefined);
  }

  protected clear() {
    this.conditions.set([]);
    this.unread.set(undefined);
    this.read.set(undefined);
    this.value.set('');
  }
}

const meta: Meta = {
  title: 'Patterns/NL Filter',
  decorators: [moduleMetadata({ imports: [DsNLFilter, DsNLFilterList, LiveNLFilter] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **NL Filter** ([open in Figma](${FIGMA_URL})): a sentence becomes filter chips, on a native \`<section dsNLFilter>\`.

People type what they want and press Enter (\`(submitted)\`). While \`reading\`, the field shows a spinner and the chip row placeholders. Then pass the \`conditions\` you read, each with the words it came \`from\` in the \`read\` sentence: they drop in as Filter Chips, those words are underlined, and the header rolls from the count before to \`count\`. What you could not read goes in \`unread\`: an amber note with a suggestion and Add (\`(add)\`). With \`fields\`, a chip opens to change its field, operator or value (\`(conditionChange)\`); × and Remove emit \`(remove)\`, Clear \`(clear)\`. \`<ds-nl-filter-list>\` shows the matching rows. Reading the sentence is yours; \`sentenceSegments\` and \`findPhrase\` (ds-core) help with the words.

**When to use:** filtering a table where people know what they want and say it faster than they click it ("deals over $10k closing this month").
**When not to use:** filters built by hand from known fields (use Filter Bar), or searching text (use a search field).`,
      },
    },
  },
};

export default meta;

const story = (m: Moment): StoryObj => ({
  render: () => ({ props, template: `<div style="width: 640px; min-height: 420px;">${deals(m)}</div>` }),
});

/** Press Enter: it reads, the chips drop in and the count rolls; Add takes the suggestion; open a chip to change it. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 640px; min-height: 420px;"><ds-live-nl-filter /></div>` }),
};

/** Figma's Empty: a sentence box over the table. */
export const Empty = story('empty');

/** Figma's Reading: a loader, the chip row is busy. */
export const Reading = story('reading');

/** Figma's Read: chips drop in, words underlined, the rest is said. */
export const Read = story('read');

/** Figma's Edit: a chip opens to change field, operator or value. */
export const Edit = story('edit');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">
        ${deals('reading')}
        ${deals('read')}
      </div>`;
    return { props, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
