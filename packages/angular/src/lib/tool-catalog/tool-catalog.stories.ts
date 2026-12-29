import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riBankCardLine, riCalendarLine, riFileTextLine, riMailLine } from '../internal/remix';
import { DsToolCatalog, DsToolCatalogIcon, type CatalogGroup, type ToolSettings } from './tool-catalog';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8298-17388';

// Figma's Tool Catalog sample (8298:17388): the tools of a support agent, in four groups.
const GROUPS: CatalogGroup[] = [
  {
    id: 'files',
    name: 'Files',
    tools: [
      { id: 'read-files', name: 'Read files', description: 'Open and search shared files', scope: 'read' },
      { id: 'upload-files', name: 'Upload files', description: 'Add files to shared folders', scope: 'both' },
      { id: 'delete-files', name: 'Delete files', description: 'Remove files from shared folders', scope: 'write', risk: 'Deleted files stay in the trash for 30 days' },
    ],
  },
  {
    id: 'email',
    name: 'Email',
    tools: [
      { id: 'support-inbox', name: 'Support inbox', description: 'Read tickets and add labels', scope: 'both' },
      { id: 'send-replies', name: 'Send replies', description: 'Answer customers by email', scope: 'write', risk: 'Signs as the support team' },
    ],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    tools: [
      { id: 'read-calendar', name: 'Read calendars', description: 'See when the team is free', scope: 'read' },
      { id: 'book-meetings', name: 'Book meetings', description: 'Add calls to the team calendar', scope: 'write', risk: 'Invites go out to customers' },
    ],
  },
  {
    id: 'billing',
    name: 'Billing',
    tools: [
      { id: 'find-invoices', name: 'Find invoices', description: 'Look up an invoice by number or customer', scope: 'read' },
      { id: 'issue-refunds', name: 'Issue refunds', description: 'Refund up to $100 an order', scope: 'write', risk: 'Refunds go out at once and can’t be taken back' },
    ],
  },
];
const ICONS = `<ng-template dsToolCatalogIcon="files">${riFileTextLine}</ng-template><ng-template dsToolCatalogIcon="email">${riMailLine}</ng-template><ng-template dsToolCatalogIcon="calendar">${riCalendarLine}</ng-template><ng-template dsToolCatalogIcon="billing">${riBankCardLine}</ng-template>`;
const SAVED: ToolSettings = { on: ['read-files', 'upload-files', 'support-inbox', 'read-calendar'], access: {} };
const CHANGED: ToolSettings = { ...SAVED, on: [...SAVED.on, 'delete-files'] };
const OPEN = ['files', 'email'];

type CatalogState = 'default' | 'changed' | 'search' | 'saved';
const STATES: Record<CatalogState, { saved: ToolSettings; value: ToolSettings; query: string; justSaved: boolean }> = {
  default: { saved: SAVED, value: SAVED, query: '', justSaved: false },
  changed: { saved: SAVED, value: CHANGED, query: '', justSaved: false },
  search: { saved: SAVED, value: SAVED, query: 'send', justSaved: false },
  saved: { saved: CHANGED, value: CHANGED, query: '', justSaved: true },
};
const catalog = (s: string) => `<section dsToolCatalog agent="Support agent" [groups]="groups" [saved]="${s}.saved" [value]="${s}.value" [openGroups]="open" [query]="${s}.query" [justSaved]="${s}.justSaved">${ICONS}</section>`;

/** The catalog live: switch tools, pick Read or Read and write, search, fold a group, Save or Discard. */
@Component({
  selector: 'ds-live-tool-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsToolCatalog, DsToolCatalogIcon],
  styles: ':host { display: contents; }',
  template: `<section dsToolCatalog agent="Support agent" [groups]="groups" [saved]="saved()" [openGroups]="open" (save)="saved.set($event)">${ICONS}</section>`,
})
class LiveToolCatalog {
  protected readonly groups = GROUPS;
  protected readonly open = OPEN;
  protected readonly saved = signal(SAVED);
}

const meta = {
  title: 'Patterns/Tool Catalog',
  decorators: [moduleMetadata({ imports: [DsToolCatalog, DsToolCatalogIcon, LiveToolCatalog] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Tool Catalog** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsToolCatalog>\` with the same markup and \`ds-tool-catalog\` classes as the React ToolCatalog. \`[groups]\` of tools (each group's icon in \`<ng-template dsToolCatalogIcon="files">\`), \`[saved]\` settings and \`[(value)]\` as they are now; \`(save)\` gives the settings to keep, which you pass back as \`saved\`. \`[(openGroups)]\` and \`[(query)]\` are the folded groups and the search.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const story = (state: CatalogState): StoryObj => ({
  render: () => ({ props: { groups: GROUPS, open: OPEN, a: STATES[state] }, template: `<div style="width: 500px;">${catalog('a')}</div>` }),
});

/** Switch tools, pick Read or Read and write, search, fold a group, then Save or Discard. */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 500px;"><ds-live-tool-catalog /></div>` }),
};

/** Figma's As saved: groups fold, each counts what is on. */
export const AsSaved = story('default');

/** Figma's Changed: a tool that writes says what it changes. */
export const Changed = story('changed');

/** Figma's Searching: only the matches, their groups open. */
export const Searching = story('search');

/** Figma's Saved: Save confirms, the count stays. */
export const Saved = story('saved');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">
        ${catalog('a')}
        ${catalog('b')}
      </div>`;
    return { props: { groups: GROUPS, open: OPEN, a: STATES.changed, b: STATES.search }, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
