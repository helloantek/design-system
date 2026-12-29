import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { riDriveFill, riFigmaFill, riGithubFill, riNotionFill, riPlugLine, riSlackFill } from '../internal/remix';
import { DsMcpServerIcon, DsMcpServers, type McpAddState, type McpServer, type McpServerDraft, type McpTool } from './mcp-servers';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8299-17522';

// Figma's MCP Servers sample (8299:17522): three connected servers, one that needs a sign-in, one that is not answering.
const SERVERS: McpServer[] = [
  {
    id: 'github',
    name: 'GitHub',
    status: 'connected',
    tools: [
      { id: 'search-issues', name: 'Search issues', readOnly: true },
      { id: 'read-files', name: 'Read files', readOnly: true },
      { id: 'create-issues', name: 'Create issues' },
      { id: 'open-prs', name: 'Open pull requests' },
    ],
  },
  {
    id: 'notion',
    name: 'Notion',
    status: 'connected',
    tools: [
      { id: 'search-pages', name: 'Search pages', readOnly: true },
      { id: 'read-pages', name: 'Read pages', readOnly: true },
      { id: 'edit-pages', name: 'Edit pages' },
    ],
  },
  {
    id: 'drive',
    name: 'Google Drive',
    status: 'connected',
    tools: [
      { id: 'find-files', name: 'Find files', readOnly: true },
      { id: 'upload-files', name: 'Upload files' },
    ],
  },
  { id: 'slack', name: 'Slack', status: 'signin' },
  { id: 'figma', name: 'Figma', status: 'error', error: 'Couldn’t connect: no answer in 10 s' },
];
const ON = ['github', 'notion'];
const ICONS = `<ng-template dsMcpServerIcon="github">${riGithubFill}</ng-template><ng-template dsMcpServerIcon="notion">${riNotionFill}</ng-template><ng-template dsMcpServerIcon="drive">${riDriveFill}</ng-template><ng-template dsMcpServerIcon="slack">${riSlackFill}</ng-template><ng-template dsMcpServerIcon="figma">${riFigmaFill}</ng-template><ng-template dsMcpServerIcon="*">${riPlugLine}</ng-template>`;
const SENTRY = { name: 'Sentry', url: 'https://mcp.sentry.dev/sse' };

type ServersState = 'list' | 'open' | 'add' | 'error';
const STATES: Record<ServersState, { open: string | null; off: Record<string, string[]>; adding: McpAddState | null }> = {
  list: { open: null, off: {}, adding: null },
  open: { open: 'github', off: { github: ['open-prs'] }, adding: null },
  add: { open: null, off: {}, adding: { ...SENTRY, status: 'connecting' } },
  error: { open: null, off: {}, adding: { ...SENTRY, status: 'error', error: 'Sentry answered 401: sign in to Sentry first, or check the URL.' } },
};
const servers = (s: string) => `<section dsMcpServers [servers]="servers" [on]="on" [open]="${s}.open" [toolsOff]="${s}.off" [adding]="${s}.adding">${ICONS}</section>`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Everything works: Sign in connects Slack, Retry reaches Figma, and Add server connects after a moment. A server's
 * first try fails with a 401, as in Figma; Try again connects it.
 */
@Component({
  selector: 'ds-live-mcp-servers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DsMcpServers, DsMcpServerIcon],
  styles: ':host { display: contents; }',
  template: `<section dsMcpServers [servers]="servers()" [(on)]="on" [connect]="add" (signIn)="signIn($event)" (retry)="retry($event)">${ICONS}</section>`,
})
class LiveMcpServers {
  protected readonly servers = signal(SERVERS);
  protected readonly on = signal(ON);
  private readonly tried: string[] = [];

  private connectServer(id: string, tools: McpTool[]) {
    this.servers.update((list) => list.map((s) => (s.id === id ? { ...s, status: 'connected', error: undefined, tools } : s)));
    this.on.update((ids) => [...ids, id]);
  }

  protected signIn(id: string) {
    this.connectServer(id, [
      { id: 'read-channels', name: 'Read channels', readOnly: true },
      { id: 'post-messages', name: 'Post messages' },
    ]);
  }

  protected retry(id: string) {
    this.connectServer(id, [
      { id: 'read-files', name: 'Read design files', readOnly: true },
      { id: 'comment', name: 'Leave comments' },
    ]);
  }

  protected readonly add = async ({ name }: McpServerDraft) => {
    await wait(1200);
    const id = name.toLowerCase().replace(/\W+/g, '-');
    if (!this.tried.includes(id)) {
      this.tried.push(id);
      throw new Error(`${name} answered 401: sign in to ${name} first, or check the URL.`);
    }
    this.servers.update((list) => [...list, { id, name, status: 'connected', tools: [{ id: 'search', name: `Search ${name}`, readOnly: true }, { id: 'update', name: `Update ${name}` }] }]);
    this.on.update((ids) => [...ids, id]);
  };
}

const meta = {
  title: 'Patterns/MCP Servers',
  decorators: [moduleMetadata({ imports: [DsMcpServers, DsMcpServerIcon, LiveMcpServers] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **MCP Servers** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsMcpServers>\` with the same markup and \`ds-mcp-servers\` classes as the React McpServers. \`[servers]\` with their logos in \`<ng-template dsMcpServerIcon="github">\` (\`"*"\` for any other), \`[(on)]\`, \`[(toolsOff)]\` and \`[(open)]\`. Add server calls \`[connect]\`, a function that connects (a promise while it works; throw to say why it could not); \`(signIn)\` and \`(retry)\` give the server's id. \`[(adding)]\` is the form as typed.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const story = (state: ServersState): StoryObj => ({
  render: () => ({ props: { servers: SERVERS, on: ON, a: STATES[state] }, template: `<div style="width: 500px;">${servers('a')}</div>` }),
});

/** Open a server and pick its tools, switch servers, Sign in, Retry, and Add server (its first try fails, as in Figma). */
export const Playground: StoryObj = {
  render: () => ({ template: `<div style="width: 500px;"><ds-live-mcp-servers /></div>` }),
};

/** Figma's list: connected, needs sign-in, couldn’t connect. */
export const Servers = story('list');

/** Figma's open server: its tools, each with a checkbox. */
export const OpenServer = story('open');

/** Figma's Add server while it connects. */
export const Connecting = story('add');

/** Figma's Couldn’t add: why, under the field. */
export const CouldNotAdd = story('error');

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => {
    const scheme = (name: string) => `
      <div data-ds-brand="theme-1" data-ds-scheme="${name}" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">
        ${servers('a')}
        ${servers('b')}
      </div>`;
    return { props: { servers: SERVERS, on: ON, a: STATES.open, b: STATES.error }, template: `<div style="display: grid;">${scheme('light')}${scheme('dark')}</div>` };
  },
};
