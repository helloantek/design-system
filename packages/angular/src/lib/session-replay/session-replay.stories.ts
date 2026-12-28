import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { DsSessionReplay, type ReplaySpeed, type ReplayStep } from './session-replay';

const FIGMA_URL = 'https://www.figma.com/design/4JnqgEbdlnKgiFrfmiwEZw?node-id=8135-15837';

const tool = (name: string, at: number, output: string[]): Omit<ReplayStep, 'id'> => ({ kind: 'tool', name, at, output });
const llm = (name: string, at: number, output: string[]): Omit<ReplayStep, 'id'> => ({ kind: 'llm', name, at, output });

const STEPS: ReplayStep[] = [
  llm('Read the request', 0, ['Remind every customer with an unpaid invoice older than 30 days.', '412 tokens in, 38 out · $0.001']),
  tool('list_tools', 3.2, ['Found 9 tools, 6 of them allowed for this agent']),
  llm('Pick the tools', 9.6, ['Invoices, contacts and email are enough for this run.', '688 tokens in, 41 out · $0.002']),
  tool('get_settings', 18.1, ['Reminders go out in Polish or English, at most one a week']),
  llm('Plan the reminders', 31.7, ['Find the invoices, group them by customer, write and send one email each.', '1,020 tokens in, 122 out · $0.005']),
  tool('list_templates', 54.3, ['Returned 4 templates in 0.4 s']),
  tool('search_invoices', 72.4, ['query: unpaid, older than 30 days', 'Returned 18 invoices in 2.1 s']),
  llm('Group by customer', 81.9, ['18 invoices belong to 18 customers.', '2,410 tokens in, 210 out · $0.009']),
  tool('get_contact', 93.5, ['Returned the contact of Kowal Sp. z o.o. in 0.3 s']),
  llm('Draft the reminder email', 101.2, ['“Hi Anna, invoice FV/2026/298 for 1,850 PLN was due on Nov 14. Could you check it this week?”', '1,198 tokens in, 92 out · $0.004']),
  tool('send_email', 111.8, ['Sent to anna@kowal.pl in 0.6 s']),
  tool('get_contact', 118.4, ['Returned the contact of Firma Nowa in 0.3 s']),
  llm('Draft the reminder email', 125.8, ['“Hi Marta, invoice FV/2026/311 for 4,200 PLN was due on Nov 20. Could you check it this week?”', '1,204 tokens in, 96 out · $0.004']),
  tool('send_email', 136.0, ['Sent to marta@firmanowa.pl in 0.5 s']),
  tool('get_contact', 144.7, ['Returned the contact of ABC in 0.3 s']),
  llm('Draft the reminder email', 153.3, ['“Good morning, invoice FV/2026/317 for 960 PLN was due on Nov 22. Could you check it this week?”', '1,187 tokens in, 90 out · $0.004']),
  tool('get_contact', 166.5, ['Returned the billing address of ABC in 0.3 s']),
  { ...tool('send_email', 178.1, ['SMTP 550: mailbox ksiegowosc@abc.pl does not exist', 'The agent went on with the next invoice; this one stays unsent.']), failed: true },
  llm('Note the failure', 184.6, ['ABC has no working billing mailbox. Someone has to find a new address.', '1,310 tokens in, 44 out · $0.004']),
  tool('send_email', 192.0, ['Sent the last 15 reminders in 6.2 s']),
  tool('update_crm', 203.9, ['17 customers marked as reminded']),
  llm('Write the summary', 211.3, ['17 of 18 reminders sent. ABC needs a new billing address.', '1,960 tokens in, 118 out · $0.007']),
  { kind: 'done' as const, name: 'Run finished', at: 220, output: ['17 of 18 reminders sent · 1 failed', '$0.11 · 41,880 tokens'] },
].map((step, i) => ({ ...step, id: `s${i + 1}` }));

/** The invoice agent's run, from step `start` (from 1); while it plays here, a step stays long enough to compare. */
const replay = (start = 1, playing = false, speed: ReplaySpeed = 1) => ({ steps: STEPS, step: start - 1, playing, speed, maxWait: playing ? 60 : 2 });

const meta = {
  title: 'Patterns/Session Replay',
  decorators: [moduleMetadata({ imports: [DsSessionReplay] })],
  parameters: {
    docs: {
      description: {
        component: `The Sort UI 2.0 pattern **Session Replay** ([open in Figma](${FIGMA_URL})) for Angular: \`<section dsSessionReplay>\` with the same markup and \`ds-session-replay\` classes as the React SessionReplay. Give it the \`[steps]\` of a finished run and its \`[duration]\` in seconds. \`[(step)]\` is the step under the playhead, \`[(playing)]\` and \`[(speed)]\` run it, and no step stays longer than \`maxWait\` seconds. \`logs\` shows Open in logs on a failed step (\`(openLogs)\`).`,
      },
    },
  },
} satisfies Meta;

export default meta;

const card = (s: string) => `
  <section dsSessionReplay run="invoice-agent · run 4790 · Dec 24" [steps]="${s}.steps" [duration]="220" [step]="${s}.step" [playing]="${s}.playing" [speed]="${s}.speed" [maxWait]="${s}.maxWait" logs></section>`;
const story = (start: number, playing = false, speed: ReplaySpeed = 1): StoryObj => ({
  render: () => ({ props: { a: replay(start, playing, speed) }, template: `<div style="width: 640px;">${card('a')}</div>` }),
});

/** Play the run, change the speed, drag the playhead or pick a step. */
export const Playground = story(1);

/** Figma's Paused: a tool call under the playhead. */
export const Paused = story(7);

/** Figma's Playing: at 2×, held on one step here. */
export const Playing = story(13, true, 2);

/** Figma's On a failure: the error, with the way to its logs. */
export const OnAFailure = story(18);

/** Figma's Ended: Replay starts from the first step. */
export const Ended = story(23);

export const Themes: StoryObj = {
  parameters: { layout: 'fullscreen' },
  render: () => ({
    props: { a: replay(18), b: replay(13) },
    template: `
      <div style="display: grid;">
        <div data-ds-brand="theme-1" data-ds-scheme="light" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
        <div data-ds-brand="theme-1" data-ds-scheme="dark" style="background: var(--ds-background); padding: 24px; display: grid; grid-template-columns: repeat(2, 640px); gap: 40px; align-items: start;">${card('a')}${card('b')}</div>
      </div>`,
  }),
};
