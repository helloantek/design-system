import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riDriveFill, riDropboxFill, riFigmaFill, riGithubFill, riNotionFill, riSlackFill, riSparkling2Fill, riTrelloFill } from '../internal/remix';
import { DsIntegrationPicker, DsIntegrationPickerIcon, type Integration } from './integration-picker';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=6734-12138';

const meta = {
  title: 'Patterns/Integration Picker',
  decorators: [moduleMetadata({ imports: [DsIntegrationPicker, DsIntegrationPickerIcon] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Integration Picker** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsIntegrationPicker>\` with the same markup and \`ds-integration-picker\` classes as the React IntegrationPicker. \`[integrations]\` are the services, \`<ng-template dsIntegrationPickerIcon="notion">\` their logos (\`app\` for your product's); \`[(query)]\` is the search and \`[(active)]\` the service in focus. \`(connectedChange)\` asks to connect or disconnect one; \`backButton\`, \`explorable\` and \`requestable\` show the buttons behind \`(back)\`, \`(explore)\` and \`(request)\`.`,
      },
    },
  },
} satisfies Meta;

export default meta;

// Figma's sample (Integration Picker, 6734:12138); the React stories' fixtures.
const INTEGRATIONS: Integration[] = [
  { id: 'notion', name: 'Notion', category: 'Docs & wiki', connected: true, site: 'notion.so', description: 'Turn notes and pages into tasks, and keep their status in sync both ways.', features: ['Create a task from any page', 'Two-way status sync', 'Link pages to customers'] },
  { id: 'slack', name: 'Slack', category: 'Messages', connected: true, site: 'slack.com', description: 'Get updates in a channel and turn messages into tasks.', features: ['Create a task from a message', 'Daily digest in a channel', 'Reply from either side'] },
  { id: 'github', name: 'GitHub', category: 'Code', connected: true, site: 'github.com', description: 'Link pull requests to tasks and move them when code merges.', features: ['Link a pull request to a task', 'Close tasks on merge', 'See checks in the task'] },
  { id: 'figma', name: 'Figma', category: 'Design', site: 'figma.com', description: 'Attach frames to tasks and see when a design changes.', features: ['Preview frames in tasks', 'Updates when a frame changes', 'Comments flow both ways'] },
  { id: 'drive', name: 'Google Drive', category: 'Files', site: 'drive.google.com', description: 'Attach files to tasks and keep them up to date.', features: ['Attach files from Drive', 'Preview without leaving', 'Always the latest version'] },
  { id: 'trello', name: 'Trello', category: 'Boards', site: 'trello.com', description: 'Bring your boards along and keep cards in sync.', features: ['Import a board', 'Two-way card sync', 'Keep labels and members'] },
  { id: 'dropbox', name: 'Dropbox', category: 'Files', site: 'dropbox.com', description: 'Attach shared files and folders to tasks.', features: ['Attach files and folders', 'Preview without leaving', 'Respects sharing rights'] },
];
const icon = (name: string, svg: string) => `<ng-template dsIntegrationPickerIcon="${name}">${svg}</ng-template>`;
const ICONS = `
  ${icon('app', riSparkling2Fill)}
  ${icon('notion', riNotionFill)}
  ${icon('slack', riSlackFill)}
  ${icon('github', riGithubFill)}
  ${icon('figma', riFigmaFill)}
  ${icon('drive', riDriveFill)}
  ${icon('trello', riTrelloFill)}
  ${icon('dropbox', riDropboxFill)}`;
const picker = (attrs: string) => `<section dsIntegrationPicker appName="Acme" backButton explorable requestable ${attrs}>${ICONS}</section>`;
const box = (attrs: string) => `<div style="width: 680px;">${picker(attrs)}</div>`;
const story = (attrs: string): StoryObj => ({ render: () => ({ props: { INTEGRATIONS }, template: box(attrs) }) });

/** Search, move with the arrows, switch with Enter. */
export const Playground: StoryObj = {
  render: () => {
    const integrations = signal(INTEGRATIONS);
    const query = signal('');
    return {
      props: {
        integrations,
        query,
        change: ({ id, connected }: { id: string; connected: boolean }) => integrations.update((all) => all.map((i) => (i.id === id ? { ...i, connected } : i))),
      },
      template: box(`[integrations]="integrations()" [query]="query()" (queryChange)="query.set($event)" (request)="query.set('')" (connectedChange)="change($event)"`),
    };
  },
};

/** Figma's A connected service in focus: what it does, its switch. */
export const ConnectedService = story(`[integrations]="INTEGRATIONS"`);

/** Figma's One not connected yet: Connect. */
export const NotConnectedYet = story(`[integrations]="INTEGRATIONS" active="figma"`);

/** Figma's No match: ask for one. */
export const NoMatch = story(`[integrations]="INTEGRATIONS" query="zap"`);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { INTEGRATIONS },
    template: `<div style="display: grid;">
      @for (scheme of ['light', 'dark']; track scheme) {
        <div data-ds-brand="theme-1" [attr.data-ds-scheme]="scheme" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 680px); gap: 40px; align-items: start;">
          ${picker(`[integrations]="INTEGRATIONS"`)}
          ${picker(`[integrations]="INTEGRATIONS" active="figma"`)}
        </div>
      }
    </div>`,
  }),
};
