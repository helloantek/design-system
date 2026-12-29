import { useState } from 'react';
import { AgentTerminal, type TerminalCommand, type TerminalCommandStatus } from './AgentTerminal';

// Figma's Agent Terminal sample (8097:15404): the agent pulled, tested and now wants to migrate the production
// database. One component drives every state, so the stories, the visual check and the Angular build show the same card.

const DONE: TerminalCommand[] = [
  { id: 'pull', command: 'git pull', status: 'done', time: '0.8 s', output: ['Already up to date.'] },
  { id: 'test', command: 'npm test', status: 'done', time: '14 s', output: ['128 passed, 0 failed'] },
];
const MIGRATE = 'npm run migrate -- --env=production';

export type BillingMigrationStart = 'waiting' | 'running' | 'denied' | 'failed';

const migrate = (start: BillingMigrationStart): TerminalCommand =>
  start === 'waiting'
    ? { id: 'migrate', command: MIGRATE, status: 'waiting', reason: 'Applies the 2 new migrations to the production database. They can be undone with migrate:down.' }
    : start === 'running'
      ? { id: 'migrate', command: MIGRATE, status: 'running', time: '3 s', output: ['> billing-api@4.2.0 migrate', 'Applying 20261224_add_vat_lines… done', 'Applying 20261224_credit_notes…'] }
      : start === 'denied'
        ? { id: 'migrate', command: MIGRATE, status: 'denied' }
        : { id: 'migrate', command: MIGRATE, status: 'failed', exitCode: 1, output: ['Applying 20261224_add_vat_lines… done', { text: 'Error: column "vat_rate" already exists', error: true }] };

const REPLY: Partial<Record<BillingMigrationStart, string>> = {
  denied: 'Okay, I won’t touch production. Should I run the migrations on staging first?',
  failed: 'The column is already there. I’ll check the schema and propose a fix.',
};

export interface BillingMigrationProps {
  /** Figma's state: the migration waits, runs, was denied or failed. */
  start?: BillingMigrationStart;
}

/** The billing migration in every state: Run starts it, Deny refuses it, Stop ends the run. */
export function BillingMigration({ start = 'waiting' }: BillingMigrationProps) {
  const [state, setState] = useState(start);
  const [always, setAlways] = useState(false);
  return (
    <AgentTerminal
      cwd="~/billing-api"
      commands={[...DONE, migrate(state)]}
      reply={REPLY[state]}
      allowAlways={always}
      onAllowAlwaysChange={setAlways}
      onRun={() => setState('running')}
      onDeny={() => setState('denied')}
      onStop={() => setState('failed')}
    />
  );
}

// Two commands the agent queued for the release: each waits behind its own Run and Deny.
const QUEUE: TerminalCommand[] = [
  { id: 'migrate', command: MIGRATE, status: 'waiting', reason: 'Applies the 2 new migrations to the production database. They can be undone with migrate:down.' },
  { id: 'publish', command: 'npm publish --tag next', status: 'waiting', reason: 'Publishes billing-api 4.2.0 under the next tag, so nobody gets it by default yet.' },
];

/** Two commands wait at once: Enter and Esc answer the one whose well has focus, and focus moves to the other. */
export function ReleaseQueue() {
  const [status, setStatus] = useState<Record<string, TerminalCommandStatus>>({});
  const set = (next: TerminalCommandStatus) => (id: string) => setStatus((s) => ({ ...s, [id]: next }));
  return <AgentTerminal cwd="~/billing-api" commands={[...DONE, ...QUEUE.map((c) => ({ ...c, status: status[c.id] ?? c.status }))]} onRun={set('running')} onDeny={set('denied')} onStop={set('failed')} />;
}
