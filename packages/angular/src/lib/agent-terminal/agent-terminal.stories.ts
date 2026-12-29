import { computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import type { TerminalCommandStatus } from '@helloantek/ds-core';
import { DsAgentTerminal, type TerminalCommand } from './agent-terminal';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8097-15404';

const meta = {
  title: 'Patterns/Agent Terminal',
  decorators: [moduleMetadata({ imports: [DsAgentTerminal] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Agent Terminal** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsAgentTerminal>\` with the same markup and \`ds-agent-terminal\` classes as the React AgentTerminal. Give it the \`cwd\` and the \`[commands]\`, each with its \`status\`, \`time\` and \`output\`; the waiting one has the agent's \`reason\`, Run (\`(run)\`, Enter), Deny (\`(deny)\`, Esc) and \`[(allowAlways)]\`. A running command has Stop (\`(stop)\`), and the agent's \`reply\` follows a denied or failed one. \`agentTerminalState\` from \`@helloantek/ds-core\` gives the header's state.`,
      },
    },
  },
} satisfies Meta;

export default meta;

const DONE: TerminalCommand[] = [
  { id: 'pull', command: 'git pull', status: 'done', time: '0.8 s', output: ['Already up to date.'] },
  { id: 'test', command: 'npm test', status: 'done', time: '14 s', output: ['128 passed, 0 failed'] },
];
const MIGRATE = 'npm run migrate -- --env=production';
type Start = 'waiting' | 'running' | 'denied' | 'failed';

const migrate = (start: Start): TerminalCommand =>
  start === 'waiting'
    ? { id: 'migrate', command: MIGRATE, status: 'waiting', reason: 'Applies the 2 new migrations to the production database. They can be undone with migrate:down.' }
    : start === 'running'
      ? { id: 'migrate', command: MIGRATE, status: 'running', time: '3 s', output: ['> billing-api@4.2.0 migrate', 'Applying 20261224_add_vat_lines… done', 'Applying 20261224_credit_notes…'] }
      : start === 'denied'
        ? { id: 'migrate', command: MIGRATE, status: 'denied' }
        : { id: 'migrate', command: MIGRATE, status: 'failed', exitCode: 1, output: ['Applying 20261224_add_vat_lines… done', { text: 'Error: column "vat_rate" already exists', error: true }] };

const REPLY: Partial<Record<Start, string>> = {
  denied: 'Okay, I won’t touch production. Should I run the migrations on staging first?',
  failed: 'The column is already there. I’ll check the schema and propose a fix.',
};

/** The React stories' BillingMigration: Run starts it, Deny refuses it, Stop ends the run. */
class BillingMigration {
  readonly state = signal<Start>('waiting');
  readonly always = signal(false);
  constructor(start: Start = 'waiting') {
    this.state.set(start);
  }
  commands() {
    return [...DONE, migrate(this.state())];
  }
  reply() {
    return REPLY[this.state()];
  }
}

const card = (s: string) => `
  <section dsAgentTerminal cwd="~/billing-api" [commands]="${s}.commands()" [reply]="${s}.reply()" [(allowAlways)]="${s}.always"
    (run)="${s}.state.set('running')" (deny)="${s}.state.set('denied')" (stop)="${s}.state.set('failed')"></section>`;
const story = (start?: Start): StoryObj => ({
  render: () => ({ props: { s: new BillingMigration(start) }, template: `<div style="width: 500px;">${card('s')}</div>` }),
});

/** Run the migration, deny it, or stop it while it runs. */
export const Playground = story();

/** Figma's Waiting: the next command stands behind Run and Deny. */
export const Waiting = story('waiting');

/** Figma's Running: the output streams in, with Stop. */
export const Running = story('running');

/** Figma's Denied: struck through, the agent asks how to go on. */
export const Denied = story('denied');

/** Figma's Failed: the exit code and the error, in red. */
export const Failed = story('failed');

// Two commands the agent queued for the release: each waits behind its own Run and Deny.
const QUEUE: TerminalCommand[] = [
  { id: 'migrate', command: MIGRATE, status: 'waiting', reason: 'Applies the 2 new migrations to the production database. They can be undone with migrate:down.' },
  { id: 'publish', command: 'npm publish --tag next', status: 'waiting', reason: 'Publishes billing-api 4.2.0 under the next tag, so nobody gets it by default yet.' },
];

/** The React stories' ReleaseQueue: Enter and Esc answer the command whose well has focus. */
class ReleaseQueue {
  readonly status = signal<Record<string, TerminalCommandStatus>>({});
  readonly commands = computed(() => [...DONE, ...QUEUE.map((c) => ({ ...c, status: this.status()[c.id] ?? c.status }))]);
  set(id: string, next: TerminalCommandStatus) {
    this.status.update((s) => ({ ...s, [id]: next }));
  }
}

/** Two commands wait at once: each well answers for its own command. */
export const TwoWaiting: StoryObj = {
  render: () => ({
    props: { q: new ReleaseQueue() },
    template: `<div style="width: 500px;"><section dsAgentTerminal cwd="~/billing-api" [commands]="q.commands()" (run)="q.set($event, 'running')" (deny)="q.set($event, 'denied')" (stop)="q.set($event, 'failed')"></section></div>`,
  }),
};

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: new BillingMigration('waiting'), b: new BillingMigration('failed'), c: new BillingMigration('waiting'), d: new BillingMigration('failed') },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 500px); gap: 40px; align-items: start;">${card('c')}${card('d')}</div>
      </div>`,
  }),
};
