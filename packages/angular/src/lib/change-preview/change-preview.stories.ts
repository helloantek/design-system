import { signal } from '@angular/core';
import { leaveChangeRecord } from '@helloantek/ds-core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsChangePreview, type ChangePreviewCount, type ChangePreviewStatus, type ChangeRecord } from './change-preview';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8096-15332';

const meta = {
  title: 'Patterns/Change Preview',
  decorators: [moduleMetadata({ imports: [DsChangePreview] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Change Preview** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsChangePreview>\` with the same markup and \`ds-change-preview\` classes as the React ChangePreview. Give it the \`title\` and the \`[records]\`, each with its fields before and after; \`(leave)\` leaves one out (\`leaveChangeRecord\` from \`@helloantek/ds-core\`), \`(apply)\` applies the kept changes and \`status="applied"\` folds the card to a line with \`(undo)\`. While \`status="running"\` the dry run still works.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const RECORDS: ChangeRecord[] = [
  {
    id: 'acme',
    name: 'Acme GmbH',
    reference: '#1042',
    fields: [
      { name: 'Plan', before: 'Team', after: 'Business' },
      { name: 'Seats', before: '10', after: '25' },
    ],
  },
  { id: 'northwind', name: 'Northwind Ltd', reference: '#1187', fields: [{ name: 'Plan', before: 'Starter', after: 'Team' }] },
  { id: 'globex', name: 'Globex SA', reference: '#1213', fields: [{ name: 'Owner', before: 'Jan Nowak', after: 'Dana Kim' }] },
];

type Start = ChangePreviewStatus | 'one-left';

/** The React stories' CustomerUpdatePreview: the checkboxes leave records out, Apply folds it, Undo brings it back. */
class CustomerUpdatePreview {
  readonly records = signal<ChangeRecord[]>(RECORDS);
  readonly status = signal<ChangePreviewStatus>('ready');
  readonly labels = { applied: (c: ChangePreviewCount) => `Updated ${c.records} customer records, ${c.kept} changes` };
  constructor(start: Start = 'ready') {
    if (start === 'one-left' || start === 'applied') this.records.set(leaveChangeRecord(RECORDS, 'globex'));
    this.status.set(start === 'one-left' ? 'ready' : start);
  }
  leave(e: { id: string; left: boolean }) {
    this.records.set(leaveChangeRecord(this.records(), e.id, e.left));
  }
}

const card = (s: string) => `
  <section dsChangePreview title="Update 3 customer records"
    [records]="${s}.records()" [status]="${s}.status()" [labels]="${s}.labels"
    (leave)="${s}.leave($event)" (apply)="${s}.status.set('applied')" (undo)="${s}.status.set('ready')" (cancel)="${s}.records.set(RECORDS)"></section>`;
const story = (start?: Start): StoryObj => ({
  render: () => ({ props: { s: new CustomerUpdatePreview(start), RECORDS }, template: `<div style="width: 460px;">${card('s')}</div>` }),
});

/** Leave records out, apply, undo. */
export const Playground = story();

/** Figma's Working: the dry run still works out what would change. */
export const Working = story('running');

/** Figma's Ready: every change, before and after. */
export const Ready = story('ready');

/** Figma's One left out: Globex SA stays as it is. */
export const OneLeftOut = story('one-left');

/** Figma's Applied: one line with Undo. */
export const Applied = story('applied');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new CustomerUpdatePreview('one-left'), b: new CustomerUpdatePreview('applied'), c: new CustomerUpdatePreview('one-left'), d: new CustomerUpdatePreview('applied'), RECORDS },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 460px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 460px); gap: 40px; align-items: start;">${card('c')}${card('d')}</div>
      </div>`,
  }),
};
